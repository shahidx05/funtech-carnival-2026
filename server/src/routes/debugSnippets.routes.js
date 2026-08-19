const router = require("express").Router();
const { getDebugSnippets } = require("../controllers/debugSnippets.controller");

router.get("/", getDebugSnippets);

module.exports = router;
