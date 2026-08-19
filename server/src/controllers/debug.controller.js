const axios = require("axios");

/**
 * Language IDs for Judge0 CE public instance (ce.judge0.com).
 *
 * We always send source_code as base64 (base64_encoded=true) — Judge0 CE
 * rejects C++/Java snippets that contain angle brackets, bit-shift operators
 * etc. when sent as plain text, returning 400 with:
 *   "some attributes cannot be converted to UTF-8, use base64_encoded=true"
 * Base64 is the safest default for all languages.
 */
const LANGUAGE_IDS = {
  cpp:        54, // C++ (GCC 9.2.0)
  java:       62, // Java (OpenJDK 13.0.1)
  python:     71, // Python (3.8.1)
  javascript: 63, // JavaScript (Node.js 12.14.0)
};

const JUDGE0_URL = "https://ce.judge0.com/submissions?base64_encoded=true&wait=true";

/** Decode a nullable base64 string returned by Judge0 */
function b64decode(str) {
  if (!str) return null;
  try { return Buffer.from(str, "base64").toString("utf-8"); }
  catch { return str; } // if already plain text, return as-is
}

/**
 * POST /api/debug/run
 * body: { sourceCode: string, language: "javascript" | "python" | "cpp" | "java" }
 */
exports.runCode = async (req, res) => {
  const { sourceCode, language } = req.body;

  if (!sourceCode || !sourceCode.trim()) {
    return res.status(400).json({ error: "sourceCode is required" });
  }

  const languageId = LANGUAGE_IDS[language];
  if (!languageId) {
    return res.status(400).json({
      error: `Unsupported language "${language}". Supported: ${Object.keys(LANGUAGE_IDS).join(", ")}`,
    });
  }

  if (sourceCode.length > 8000) {
    return res.status(400).json({ error: "Source code too long (max 8000 chars)" });
  }

  // Always base64-encode to avoid Judge0 UTF-8 rejection on code that contains
  // angle brackets, shift operators, or other characters that trigger the guard
  const encodedSource = Buffer.from(sourceCode, "utf-8").toString("base64");

  try {
    const { data } = await axios.post(
      JUDGE0_URL,
      {
        source_code: encodedSource,
        language_id: languageId,
        cpu_time_limit: 5,
        wall_time_limit: 8,
      },
      {
        timeout: 12000,
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
      }
    );

    // Judge0 returns stdout/stderr/compile_output as base64 when we send base64_encoded=true
    return res.json({
      stdout:        b64decode(data.stdout),
      stderr:        b64decode(data.stderr),
      compileOutput: b64decode(data.compile_output),
      status:        data.status?.description ?? null,
    });
  } catch (err) {
    // Timeout / network unreachable
    if (err.code === "ECONNABORTED" || err.code === "ETIMEDOUT" || err.code === "ECONNREFUSED") {
      return res.status(504).json({
        error: "Code execution timed out — Judge0 may be slow. Please try again.",
      });
    }

    // Judge0 returned a non-2xx HTTP status
    if (err.response) {
      const status = err.response.status;
      const judgeBody = err.response.data;

      if (status === 429) {
        return res.status(503).json({ error: "Judge0 rate limit reached — please wait a moment and try again." });
      }
      if (status === 503 || status === 502) {
        return res.status(503).json({ error: "Judge0 is temporarily unavailable — please try again shortly." });
      }

      // Extract Judge0's human-readable message
      const detail =
        (typeof judgeBody === "string" ? judgeBody : judgeBody?.message || judgeBody?.error) ||
        `Judge0 responded with status ${status}`;

      return res.status(502).json({ error: `Execution service error: ${detail}` });
    }

    console.error("💥 debug/run unexpected error:", err.message);
    return res.status(500).json({ error: "Unexpected error running code. Please try again." });
  }
};
