const router = require("express").Router();
const { body } = require("express-validator");
const { getLeaderboard, submitScore } = require("../controllers/leaderboard.controller");
const { scoreSubmitLimiter } = require("../middleware/rateLimiter");

const submitValidation = [
  // participantId OR name — controller validates at least one is present
  body("participantId").optional().isString(),
  body("name")
    .optional()
    .trim()
    .isLength({ max: 60 }).withMessage("Name must be 60 characters or fewer")
    .customSanitizer((v) => v.replace(/<[^>]*>/g, "").replace(/[<>'"]/g, "")),
  body("wpm")
    .isInt({ min: 0, max: 300 })
    .withMessage("wpm must be an integer between 0 and 300"),
  body("accuracy")
    .isFloat({ min: 0, max: 100 })
    .withMessage("accuracy must be a number between 0 and 100"),
];


router.get("/", getLeaderboard);
router.post("/", scoreSubmitLimiter, submitValidation, submitScore);

module.exports = router;
