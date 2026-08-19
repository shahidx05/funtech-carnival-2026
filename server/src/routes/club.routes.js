const router = require("express").Router();
const { getClub } = require("../controllers/club.controller");

router.get("/", getClub);

module.exports = router;
