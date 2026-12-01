const mongoose = require("mongoose");

const { ObjectId } = mongoose.Schema.Types;

// A reply under a discussion. `votes` is the net score (likes - dislikes, plus any seeded base score).
const answerSchema = new mongoose.Schema({
  author: { type: ObjectId, ref: "User", required: true },
  body: { type: String, required: true, trim: true, maxlength: 10000 },
  votes: { type: Number, default: 0 },
  likes: [{ type: ObjectId, ref: "User" }],
  dislikes: [{ type: ObjectId, ref: "User" }],
  accepted: { type: Boolean, default: false },
}, { timestamps: true });

const discussionSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 180 },
  body: { type: String, required: true, trim: true, maxlength: 15000 },
  tags: [{ type: String, trim: true, lowercase: true }],
  author: { type: ObjectId, ref: "User", required: true },
  answers: { type: [answerSchema], default: [] },
  votes: { type: Number, default: 0 },
  likes: [{ type: ObjectId, ref: "User" }],
  dislikes: [{ type: ObjectId, ref: "User" }],
  views: { type: Number, default: 0 },
  solved: { type: Boolean, default: false },
  lastActivityAt: { type: Date, default: Date.now },
}, { timestamps: true });

discussionSchema.index({ createdAt: -1 });
discussionSchema.index({ votes: -1, createdAt: -1 });
discussionSchema.index({ lastActivityAt: -1 });
discussionSchema.index({ tags: 1 });
discussionSchema.index({ title: "text", body: "text" });

module.exports = mongoose.model("Discussion", discussionSchema);
