/**
 * Central error handler.
 * Catches everything passed to next(err) and returns a clean { error } shape.
 * Never leaks Mongoose internals or stack traces to the client.
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  const isDev = process.env.NODE_ENV === "development";

  // Mongoose validation error
  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ error: messages.join("; ") });
  }

  // Mongoose cast error (e.g. invalid ObjectId)
  if (err.name === "CastError") {
    return res.status(400).json({ error: "Invalid ID format" });
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    return res.status(409).json({ error: "Duplicate entry" });
  }

  // express-validator errors forwarded manually
  if (err.status === 400 && err.errors) {
    return res.status(400).json({ error: err.errors });
  }

  // Default 500
  if (isDev) {
    console.error("💥 Unhandled error:", err);
  }

  res
    .status(err.status || 500)
    .json({ error: isDev ? err.message : "Internal server error" });
}

module.exports = errorHandler;
