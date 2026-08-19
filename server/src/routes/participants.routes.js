const router = require("express").Router();
const { body } = require("express-validator");
const { registerParticipant } = require("../controllers/participants.controller");

const registerValidation = [
  body("name").trim().notEmpty().withMessage("Name is required").isLength({ max: 60 }).withMessage("Name max 60 chars"),

  body("branch").trim().notEmpty().withMessage("Branch is required"),
  body("year").isIn(["1st", "2nd", "3rd", "4th"]).withMessage("Year must be 1st, 2nd, 3rd, or 4th"),
];

router.post("/", registerValidation, registerParticipant);

module.exports = router;
