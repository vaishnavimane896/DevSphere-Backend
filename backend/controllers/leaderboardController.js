const mongoose = require("mongoose");
const Submission = require("../models/Submission");
const User = require("../models/userModel");
const Problem = require("../models/Problem");

const PERIODS = ["daily", "weekly", "all-time"];
const dayKey = (date) => new Date(date).toISOString().slice(0, 10);
const round1 = (n) => Math.round(n * 10) / 10;

const periodStart = (period) => {
  const now = new Date();
  if (period === "daily") return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (period === "weekly") return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  return new Date(0);
};

// ---------- per-user stats ----------
// One row per user who submitted something in the period:
// solved problems, points, easy/medium/hard split, submissions and acceptance rate.
async function aggregateStats(start, userIds) {
  const match = { createdAt: { $gte: start } };
  if (userIds) match.user = { $in: userIds };
  const isAccepted = { $cond: [{ $eq: ["$status", "Accepted"] }, 1, 0] };

  const rows = await Submission.aggregate([
    { $match: match },
    { $sort: { createdAt: 1 } },
    {
      $group: {
        _id: { user: "$user", problem: "$problem" },
        attempts: { $sum: 1 },
        accepted: { $sum: isAccepted },
        firstAcceptedAt: { $min: { $cond: [{ $eq: ["$status", "Accepted"] }, "$createdAt", null] } },
      },
    },
    { $lookup: { from: "problems", localField: "_id.problem", foreignField: "_id", as: "problem" } },
    { $unwind: "$problem" },
    {
      $group: {
        _id: "$_id.user",
        submissions: { $sum: "$attempts" },
        acceptedSubmissions: { $sum: "$accepted" },
        solved: { $sum: { $cond: [{ $gt: ["$accepted", 0] }, 1, 0] } },
        points: { $sum: { $cond: [{ $gt: ["$accepted", 0] }, "$problem.points", 0] } },
        easy: { $sum: { $cond: [{ $and: [{ $gt: ["$accepted", 0] }, { $eq: ["$problem.difficulty", "Easy"] }] }, 1, 0] } },
        medium: { $sum: { $cond: [{ $and: [{ $gt: ["$accepted", 0] }, { $eq: ["$problem.difficulty", "Medium"] }] }, 1, 0] } },
        hard: { $sum: { $cond: [{ $and: [{ $gt: ["$accepted", 0] }, { $eq: ["$problem.difficulty", "Hard"] }] }, 1, 0] } },
        lastSolvedAt: { $max: "$firstAcceptedAt" },
      },
    },
    { $limit: 1000 },
  ]);
  return rows;
}

// Current and best run of consecutive days with at least one accepted solution.
async function streaksFor(userIds) {
  if (!userIds.length) return new Map();
  const days = await Submission.aggregate([
    { $match: { user: { $in: userIds }, status: "Accepted" } },
    { $group: { _id: { user: "$user", day: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } } } } },
  ]);
  const byUser = new Map();
  for (const { _id } of days) {
    const key = String(_id.user);
    if (!byUser.has(key)) byUser.set(key, new Set());
    byUser.get(key).add(_id.day);
  }
  const result = new Map();
  const today = dayKey(new Date());
  const yesterday = dayKey(Date.now() - 86400000);
  for (const [key, set] of byUser) {
    const sorted = [...set].sort();
    let best = 0;
    let run = 0;
    let prev = null;
    for (const day of sorted) {
      run = prev && (new Date(day) - new Date(prev)) / 86400000 === 1 ? run + 1 : 1;
      best = Math.max(best, run);
      prev = day;
    }
    // The current streak only counts if the user solved something today or yesterday.
    let current = 0;
    if (set.has(today) || set.has(yesterday)) {
      const cursor = new Date(set.has(today) ? today : yesterday);
      while (set.has(dayKey(cursor))) { current += 1; cursor.setUTCDate(cursor.getUTCDate() - 1); }
    }
    result.set(key, { current, best });
  }
  return result;
}

