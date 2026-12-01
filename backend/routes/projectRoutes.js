const express = require("express");
const router = express.Router();

const { protect, optionalProtect } = require("../middlewares/authMiddleware");
const c = require("../controllers/projectController");

router.get("/stats", optionalProtect, c.getProjectStats);
router.get("/applications/mine", protect, c.getMyApplications);

router.get("/", optionalProtect, c.getProjects);
router.post("/", protect, c.createProject);
router.get("/:id", optionalProtect, c.getProjectById);
router.patch("/:id", protect, c.updateProject);
router.delete("/:id", protect, c.deleteProject);

router.post("/:id/apply", protect, c.applyToProject);
router.delete("/:id/apply", protect, c.withdrawApplication);
router.post("/:id/leave", protect, c.leaveProject);
router.patch("/:id/applications/:appId", protect, c.reviewApplication);

module.exports = router;
