const mongoose = require("mongoose");

const participantSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },

    branch: { type: String, required: true, trim: true, maxlength: 80 },
    year: { type: String, required: true, enum: ["1st", "2nd", "3rd", "4th"] },
    registeredAt: { type: Date, default: Date.now },
  },
  { versionKey: false }
);

module.exports = mongoose.model("Participant", participantSchema);
