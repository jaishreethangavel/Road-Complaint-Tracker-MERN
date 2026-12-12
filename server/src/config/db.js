// Purpose: connect the app to MongoDB using Mongoose.
// Connects to: called once from server.js when the server starts.

const mongoose = require("mongoose");

async function connectToDatabase() {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    // Fail early with a clear message instead of a confusing error later.
    throw new Error("MONGO_URI is missing. Copy .env.example to .env and set it.");
  }

  await mongoose.connect(mongoUri);
  console.log("Connected to MongoDB");
}

module.exports = connectToDatabase;
