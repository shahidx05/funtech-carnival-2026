const router = require("express").Router();
const { body } = require("express-validator");
const { validationResult } = require("express-validator");
const { runCode } = require("../controllers/debug.controller");
const rateLimit = require("express-rate-limit");

// Prevent code-spam during the event: 10 runs per minute per IP
const runLimiter = rateLimit({
  windowMs: 60_000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many code runs — please wait a moment before trying again." },
});

const runValidation = [
  body("sourceCode").notEmpty().withMessage("sourceCode is required"),
  body("language")
    .isIn(["javascript", "python", "cpp", "java"])
    .withMessage("language must be one of: javascript, python, cpp, java"),
];

router.post(
  "/run",
  runLimiter,
  runValidation,
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array().map((e) => e.msg).join("; ") });
    }
    next();
  },
  runCode
);

module.exports = router;
