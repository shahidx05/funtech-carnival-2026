const QuizQuestion = require("../models/QuizQuestion");

/**
 * GET /api/quiz-questions?type=teach|funny
 * Returns 5 random questions of the requested type via $sample.
 */
async function getQuizQuestions(req, res, next) {
  try {
    const { type } = req.query;
    const matchStage = {};
    if (type && ["teach", "funny"].includes(type)) {
      matchStage.type = type;
    }

    const questions = await QuizQuestion.aggregate([
      { $match: matchStage },
      { $sample: { size: 5 } },
    ]);

    // Rename correctIndex → answer to match frontend shape
    const shaped = questions.map(({ correctIndex, ...q }) => ({
      ...q,
      answer: correctIndex,
    }));
    res.json(shaped);
  } catch (err) {
    next(err);
  }
}

module.exports = { getQuizQuestions };
