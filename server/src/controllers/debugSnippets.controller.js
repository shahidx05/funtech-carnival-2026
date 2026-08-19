const DebugSnippet = require("../models/DebugSnippet");

const LANG_MAP = {
  JavaScript: "javascript",
  Python: "python",
  "C++": "cpp",
  Java: "java",
};
const INV_MAP = Object.fromEntries(Object.entries(LANG_MAP).map(([k, v]) => [v, k]));

/**
 * GET /api/debug-snippets?language=JavaScript|Python|C++|Java
 * Returns 3 random snippets for the requested language.
 */
async function getDebugSnippets(req, res, next) {
  try {
    const { language } = req.query;
    const matchStage = {};
    if (language) {
      const normalized = LANG_MAP[language] || language.toLowerCase();
      matchStage.language = normalized;
    }

    const snippets = await DebugSnippet.aggregate([
      { $match: matchStage },
      { $sample: { size: 3 } },
    ]);

    const shaped = snippets.map((s) => ({ ...s, language: INV_MAP[s.language] || s.language }));
    res.json(shaped);
  } catch (err) {
    next(err);
  }
}

module.exports = { getDebugSnippets };
