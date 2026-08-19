const { validationResult } = require("express-validator");
const LeaderboardEntry = require("../models/LeaderboardEntry");
const Participant      = require("../models/Participant");
const GameHistory      = require("../models/GameHistory");

/** GET /api/leaderboard?gameType=...&limit=20 */
async function getLeaderboard(req, res, next) {
  try {
    const { gameType } = req.query;
    const limit = Math.min(parseInt(req.query.limit, 10) || 20, 100);

    if (!gameType || gameType === "typing-speed") {
      const entries = await LeaderboardEntry.find()
        .sort({ wpm: -1 })
        .limit(limit)
        .lean();
      return res.json(entries);
    }

    // Query GameHistory for other gameTypes via aggregation (best score per player)
    const rawEntries = await GameHistory.aggregate([
      { $match: { gameType } },
      // Sort first to ensure $first selects the actual best run
      { $sort: { "result.score": -1, "result.timeTaken": 1 } },
      {
        $group: {
          _id: "$participant",
          bestResult: { $first: "$result" },
          playedAt: { $first: "$playedAt" }
        }
      },
      {
        $lookup: {
          from: "participants",
          localField: "_id",
          foreignField: "_id",
          as: "participant"
        }
      },
      { $unwind: "$participant" },
      { $sort: { "bestResult.score": -1, "bestResult.timeTaken": 1 } },
      { $limit: limit }
    ]);

    // Map to unified response format
    const entries = rawEntries.map((e) => ({
      _id: e._id,
      name: e.participant.name,
      branch: e.participant.branch,
      score: e.bestResult?.score ?? 0,
      timeTaken: e.bestResult?.timeTaken ?? 9999,
      date: e.playedAt
    }));

    res.json(entries);
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/leaderboard
 * Phase 4: requires participantId (name+branch pulled from Participant)
 * Falls back to free-typed name if no participantId (for legacy/mock entries).
 */
async function submitScore(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array().map((e) => e.msg).join("; ") });
    }

    const { participantId, wpm, accuracy } = req.body;
    let name = req.body.name;
    let branch = req.body.branch;

    // Prefer linked participant over free-typed name
    if (participantId) {
      const participant = await Participant.findById(participantId).lean();
      if (!participant) {
        return res.status(404).json({ error: "Participant not found. Please register first." });
      }
      name = participant.name;
      branch = participant.branch;
    }

    if (!name) {
      return res.status(400).json({ error: "Either participantId or name is required." });
    }

    const entry = await LeaderboardEntry.create({ participant: participantId || undefined, name, branch, wpm, accuracy });

    res.status(201).json({
      success: true,
      entry: {
        id: entry._id,
        name: entry.name,
        branch: entry.branch,
        wpm: entry.wpm,
        accuracy: entry.accuracy,
        date: entry.date.toISOString().split("T")[0],
      },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getLeaderboard, submitScore };
