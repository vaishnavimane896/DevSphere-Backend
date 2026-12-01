const mongoose = require("mongoose");

// A finished project people can browse, preview and open ("Explore Projects").
// Submissions from members start as "pending" until an admin publishes them.
const libraryProjectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    language: { type: String, required: true },
    description: { type: String, required: true },
    tags: [{ type: String, trim: true }],
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    repoUrl: { type: String, default: null },
    downloadUrl: { type: String, default: null },
    status: { type: String, enum: ["pending", "published"], default: "published" },
    featured: { type: Boolean, default: false },
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true }
);

module.exports = mongoose.model("LibraryProject", libraryProjectSchema);
