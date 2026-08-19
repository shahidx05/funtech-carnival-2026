const mongoose = require("mongoose");

const GAME_TYPES = [
  "guess-number", "guess-output", "debug-code",
  "typing-speed", "tic-tac-toe", "binary-flash",
  "quiz-teach", "quiz-funny",
];

const gameHistorySchema = new mongoose.Schema(
  {
    participant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Participant",
      required: true,
    },
    gameType: { type: String, enum: GAME_TYPES, required: true },
    /**
     * result shape varies per game:
     *   guess-number   : { won: bool, attempts: number, difficulty: string }
     *   guess-output   : { score: number, total: number, language: string }
     *   debug-code     : { snippetsRevealed: number, language: string }
     *   typing-speed   : { wpm: number, accuracy: number }
     *   tic-tac-toe    : { won: bool, draw: bool }
     *   binary-flash   : { correct: number, total: number }
     *   quiz-teach     : { score: number, total: number }
     *   quiz-funny     : { score: number, total: number }
     */
    result:    { type: mongoose.Schema.Types.Mixed, required: true },
    playedAt:  { type: Date, default: Date.now },
  },
  { versionKey: false }
);

// Index for fast per-participant history lookups
gameHistorySchema.index({ participant: 1, playedAt: -1 });

module.exports = mongoose.model("GameHistory", gameHistorySchema);
