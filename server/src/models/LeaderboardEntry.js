const mongoose = require("mongoose");

/**
 * Updated for Phase 4:
 * - participant ref links to Participant model
 * - name/branch are denormalised from Participant at submission time for fast reads
 * - Old seeded entries keep their standalone name (participant field optional)
 */
const leaderboardEntrySchema = new mongoose.Schema(
  {
    participant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Participant",
    },
    // Denormalised at write time — no JOIN needed on every read
    name:   { type: String, trim: true, maxlength: 60 },
    branch: { type: String, trim: true },
    wpm: {
      type: Number,
      required: true,
      min: [0, "WPM cannot be negative"],
      max: [300, "WPM above 300 is not credible"],
    },
    accuracy: {
      type: Number,
      required: true,
      min: [0, "Accuracy cannot be negative"],
      max: [100, "Accuracy cannot exceed 100"],
    },
    date: { type: Date, default: Date.now },
  },
  { versionKey: false }
);

leaderboardEntrySchema.index({ wpm: -1 });

module.exports = mongoose.model("LeaderboardEntry", leaderboardEntrySchema);
