const Event = require("../models/Event");

// GET /api/events?limit=3   upcoming published events, soonest first
const getEvents = async (req, res) => {
  try {
    const limit = Math.min(20, Math.max(1, Number(req.query.limit) || 5));
    const events = await Event.find({ published: true, startsAt: { $gte: new Date() } }).sort({ startsAt: 1 }).limit(limit);
    res.json({ events: events.map((e) => ({ id: e._id, title: e.title, description: e.description, type: e.type, startsAt: e.startsAt, location: e.location, url: e.url })) });
  } catch (error) { res.status(500).json({ error: error.message }); }
};

module.exports = { getEvents };
