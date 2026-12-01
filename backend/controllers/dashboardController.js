const Roadmap = require("../models/Roadmap");
const RoadmapProgress = require("../models/RoadmapProgress");
const Project = require("../models/Project");
const Application = require("../models/Application");
const Event = require("../models/Event");
const { buildBoard, streaksFor } = require("./leaderboardController");
const { shapeRoadmap } = require("./roadmapController");

// The roadmap the learner should continue: the most recently touched one that isn't finished.
async function pickLearning(userId) {
  const docs = await RoadmapProgress.find({ user: userId }).sort({ updatedAt: -1 });
  if (!docs.length) return null;
  const roadmaps = await Roadmap.find({ slug: { $in: docs.map((d) => d.roadmap) } });
  const bySlug = new Map(roadmaps.map((r) => [r.slug, r]));

  const candidates = docs
    .map((doc) => {
      const roadmap = bySlug.get(doc.roadmap);
      if (!roadmap) return null;
      const shaped = shapeRoadmap(roadmap, new Set(doc.doneOutcomes));
      return { roadmap, shaped };
    })
    .filter(Boolean);
  const chosen = candidates.find((c) => c.shaped.stats.percent < 100) || candidates[0];
  if (!chosen) return null;

  const { roadmap, shaped } = chosen;
  let next = null;
  for (const stage of shaped.stages) {
    const topic = stage.topics.find((t) => t.status === "active");
    if (topic) { next = { id: topic.id, title: topic.title, stage: stage.title }; break; }
  }
  return {
    slug: roadmap.slug,
    title: roadmap.title,
    percent: shaped.stats.percent,
    topicsDone: shaped.stats.topicsDone,
    topicsTotal: shaped.stats.topicsTotal,
    next,
  };
}

// GET /api/me/dashboard — everything the dashboard shows, all computed from real activity.
const getDashboard = async (req, res) => {
  try {
    const userId = req.user._id;
    const [board, learning, projects, ledIds, mySent, events, streaks] = await Promise.all([
      buildBoard("all-time", userId),
      pickLearning(userId),
      Project.find({ $or: [{ lead: userId }, { members: userId }] }).sort({ updatedAt: -1 }).limit(4),
      Project.find({ lead: userId }).distinct("_id"),
      Application.countDocuments({ applicant: userId, status: "pending" }),
      Event.find({ published: true, startsAt: { $gte: new Date() } }).sort({ startsAt: 1 }).limit(3),
      streaksFor([userId]),
    ]);
    const toReview = ledIds.length ? await Application.countDocuments({ project: { $in: ledIds }, status: "pending" }) : 0;
    const me = board.find((row) => row.isMe) || null;

    res.json({
      user: { name: req.user.name, username: req.user.username || null, avatar: req.user.avatar || null },
      stats: {
        solved: me?.solved || 0,
        points: me?.points || 0,
        rank: me?.rank || null,
        participants: board.length,
        streak: streaks.get(String(userId))?.current || 0,
      },
      learning,
      teams: projects.map((p) => ({
        id: p._id,
        title: p.title,
        stage: p.status?.stage || "Ideation",
        percent: p.progress?.percent || 0,
        role: String(p.lead) === String(userId) ? "Lead" : "Member",
      })),
      toReview,          // applications waiting for the viewer, as a project lead
      pendingSent: mySent, // applications the viewer sent that are still waiting
      events: events.map((e) => ({ id: e._id, title: e.title, type: e.type, startsAt: e.startsAt, location: e.location, url: e.url })),
    });
  } catch (error) { res.status(500).json({ error: error.message }); }
};

module.exports = { getDashboard };
