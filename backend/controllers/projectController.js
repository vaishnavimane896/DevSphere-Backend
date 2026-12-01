const mongoose = require("mongoose");
const Project = require("../models/Project");
const Application = require("../models/Application");

// Reshapes a Project mongoose doc into what the frontend cards expect,
// adding the computed `isOwnTeam` flag (true if the logged-in user is the
// lead or a member) since that isn't stored on the document itself.
function shapeProject(projectDoc, userId) {
  const project = projectDoc.toObject();
  const isOwnTeam = userId
    ? String(project.lead?._id || project.lead) === String(userId) ||
      project.members?.some((m) => String(m._id || m) === String(userId))
    : false;

  return { ...project, isOwnTeam };
}

// GET /api/projects?tech=&difficulty=&stage=&role=&search=&mine=true
const getProjects = async (req, res) => {
  try {
    const { tech, difficulty, stage, role, search, mine } = req.query;
    const filter = {};

    if (tech) filter.techStack = tech;
    if (difficulty) filter.difficulty = difficulty;
    if (stage) filter["status.stage"] = stage;
    if (role) filter["openPositions.role"] = { $regex: role, $options: "i" };

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { techStack: { $regex: search, $options: "i" } },
      ];
    }

    if (mine === "true" && req.user) {
      filter.$and = [
        ...(filter.$and || []),
        { $or: [{ lead: req.user._id }, { members: req.user._id }] },
      ];
    }

    const projects = await Project.find(filter)
      .populate("lead", "name email")
      .populate("members", "name email")
      .sort({ createdAt: -1 });

    const shaped = projects.map((p) => shapeProject(p, req.user?._id));

    res.status(200).json({ count: shaped.length, projects: shaped });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET /api/projects/:id
const getProjectById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: "Invalid Project ID format" });
    }

    const project = await Project.findById(req.params.id)
      .populate("lead", "name username avatar")
      .populate("members", "name username avatar");

    if (!project) {
      return res.status(404).json({ error: "Project not found" });
    }

    const shaped = shapeProject(project, req.user?._id);
    shaped.isLead = Boolean(req.user && String(project.lead._id) === String(req.user._id));

    if (req.user) {
      const mine = await Application.findOne({ project: project._id, applicant: req.user._id });
      shaped.myApplication = mine ? { id: mine._id, role: mine.role, status: mine.status } : null;
    }
    if (shaped.isLead) {
      const apps = await Application.find({ project: project._id }).sort({ createdAt: -1 }).populate("applicant", "name username avatar");
      shaped.applications = apps.map((a) => ({ id: a._id, role: a.role, message: a.message, status: a.status, createdAt: a.createdAt, applicant: a.applicant }));
    }

    res.status(200).json({ project: shaped });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// POST /api/projects
// Body: { title, description, techStack, difficulty, status, openPositions }
const createProject = async (req, res) => {
  try {
    const { title, description, techStack, difficulty, status, openPositions, progress, version } = req.body;

    if (!title || !description) {
      return res.status(400).json({ error: "Title and description are required" });
    }

    const formattedTechStack = Array.isArray(techStack)
      ? techStack
      : typeof techStack === "string"
      ? techStack.split(",").map((s) => s.trim()).filter(Boolean)
      : [];

    const project = await Project.create({
      title: title.trim(),
      description: description.trim(),
      techStack: formattedTechStack,
      difficulty: difficulty || "Intermediate",
      status: status || undefined,
      openPositions: openPositions || [],
      progress: progress || undefined,
      version: version || null,
      lead: req.user._id,
      members: [req.user._id],
    });

    res.status(201).json({ message: "Project created successfully", project });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// POST /api/projects/:id/apply
// Body: { role, message }
const applyToProject = async (req, res) => {
  try {
    const { role, message } = req.body;

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: "Invalid Project ID format" });
    }

    if (!role) {
      return res.status(400).json({ error: "A role selection is required" });
    }

    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ error: "Project not found" });
    }

    const isTeamMember =
      String(project.lead) === String(req.user._id) ||
      project.members.some((m) => String(m) === String(req.user._id));
    if (isTeamMember) {
      return res.status(400).json({ error: "You are already on this project's team" });
    }

    const validRole = project.openPositions.some(
      (p) => p.role.toLowerCase() === role.trim().toLowerCase()
    );
    if (!validRole) {
      return res.status(400).json({ error: "That role is not open on this project" });
    }

    const alreadyApplied = await Application.findOne({
      project: project._id,
      applicant: req.user._id,
    });
    if (alreadyApplied) {
      return res.status(409).json({ error: "You already applied to this project" });
    }

    const application = await Application.create({
      project: project._id,
      applicant: req.user._id,
      role: role.trim(),
      message: message || "",
    });

    res.status(201).json({ message: "Application submitted successfully", application });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET /api/projects/stats — powers the StatsBento widget
