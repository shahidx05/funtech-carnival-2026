const mongoose = require("mongoose");

const LANGS = ["javascript", "python", "cpp", "java"];

const outputSnippetSchema = new mongoose.Schema(
  {
    language: { type: String, enum: LANGS, required: true },
    code: { type: String, required: true },
    options: [{ type: String }],
    // SECURITY NOTE: correctIndex is returned directly (same as QuizQuestion).
    // Easy hardening point: strip from response and validate answers server-side.
    correctIndex: { type: Number, min: 0 },
    explanation: { type: String },
  },
  { versionKey: false }
);

module.exports = mongoose.model("OutputSnippet", outputSnippetSchema);
