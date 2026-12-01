const express = require("express");
const { protect, optionalProtect } = require("../middlewares/authMiddleware");
const c = require("../controllers/discussionController");

const router = express.Router();

router.get("/stats", c.getDiscussionStats);

router.get("/", optionalProtect, c.getDiscussions);
router.post("/", protect, c.createDiscussion);
router.get("/:id", optionalProtect, c.getDiscussion);
router.patch("/:id", protect, c.updateDiscussion);
router.delete("/:id", protect, c.deleteDiscussion);

// like / dislike: body { reaction: "like" | "dislike" | null }  (null clears it)
router.post("/:id/react", protect, c.reactToDiscussion);
router.post("/:id/vote", protect, c.reactToDiscussion); // old endpoint, kept so nothing else breaks

router.post("/:id/answers", protect, c.addAnswer);
router.delete("/:id/answers/:answerId", protect, c.deleteAnswer);
router.post("/:id/answers/:answerId/react", protect, c.reactToAnswer);
router.post("/:id/answers/:answerId/accept", protect, c.acceptAnswer);

module.exports = router;
