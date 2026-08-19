const router = require("express").Router();
const { getOutputSnippets } = require("../controllers/outputSnippets.controller");

router.get("/", getOutputSnippets);

module.exports = router;
