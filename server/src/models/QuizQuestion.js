const mongoose = require("mongoose");

const quizQuestionSchema = new mongoose.Schema(
  {
    question: { type: String, required: true },
    options: {
      type: [String],
      validate: {
        validator: (v) => v.length === 4,
        message: "options must contain exactly 4 items",
      },
    },
    // SECURITY NOTE: correctIndex is returned directly in the response.
    // For a tamper-proof leaderboard, move answer validation server-side
    // and strip correctIndex from the GET /quiz-questions response.
    correctIndex: { type: Number, min: 0, max: 3 },
    explanation: { type: String },
    type: { type: String, enum: ["teach", "funny"], required: true },
  },
  { versionKey: false }
);

module.exports = mongoose.model("QuizQuestion", quizQuestionSchema);
