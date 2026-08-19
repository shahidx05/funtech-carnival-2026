const mongoose = require("mongoose");

/**
 * Club — single document collection.
 * stats.value kept as String (e.g. "200+") to match frontend mock exactly.
 */
const clubSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    shortName: { type: String },
    tagline: { type: String },
    hook: { type: String },
    about: { type: String },
    instagram: { type: String },
    linkedin: { type: String },
    twitter: { type: String },
    stats: [
      {
        label: { type: String },
        value: { type: String }, // "200+" shape — kept as String
        icon: { type: String },
        _id: false,
      },
    ],
  },
  { versionKey: false }
);

module.exports = mongoose.model("Club", clubSchema);
