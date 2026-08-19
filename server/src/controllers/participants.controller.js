const { validationResult } = require("express-validator");
const Participant = require("../models/Participant");

/** POST /api/participants — register a new participant, return their id */
async function registerParticipant(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array().map((e) => e.msg).join("; ") });
    }
    const { name, branch, year } = req.body;
    const participant = await Participant.create({ name, branch, year });
    res.status(201).json({
      participantId: participant._id,
      name: participant.name,
      branch: participant.branch,
      year: participant.year,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { registerParticipant };
