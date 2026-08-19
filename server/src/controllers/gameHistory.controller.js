const { validationResult } = require("express-validator");
const GameHistory = require("../models/GameHistory");
const Participant  = require("../models/Participant");

/** POST /api/game-history — log a completed game play */
async function logGameHistory(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array().map((e) => e.msg).join("; ") });
    }
    const { participantId, gameType, result } = req.body;

    // Verify participant exists
    const participant = await Participant.findById(participantId).lean();
    if (!participant) {
      return res.status(404).json({ error: "Participant not found. Please register first." });
    }

    const entry = await GameHistory.create({ participant: participantId, gameType, result });
    res.status(201).json({ success: true, historyId: entry._id });
  } catch (err) {
    next(err);
  }
}

/** GET /api/game-history — global history of all participants with pagination */
async function getGlobalHistory(req, res, next) {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const skip = (page - 1) * limit;

    const total = await GameHistory.countDocuments();
    const history = await GameHistory.find()
      .populate("participant", "name branch year")
      .sort({ playedAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    res.json({
      history,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalEntries: total,
    });
  } catch (err) {
    next(err);
  }
}

/** GET /api/game-history/:participantId — full history for one participant */
async function getParticipantHistory(req, res, next) {
  try {
    const { participantId } = req.params;

    const participant = await Participant.findById(participantId).lean();
    if (!participant) {
      return res.status(404).json({ error: "Participant not found." });
    }

    const history = await GameHistory.find({ participant: participantId })
      .sort({ playedAt: -1 })
      .lean();

    res.json({ participant, history });
  } catch (err) {
    next(err);
  }
}

module.exports = { logGameHistory, getParticipantHistory, getGlobalHistory };
