// Purpose: one central place that turns errors into clean JSON responses.
// Connects to: registered LAST in app.js so it catches errors from every route.

// Runs when no route matched the request.
function notFoundHandler(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

// Express recognises an error handler by its 4 parameters.
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  // Mongoose validation failed (for example title too short).
  if (err.name === "ValidationError") {
    const errors = Object.values(err.errors).map((item) => item.message);
    return res.status(400).json({ message: "Validation failed", errors });
  }

  // Bad JSON sent by the client.
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Request body is not valid JSON" });
  }

  // Anything unexpected: log it for us, hide details from the user.
  console.error(err);
  res.status(500).json({ message: "Something went wrong on the server" });
}

module.exports = { notFoundHandler, errorHandler };
