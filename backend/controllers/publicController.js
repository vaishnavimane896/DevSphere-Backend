const User = require("../models/userModel");
const Problem = require("../models/Problem");
const Roadmap = require("../models/Roadmap");
const Project = require("../models/Project");
const LibraryProject = require("../models/LibraryProject");
const Discussion = require("../models/Discussion");
const Mentor = require("../models/Mentor");

// GET /api/public/stats   real totals for the landing page (no login needed)
const getPublicStats = async (_req, res) => {
  try {
    const [developers, problems, roadmaps, teams, projects, discussions, mentors] = await Promise.all([
      User.countDocuments({ accountStatus: "Active" }),
      Problem.countDocuments(),
      Roadmap.countDocuments(),
      Project.countDocuments(),
      LibraryProject.countDocuments({ status: "published" }),
      Discussion.countDocuments(),
      Mentor.countDocuments(),
    ]);
    res.json({ developers, problems, roadmaps, teams, projects, discussions, mentors });
  } catch (error) { res.status(500).json({ error: error.message }); }
};

module.exports = { getPublicStats };
