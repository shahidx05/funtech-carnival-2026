require("dotenv").config();
const mongoose = require("mongoose");

/**
 * Connect to MongoDB.
 * Exits the process on failure — fail fast so the broken config is obvious.
 */
async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("❌  MONGODB_URI is not set in environment variables.");
    process.exit(1);
  }

  try {
    await mongoose.connect(uri);
    console.log(`✅  MongoDB connected: ${mongoose.connection.host}`);
  } catch (err) {
    console.error("❌  MongoDB connection failed:", err.message);
    process.exit(1);
  }
}

module.exports = connectDB;
