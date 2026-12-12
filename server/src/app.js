// Purpose: builds the Express app (middleware + routes) WITHOUT starting the server.
// Keeping this separate from server.js lets the tests import the app directly.
// Connects to: server.js starts it; tests/ call it with supertest.

const express = require("express");
const cors = require("cors");
const complaintRoutes = require("./routes/complaintRoutes");
const { notFoundHandler, errorHandler } = require("./middleware/errorHandler");

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json({ limit: "10kb" })); // read JSON bodies, reject huge ones

// Simple check that the server is alive.
app.get("/api/health", (req, res) => res.json({ status: "ok" }));

app.use("/api/complaints", complaintRoutes);

// These two must stay at the bottom.
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
