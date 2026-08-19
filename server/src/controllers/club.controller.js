const Club = require("../models/Club");

/** GET /api/club — returns the single club document */
async function getClub(req, res, next) {
  try {
    const club = await Club.findOne().lean();
    if (!club) return res.status(404).json({ error: "Club data not found" });
    res.json(club);
  } catch (err) {
    next(err);
  }
}

module.exports = { getClub };
