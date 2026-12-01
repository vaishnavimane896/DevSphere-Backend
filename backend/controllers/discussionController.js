const mongoose = require("mongoose");
const Discussion = require("../models/Discussion");

const AUTHOR_FIELDS = "name username role avatar";
const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);
const isAdmin = (user) => String(user?.role || "").toLowerCase() === "admin";
const sameId = (a, b) => String(a?._id || a) === String(b?._id || b);
const fail = (res, error) => res.status(500).json({ error: error.message });

// ---------- reactions ----------
// One user has at most one reaction ("like" | "dislike") per post or reply.
// `votes` always stays equal to the net score, so sorting by it is cheap.
const reactionOf = (target, userId) => {
  if (!userId) return null;
  if (target.likes?.some((id) => sameId(id, userId))) return "like";
  if (target.dislikes?.some((id) => sameId(id, userId))) return "dislike";
  return null;
};
// Seeded content has a base score with no individual likers. Fold it into the counts so
// likeCount - dislikeCount always equals `votes`.
const countsOf = (target) => {
  const likes = target.likes?.length || 0;
  const dislikes = target.dislikes?.length || 0;
  const base = (target.votes || 0) - (likes - dislikes);
  return { likeCount: likes + Math.max(base, 0), dislikeCount: dislikes + Math.max(-base, 0) };
};
const scoreOf = (reaction) => (reaction === "like" ? 1 : reaction === "dislike" ? -1 : 0);

function applyReaction(target, userId, next) {
  const prev = reactionOf(target, userId);
  if (prev === next) return;
  target.likes = (target.likes || []).filter((id) => !sameId(id, userId));
  target.dislikes = (target.dislikes || []).filter((id) => !sameId(id, userId));
  if (next === "like") target.likes.push(userId);
  if (next === "dislike") target.dislikes.push(userId);
  target.votes = (target.votes || 0) + scoreOf(next) - scoreOf(prev);
}

const parseReaction = (body = {}) => {
  // Accepts { reaction: "like" | "dislike" | null } and the old { direction: "up" | "down" }.
  const raw = body.reaction ?? (body.direction === "up" ? "like" : body.direction === "down" ? "dislike" : null);
  return raw === "like" || raw === "dislike" ? raw : null;
};

// ---------- response shapes ----------
// The raw like/dislike id arrays never leave the server; clients get counts + their own reaction.
const shapeAnswer = (answer, user, discussion) => {
  const plain = answer.toObject ? answer.toObject() : answer;
  const { likes = [], dislikes = [], ...rest } = plain;
  return {
    ...rest,
    ...countsOf(plain),
    myReaction: reactionOf(plain, user?._id),
    isOwner: Boolean(user && sameId(plain.author, user._id)),
    canDelete: Boolean(user && (sameId(plain.author, user._id) || sameId(discussion.author, user._id) || isAdmin(user))),
  };
};

const shape = (doc, user, { withAnswers = false } = {}) => {
  const plain = doc.toObject();
  const { likes = [], dislikes = [], answers = [], ...rest } = plain;
  const out = {
    ...rest,
    id: doc._id,
    answerCount: answers.length,
    ...countsOf(plain),
    myReaction: reactionOf(plain, user?._id),
    isOwner: Boolean(user && sameId(plain.author, user._id)),
    canDelete: Boolean(user && (sameId(plain.author, user._id) || isAdmin(user))),
  };
  if (withAnswers) out.answers = doc.answers.map((answer) => shapeAnswer(answer, user, plain));
  return out;
};

