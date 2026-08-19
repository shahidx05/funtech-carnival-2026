const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    date: { type: Date, required: true },
    location: { type: String },
    blurb: { type: String },
    tag: { type: String, enum: ["Workshop", "Hackathon", "Community", "Talk"] },
    icon: { type: String },
  },
  { versionKey: false }
);

module.exports = mongoose.model("Event", eventSchema);
