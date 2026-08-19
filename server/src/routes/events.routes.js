const router = require("express").Router();
const { getEvents } = require("../controllers/events.controller");

router.get("/", getEvents);

module.exports = router;
