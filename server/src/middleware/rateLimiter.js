const rateLimit = require("express-rate-limit");

/**
 * Rate limiter for the POST /api/leaderboard route.
 * 5 submissions per minute per IP — generous enough for real users,
 * tight enough to stop anyone hammering from a stall laptop.
 */
const scoreSubmitLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: "Too many score submissions from this IP. Please wait a minute and try again.",
  },
  handler(req, res, next, options) {
    res.status(429).json(options.message);
  },
});

module.exports = { scoreSubmitLimiter };