const getProjectStats = async (req, res) => {
  try {
    const [activeCollabs, shippedToProd, openSeatsAgg, totalApplications, acceptedApplications] =
      await Promise.all([
        Project.countDocuments({ "status.stage": { $ne: "Production" } }),
        Project.countDocuments({ "status.stage": "Production" }),
        Project.aggregate([{ $unwind: "$openPositions" }, { $count: "openRoles" }]),
        Application.countDocuments(),
        Application.countDocuments({ status: "accepted" }),
      ]);

    const openSeats = openSeatsAgg[0]?.openRoles || 0;
    const matchRate = totalApplications
      ? ((acceptedApplications / totalApplications) * 100).toFixed(1)
      : "0.0";

    res.status(200).json({
      stats: [
        { label: "Active Collabs", value: String(activeCollabs), icon: "hub" },
        { label: "Open Seats", value: `${openSeats} Roles`, icon: "seats" },
        { label: "Shipped to Prod", value: `${shippedToProd} MVPs`, icon: "rocket" },
        { label: "Match Rate", value: `${matchRate}%`, icon: "verified" },
      ],
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const isLead = (project, user) => String(project.lead) === String(user._id);

// PATCH /api/projects/:id   (lead only)
const updateProject = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) return res.status(400).json({ error: "Invalid Project ID format" });
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ error: "Project not found" });
    if (!isLead(project, req.user)) return res.status(403).json({ error: "Only the project lead can edit this project" });

    const { title, description, techStack, difficulty, stage, openPositions, percent } = req.body;
    if (title !== undefined) project.title = String(title).trim() || project.title;
    if (description !== undefined) project.description = String(description).trim() || project.description;
    if (techStack !== undefined) project.techStack = (Array.isArray(techStack) ? techStack : String(techStack).split(",")).map((t) => String(t).trim()).filter(Boolean);
    if (difficulty) project.difficulty = difficulty;
    if (stage) project.status = { ...project.status.toObject(), stage, label: stage };
    if (Array.isArray(openPositions)) project.openPositions = openPositions.filter((p) => p.role?.trim()).map((p) => ({ role: p.role.trim(), slots: p.slots || "1 slot" }));
    if (percent !== undefined && !Number.isNaN(Number(percent))) project.progress = { ...project.progress.toObject(), percent: Math.max(0, Math.min(100, Number(percent))), label: `${Math.round(Number(percent))}% complete` };
    await project.save();
    res.json({ message: "Project updated" });
  } catch (error) { res.status(500).json({ error: error.message }); }
};

// DELETE /api/projects/:id   (lead only)
const deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ error: "Project not found" });
    if (!isLead(project, req.user)) return res.status(403).json({ error: "Only the project lead can delete this project" });
    await Promise.all([project.deleteOne(), Application.deleteMany({ project: project._id })]);
    res.json({ deleted: true });
  } catch (error) { res.status(500).json({ error: error.message }); }
};

// POST /api/projects/:id/leave   (members other than the lead)
const leaveProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ error: "Project not found" });
    if (isLead(project, req.user)) return res.status(400).json({ error: "The lead can't leave. Delete the project or hand it over first." });
    project.members = project.members.filter((m) => String(m) !== String(req.user._id));
    await project.save();
    await Application.deleteMany({ project: project._id, applicant: req.user._id });
    res.json({ left: true });
  } catch (error) { res.status(500).json({ error: error.message }); }
};

// PATCH /api/projects/:id/applications/:appId   { status: "accepted" | "rejected" }   (lead only)
const reviewApplication = async (req, res) => {
  try {
    const { status } = req.body;
    if (!["accepted", "rejected"].includes(status)) return res.status(400).json({ error: "status must be accepted or rejected" });
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ error: "Project not found" });
    if (!isLead(project, req.user)) return res.status(403).json({ error: "Only the project lead can review applications" });
    const application = await Application.findOne({ _id: req.params.appId, project: project._id });
    if (!application) return res.status(404).json({ error: "Application not found" });
    if (application.status !== "pending") return res.status(400).json({ error: `This application was already ${application.status}` });

    application.status = status;
    await application.save();

    if (status === "accepted") {
      if (!project.members.some((m) => String(m) === String(application.applicant))) project.members.push(application.applicant);
      // Use up one slot of the role they applied for; remove the position when none are left.
      const position = project.openPositions.find((p) => p.role.toLowerCase() === application.role.toLowerCase());
      if (position) {
        const left = (parseInt(position.slots, 10) || 1) - 1;
        if (left <= 0) project.openPositions = project.openPositions.filter((p) => p !== position);
        else position.slots = `${left} ${left === 1 ? "slot" : "slots"}`;
      }
      await project.save();
    }
    res.json({ status });
  } catch (error) { res.status(500).json({ error: error.message }); }
};

// DELETE /api/projects/:id/apply   withdraw my own pending application
const withdrawApplication = async (req, res) => {
  try {
    const removed = await Application.findOneAndDelete({ project: req.params.id, applicant: req.user._id, status: "pending" });
    if (!removed) return res.status(404).json({ error: "No pending application to withdraw" });
    res.json({ withdrawn: true });
  } catch (error) { res.status(500).json({ error: error.message }); }
};

// GET /api/projects/applications/mine   what happened to the applications I sent
const getMyApplications = async (req, res) => {
  try {
    const apps = await Application.find({ applicant: req.user._id }).sort({ createdAt: -1 }).populate("project", "title");
    res.json({ applications: apps.filter((a) => a.project).map((a) => ({ id: a._id, projectId: a.project._id, projectTitle: a.project.title, role: a.role, status: a.status, createdAt: a.createdAt })) });
  } catch (error) { res.status(500).json({ error: error.message }); }
};

module.exports = {
  updateProject, deleteProject, leaveProject, reviewApplication, withdrawApplication, getMyApplications,
  getProjects,
  getProjectById,
  createProject,
  applyToProject,
  getProjectStats,
};