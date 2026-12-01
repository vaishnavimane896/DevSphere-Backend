const mongoose = require("mongoose");
const LibraryProject = require("../models/LibraryProject");

const isAdmin = (user) => String(user?.role || "").toLowerCase() === "admin";
const sameId = (a, b) => String(a?._id || a) === String(b?._id || b);

const shape = (doc, user) => {
  const { likes = [], ...item } = doc.toObject();
  return {
    ...item,
    id: String(doc._id),
    likeCount: likes.length,
    liked: Boolean(user && likes.some((id) => sameId(id, user._id))),
    isMine: Boolean(user && sameId(item.author, user._id)),
  };
};

// GET /api/library?language=&search=
// Everyone sees published projects; members also see their own pending submissions.
const getLibraryProjects = async (req, res) => {
  try {
    const { language, search } = req.query;
    const filter = { $or: [{ status: "published" }, ...(req.user ? [{ author: req.user._id }] : [])] };
    if (language) filter.language = { $regex: `^${String(language).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" };
    if (search) {
      const rx = { $regex: String(search).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
      filter.$and = [{ $or: [{ title: rx }, { description: rx }, { tags: rx }] }];
    }
    const items = await LibraryProject.find(filter).populate("author", "name username avatar").sort({ featured: -1, createdAt: -1 });
    res.json({ count: items.length, items: items.map((doc) => shape(doc, req.user)) });
  } catch (error) { res.status(500).json({ error: error.message }); }
};

// POST /api/library   (members' submissions wait for admin approval)
const createLibraryProject = async (req, res) => {
  try {
    const { title, language, description, tags, repoUrl } = req.body;
    if (!title?.trim() || !description?.trim() || !language?.trim()) {
      return res.status(400).json({ error: "Title, language and description are required" });
    }
    const parsedTags = (Array.isArray(tags) ? tags : String(tags || "").split(",")).map((t) => String(t).trim()).filter(Boolean).slice(0, 6);
    const item = await LibraryProject.create({
      title: title.trim(),
      language: language.trim(),
      description: description.trim(),
      tags: parsedTags,
      repoUrl: repoUrl || null,
      downloadUrl: repoUrl || null,
      author: req.user._id,
      status: isAdmin(req.user) ? "published" : "pending",
    });
    await item.populate("author", "name username avatar");
    res.status(201).json({ item: shape(item, req.user), pending: item.status === "pending" });
  } catch (error) { res.status(500).json({ error: error.message }); }
};

// POST /api/library/:id/like   toggles the viewer's like
const toggleLike = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) return res.status(400).json({ error: "Invalid id" });
    const item = await LibraryProject.findById(req.params.id);
    if (!item || (item.status !== "published" && !sameId(item.author, req.user._id))) return res.status(404).json({ error: "Project not found" });
    const liked = item.likes.some((id) => sameId(id, req.user._id));
    item.likes = liked ? item.likes.filter((id) => !sameId(id, req.user._id)) : [...item.likes, req.user._id];
    await item.save({ timestamps: false });
    res.json({ liked: !liked, likeCount: item.likes.length });
  } catch (error) { res.status(500).json({ error: error.message }); }
};

// DELETE /api/library/:id   (author or admin)
const deleteLibraryProject = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) return res.status(400).json({ error: "Invalid id" });
    const item = await LibraryProject.findById(req.params.id);
    if (!item) return res.status(404).json({ error: "Project not found" });
    if (!sameId(item.author, req.user._id) && !isAdmin(req.user)) return res.status(403).json({ error: "Only the author can delete this project" });
    await item.deleteOne();
    res.json({ deleted: true });
  } catch (error) { res.status(500).json({ error: error.message }); }
};

module.exports = { getLibraryProjects, createLibraryProject, toggleLike, deleteLibraryProject };
