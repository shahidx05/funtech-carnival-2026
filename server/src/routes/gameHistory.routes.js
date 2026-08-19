const router = require("express").Router();
const { body } = require("express-validator");
const { logGameHistory, getParticipantHistory, getGlobalHistory } = require("../controllers/gameHistory.controller");

const GAME_TYPES = [
  "guess-number", "guess-output", "debug-code",
  "typing-speed", "tic-tac-toe", "binary-flash",
  "quiz-teach", "quiz-funny",
];

const historyValidation = [
  body("participantId").notEmpty().withMessage("participantId is required"),
  body("gameType").isIn(GAME_TYPES).withMessage(`gameType must be one of: ${GAME_TYPES.join(", ")}`),
  body("result").notEmpty().withMessage("result object is required"),
];

router.post("/",    historyValidation, logGameHistory);
router.get("/",     getGlobalHistory);
router.get("/:participantId", getParticipantHistory);

module.exports = router;
