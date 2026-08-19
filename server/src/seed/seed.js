/**
 * Seed script — clears all collections and inserts from seedData/*.json
 * Run: npm run seed  (from the server/ directory)
 */
require("dotenv").config({ path: require("path").join(__dirname, "../../.env") });

const mongoose = require("mongoose");
const path = require("path");

const Club             = require("../models/Club");
const Event            = require("../models/Event");
const LeaderboardEntry = require("../models/LeaderboardEntry");
const QuizQuestion     = require("../models/QuizQuestion");
const DebugSnippet     = require("../models/DebugSnippet");
const OutputSnippet    = require("../models/OutputSnippet");

const DATA_DIR = path.join(__dirname, "seedData");

function load(file) {
  return require(path.join(DATA_DIR, file));
}

async function seed() {
  const uri = process.env.MONGODB_URI || "mongodb://localhost:27017/funtech";

  console.log("🌱  Connecting to MongoDB…");
  await mongoose.connect(uri);
  console.log(`✅  Connected: ${mongoose.connection.host}\n`);

  const tasks = [
    { model: Club,             file: "club.json",          single: true },
    { model: Event,            file: "events.json",         single: false },
    { model: LeaderboardEntry, file: "leaderboard.json",    single: false },
    { model: QuizQuestion,     file: "quizQuestions.json",  single: false },
    { model: DebugSnippet,     file: "debugSnippets.json",  single: false },
    { model: OutputSnippet,    file: "outputSnippets.json", single: false },
  ];

  for (const { model, file, single } of tasks) {
    const collectionName = model.collection.name;
    await model.deleteMany({});

    const data = load(file);
    let inserted;
    if (single) {
      inserted = await model.create(data);
      console.log(`  ✔ ${collectionName.padEnd(20)} → 1 document`);
    } else {
      inserted = await model.insertMany(data);
      console.log(`  ✔ ${collectionName.padEnd(20)} → ${inserted.length} documents`);
    }
  }

  console.log("\n🎉  Seeding complete!");
  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error("❌  Seed failed:", err.message);
  process.exit(1);
});
