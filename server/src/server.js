// Purpose: entry point. Loads settings, connects to MongoDB, then starts listening.
// Run with: npm run dev

require("dotenv").config();
const app = require("./app");
const connectToDatabase = require("./config/db");

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectToDatabase();
    app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
  } catch (err) {
    console.error("Could not start server:", err.message);
    process.exit(1);
  }
}

startServer();
