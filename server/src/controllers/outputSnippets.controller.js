const OutputSnippet = require("../models/OutputSnippet");

const LANG_MAP = {
  JavaScript: "javascript",
  Python: "python",
  "C++": "cpp",
  Java: "java",
};
const INV_MAP = Object.fromEntries(Object.entries(LANG_MAP).map(([k, v]) => [v, k]));

/**
 * GET /api/output-snippets?language=JavaScript|Python|C++|Java
 * Returns 5 random snippets for the requested language.
 */
async function getOutputSnippets(req, res, next) {
  try {
    const { language } = req.query;
    const matchStage = {};
    if (language) {
      const normalized = LANG_MAP[language] || language.toLowerCase();
      matchStage.language = normalized;
    }

    const snippets = await OutputSnippet.aggregate([
      { $match: matchStage },
      { $sample: { size: 5 } },
    ]);

    // Rename correctIndex → answer to match frontend shape
    const shaped = snippets.map(({ correctIndex, language: lang, ...s }) => ({
      ...s,
      language: INV_MAP[lang] || lang,
      answer: correctIndex,
    }));

    res.json(shaped);
  } catch (err) {
    next(err);
  }
}

module.exports = { getOutputSnippets };
