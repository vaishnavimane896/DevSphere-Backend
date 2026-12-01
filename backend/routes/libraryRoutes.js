const express = require("express");
const router = express.Router();

const { protect, optionalProtect } = require("../middlewares/authMiddleware");
const c = require("../controllers/libraryController");

router.get("/", optionalProtect, c.getLibraryProjects);
router.post("/", protect, c.createLibraryProject);
router.post("/:id/like", protect, c.toggleLike);
router.delete("/:id", protect, c.deleteLibraryProject);

module.exports = router;