const normalizeTags = (tags = []) =>
  [...new Set((Array.isArray(tags) ? tags : String(tags).split(",")).map((tag) => String(tag).trim().toLowerCase().replace(/^#/, "")).filter(Boolean))].slice(0, 8);

// ---------- discussions ----------
const SORTS = {
  latest: { createdAt: -1 },
  active: { lastActivityAt: -1 },
  top: { votes: -1, createdAt: -1 },
  unanswered: { createdAt: -1 },
  solved: { lastActivityAt: -1 },
};

const getDiscussions = async (req, res) => {
  try {
    const { tab = "latest", search = "", tag = "", page = 1, pageSize = 12 } = req.query;
    const filter = {};
    if (tag) filter.tags = String(tag).toLowerCase();
    if (String(search).trim()) filter.$text = { $search: String(search).trim() };
    if (tab === "unanswered") filter["answers.0"] = { $exists: false };
    if (tab === "solved") filter.solved = true;
    const safePage = Math.max(1, Number(page) || 1);
    const size = Math.min(50, Math.max(1, Number(pageSize) || 12));
    const [docs, total] = await Promise.all([
      Discussion.find(filter).sort(SORTS[tab] || SORTS.latest).skip((safePage - 1) * size).limit(size).populate("author", AUTHOR_FIELDS),
      Discussion.countDocuments(filter),
    ]);
    res.json({ discussions: docs.map((doc) => shape(doc, req.user)), total, page: safePage, pageSize: size, pages: Math.ceil(total / size) });
  } catch (error) { fail(res, error); }
};

const getDiscussion = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) return res.status(400).json({ error: "Invalid discussion id" });
    const doc = await Discussion.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } }, { new: true, timestamps: false })
      .populate("author", AUTHOR_FIELDS)
      .populate("answers.author", AUTHOR_FIELDS);
    if (!doc) return res.status(404).json({ error: "Discussion not found" });
    res.json({ discussion: shape(doc, req.user, { withAnswers: true }) });
  } catch (error) { fail(res, error); }
};

const createDiscussion = async (req, res) => {
  try {
    const { title, body, tags } = req.body;
    if (!title?.trim() || !body?.trim()) return res.status(400).json({ error: "Title and body are required" });
    const doc = await Discussion.create({ title: title.trim(), body: body.trim(), tags: normalizeTags(tags), author: req.user._id });
    await doc.populate("author", AUTHOR_FIELDS);
    res.status(201).json({ discussion: shape(doc, req.user) });
  } catch (error) { fail(res, error); }
};

const updateDiscussion = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) return res.status(400).json({ error: "Invalid discussion id" });
    const doc = await Discussion.findById(req.params.id);
    if (!doc) return res.status(404).json({ error: "Discussion not found" });
    if (!sameId(doc.author, req.user._id) && !isAdmin(req.user)) return res.status(403).json({ error: "Only the author can edit this discussion" });
    const { title, body, tags } = req.body;
    if (title !== undefined) { if (!String(title).trim()) return res.status(400).json({ error: "Title cannot be empty" }); doc.title = String(title).trim(); }
    if (body !== undefined) { if (!String(body).trim()) return res.status(400).json({ error: "Body cannot be empty" }); doc.body = String(body).trim(); }
    if (tags !== undefined) doc.tags = normalizeTags(tags);
    await doc.save();
    await doc.populate([{ path: "author", select: AUTHOR_FIELDS }, { path: "answers.author", select: AUTHOR_FIELDS }]);
    res.json({ discussion: shape(doc, req.user, { withAnswers: true }) });
  } catch (error) { fail(res, error); }
};

const deleteDiscussion = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) return res.status(400).json({ error: "Invalid discussion id" });
    const doc = await Discussion.findById(req.params.id);
    if (!doc) return res.status(404).json({ error: "Discussion not found" });
    if (!sameId(doc.author, req.user._id) && !isAdmin(req.user)) return res.status(403).json({ error: "Only the author can delete this discussion" });
    await doc.deleteOne();
    res.json({ deleted: true });
  } catch (error) { fail(res, error); }
};

const reactToDiscussion = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) return res.status(400).json({ error: "Invalid discussion id" });
    const doc = await Discussion.findById(req.params.id);
    if (!doc) return res.status(404).json({ error: "Discussion not found" });
    const reaction = parseReaction(req.body);
    applyReaction(doc, req.user._id, reaction);
    await doc.save({ timestamps: false });
    res.json({ id: doc._id, votes: doc.votes, ...countsOf(doc), myReaction: reaction });
  } catch (error) { fail(res, error); }
};

