const router = require("express").Router();
const { getQuizQuestions } = require("../controllers/quiz.controller");

router.get("/", getQuizQuestions);

module.exports = router;
