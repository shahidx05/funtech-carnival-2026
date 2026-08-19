require("dotenv").config();
const express = require("express");
const cors = require("cors");

const errorHandler = require("./middleware/errorHandler");

const clubRoutes           = require("./routes/club.routes");
const eventsRoutes         = require("./routes/events.routes");
const leaderboardRoutes    = require("./routes/leaderboard.routes");
const quizRoutes           = require("./routes/quiz.routes");
const debugSnippetRoutes   = require("./routes/debugSnippets.routes");
const outputSnippetRoutes  = require("./routes/outputSnippets.routes");
const participantRoutes    = require("./routes/participants.routes");
const gameHistoryRoutes    = require("./routes/gameHistory.routes");
const debugRunRoutes       = require("./routes/debug.routes");


const app = express();

app.use(cors({
  origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
  methods: ["GET", "POST", "OPTIONS"],
  allowedHeaders: ["Content-Type"],
}));

app.use(express.json({ limit: "10kb" }));

// Health check
app.get("/api/health", (req, res) =>
  res.json({ status: "ok", timestamp: new Date().toISOString() })
);

// Routes
app.use("/api/club",            clubRoutes);
app.use("/api/events",          eventsRoutes);
app.use("/api/leaderboard",     leaderboardRoutes);
app.use("/api/quiz-questions",  quizRoutes);
app.use("/api/debug-snippets",  debugSnippetRoutes);
app.use("/api/output-snippets", outputSnippetRoutes);
app.use("/api/participants",    participantRoutes);
app.use("/api/game-history",    gameHistoryRoutes);
app.use("/api/debug",           debugRunRoutes);


// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.path} not found` });
});

app.use(errorHandler);

module.exports = app;
