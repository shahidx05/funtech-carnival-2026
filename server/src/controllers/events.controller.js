const Event = require("../models/Event");

/** GET /api/events — sorted by date ascending */
async function getEvents(req, res, next) {
  try {
    const events = await Event.find().sort({ date: 1 }).lean();
    res.json(events);
  } catch (err) {
    next(err);
  }
}

module.exports = { getEvents };
