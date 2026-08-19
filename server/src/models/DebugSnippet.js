const mongoose = require("mongoose");

const LANGS = ["javascript", "python", "cpp", "java"];

const debugSnippetSchema = new mongoose.Schema(
  {
    language: { type: String, enum: LANGS, required: true },
    title: { type: String },
    buggyCode: { type: String, required: true },
    fixedCode: { type: String },
    bugLine: { type: Number },
    explanation: { type: String },
    /**
     * What the FIXED code should print to stdout (trimmed, exact match).
     * Used by the frontend to determine a win state after running via Judge0.
     */
    expectedOutput: { type: String, required: true },
  },
  { versionKey: false }
);

module.exports = mongoose.model("DebugSnippet", debugSnippetSchema);
