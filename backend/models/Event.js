const mongoose = require("mongoose");

// Community events shown on the dashboard. Managed entirely from the admin panel.
const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    description: { type: String, default: "", maxlength: 1000 },
    type: { type: String, enum: ["Hackathon", "Workshop", "Webinar", "Contest", "Meetup", "Other"], default: "Other" },
    startsAt: { type: Date, required: true },
    location: { type: String, default: "Online", trim: true },
    url: { type: String, default: "", trim: true },
    published: { type: Boolean, default: true },
  },
  { timestamps: true }
);

eventSchema.index({ startsAt: 1 });

module.exports = mongoose.model("Event", eventSchema);