// Ranked rows with user info and streaks attached.
// Deleted, banned/inactive and admin-hidden accounts never appear.
async function buildBoard(period, viewerId) {
  const stats = await aggregateStats(periodStart(period));
  const ids = stats.map((row) => row._id);
  const [users, streaks] = await Promise.all([
    User.find({ _id: { $in: ids } }).select("name username avatar accountStatus leaderboardHidden"),
    streaksFor(ids),
  ]);
  const userMap = new Map(users.map((u) => [String(u._id), u]));

  const visible = stats.filter((row) => {
    const user = userMap.get(String(row._id));
    return user && !user.leaderboardHidden && (user.accountStatus || "Active") === "Active";
  });
  visible.sort((a, b) =>
    b.points - a.points || b.solved - a.solved ||
    (b.acceptedSubmissions / b.submissions) - (a.acceptedSubmissions / a.submissions) ||
    new Date(a.lastSolvedAt || 0) - new Date(b.lastSolvedAt || 0));

  return visible.map((row, index) => {
    const user = userMap.get(String(row._id));
    const streak = streaks.get(String(row._id)) || { current: 0, best: 0 };
    return {
      rank: index + 1,
      userId: row._id,
      name: user.name,
      username: user.username || null,
      avatar: user.avatar || null,
      solved: row.solved,
      points: row.points,
      easy: row.easy,
      medium: row.medium,
      hard: row.hard,
      submissions: row.submissions,
      acceptanceRate: row.submissions ? round1((row.acceptedSubmissions / row.submissions) * 100) : 0,
      streak: streak.current,
      bestStreak: streak.best,
      lastSolvedAt: row.lastSolvedAt,
      isMe: Boolean(viewerId && String(row._id) === String(viewerId)),
    };
  });
}

// GET /api/coding/leaderboard?period=daily|weekly|all-time&limit=50
const getLeaderboard = async (req, res) => {
  try {
    const period = PERIODS.includes(req.query.period) ? req.query.period : "daily";
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 50));
    const board = await buildBoard(period, req.user?._id);
    const me = board.find((row) => row.isMe) || null;
    const myStreak = me ? me.streak : (req.user ? (await streaksFor([req.user._id])).get(String(req.user._id))?.current || 0 : 0);
    res.json({
      period,
      leaderboard: board.slice(0, limit),
      participants: board.length,
      me,            // the viewer's own row, even when they're outside the top `limit`
      streak: myStreak,
    });
  } catch (error) { res.status(500).json({ error: error.message }); }
};

// GET /api/coding/leaderboard/compare?a=<userId>&b=<userId>
// Head-to-head over all time: both users' stats plus which problems each one solved.
const compareUsers = async (req, res) => {
  try {
    const { a, b } = req.query;
    if (!mongoose.Types.ObjectId.isValid(a) || !mongoose.Types.ObjectId.isValid(b) || String(a) === String(b)) {
      return res.status(400).json({ error: "Pick two different users to compare" });
    }
    const board = await buildBoard("all-time", req.user?._id);
    const rowFor = async (id) => {
      const found = board.find((row) => String(row.userId) === String(id));
      if (found) return found;
      const user = await User.findById(id).select("name username avatar");
      if (!user) return null;
      return { rank: null, userId: user._id, name: user.name, username: user.username || null, avatar: user.avatar || null, solved: 0, points: 0, easy: 0, medium: 0, hard: 0, submissions: 0, acceptanceRate: 0, streak: 0, bestStreak: 0, lastSolvedAt: null, isMe: false };
    };
    const [rowA, rowB] = await Promise.all([rowFor(a), rowFor(b)]);
    if (!rowA || !rowB) return res.status(404).json({ error: "User not found" });

    const solved = await Submission.aggregate([
      { $match: { user: { $in: [rowA.userId, rowB.userId] }, status: "Accepted" } },
      { $group: { _id: { user: "$user", problem: "$problem" } } },
    ]);
    const setA = new Set(solved.filter((s) => String(s._id.user) === String(rowA.userId)).map((s) => String(s._id.problem)));
    const setB = new Set(solved.filter((s) => String(s._id.user) === String(rowB.userId)).map((s) => String(s._id.problem)));
    const allIds = [...new Set([...setA, ...setB])];
    const problems = await Problem.find({ _id: { $in: allIds } }).select("slug title difficulty points").sort({ number: 1 });
    const slim = (p) => ({ slug: p.slug, title: p.title, difficulty: p.difficulty, points: p.points });

    res.json({
      users: [rowA, rowB],
      shared: problems.filter((p) => setA.has(String(p._id)) && setB.has(String(p._id))).map(slim),
      onlyA: problems.filter((p) => setA.has(String(p._id)) && !setB.has(String(p._id))).map(slim),
      onlyB: problems.filter((p) => !setA.has(String(p._id)) && setB.has(String(p._id))).map(slim),
    });
  } catch (error) { res.status(500).json({ error: error.message }); }
};

module.exports = { getLeaderboard, compareUsers, buildBoard, streaksFor };