// ---------- replies ----------
const addAnswer = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) return res.status(400).json({ error: "Invalid discussion id" });
    const body = String(req.body.body || "").trim();
    if (!body) return res.status(400).json({ error: "Reply cannot be empty" });
    const doc = await Discussion.findById(req.params.id);
    if (!doc) return res.status(404).json({ error: "Discussion not found" });
    doc.answers.push({ author: req.user._id, body });
    doc.lastActivityAt = new Date();
    await doc.save();
    await doc.populate([{ path: "author", select: AUTHOR_FIELDS }, { path: "answers.author", select: AUTHOR_FIELDS }]);
    res.status(201).json({ discussion: shape(doc, req.user, { withAnswers: true }) });
  } catch (error) { fail(res, error); }
};

const deleteAnswer = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) return res.status(400).json({ error: "Invalid discussion id" });
    const doc = await Discussion.findById(req.params.id);
    if (!doc) return res.status(404).json({ error: "Discussion not found" });
    const answer = doc.answers.id(req.params.answerId);
    if (!answer) return res.status(404).json({ error: "Reply not found" });
    const allowed = sameId(answer.author, req.user._id) || sameId(doc.author, req.user._id) || isAdmin(req.user);
    if (!allowed) return res.status(403).json({ error: "You can't delete this reply" });
    const wasAccepted = answer.accepted;
    answer.deleteOne();
    if (wasAccepted) doc.solved = false;
    await doc.save();
    await doc.populate([{ path: "author", select: AUTHOR_FIELDS }, { path: "answers.author", select: AUTHOR_FIELDS }]);
    res.json({ discussion: shape(doc, req.user, { withAnswers: true }) });
  } catch (error) { fail(res, error); }
};

const reactToAnswer = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) return res.status(400).json({ error: "Invalid discussion id" });
    const doc = await Discussion.findById(req.params.id);
    if (!doc) return res.status(404).json({ error: "Discussion not found" });
    const answer = doc.answers.id(req.params.answerId);
    if (!answer) return res.status(404).json({ error: "Reply not found" });
    const reaction = parseReaction(req.body);
    applyReaction(answer, req.user._id, reaction);
    await doc.save({ timestamps: false });
    res.json({ id: answer._id, votes: answer.votes, ...countsOf(answer), myReaction: reaction });
  } catch (error) { fail(res, error); }
};

// Toggles: accepting the already-accepted reply un-accepts it.
const acceptAnswer = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) return res.status(400).json({ error: "Invalid discussion id" });
    const doc = await Discussion.findById(req.params.id);
    if (!doc) return res.status(404).json({ error: "Discussion not found" });
    if (!sameId(doc.author, req.user._id)) return res.status(403).json({ error: "Only the discussion author can accept a reply" });
    const answer = doc.answers.id(req.params.answerId);
    if (!answer) return res.status(404).json({ error: "Reply not found" });
    const makeAccepted = !answer.accepted;
    doc.answers.forEach((item) => { item.accepted = makeAccepted && sameId(item._id, answer._id); });
    doc.solved = makeAccepted;
    doc.lastActivityAt = new Date();
    await doc.save();
    res.json({ solved: doc.solved, acceptedAnswerId: makeAccepted ? String(answer._id) : null });
  } catch (error) { fail(res, error); }
};

const getDiscussionStats = async (_req, res) => {
  try {
    const [total, solved, unanswered, tags] = await Promise.all([
      Discussion.countDocuments(),
      Discussion.countDocuments({ solved: true }),
      Discussion.countDocuments({ "answers.0": { $exists: false } }),
      Discussion.aggregate([{ $unwind: "$tags" }, { $group: { _id: "$tags", count: { $sum: 1 } } }, { $sort: { count: -1 } }, { $limit: 12 }]),
    ]);
    res.json({ stats: { total, solved, unanswered, tags: tags.map((item) => ({ tag: item._id, count: item.count })) } });
  } catch (error) { fail(res, error); }
};

module.exports = {
  getDiscussions, getDiscussion, createDiscussion, updateDiscussion, deleteDiscussion, reactToDiscussion,
  addAnswer, deleteAnswer, reactToAnswer, acceptAnswer, getDiscussionStats,
};
