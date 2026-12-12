// Purpose: check the request body BEFORE it reaches the database,
// so the user gets clear 400 messages for bad input.
// Connects to: used in routes/complaintRoutes.js.
// Note: the Mongoose model validates again, so bad data cannot slip through.

const { CATEGORIES, STATUSES } = require("../models/Complaint");

function isNumberInRange(value, min, max) {
  return typeof value === "number" && Number.isFinite(value) && value >= min && value <= max;
}

// Returns a list of error messages (empty list = body is valid).
function findComplaintErrors(body) {
  const errors = [];

  if (typeof body.title !== "string" || body.title.trim().length < 5) {
    errors.push("Title must be at least 5 characters");
  }
  if (typeof body.description !== "string" || body.description.trim().length < 10) {
    errors.push("Description must be at least 10 characters");
  }
  if (body.category !== undefined && !CATEGORIES.includes(body.category)) {
    errors.push(`Category must be one of: ${CATEGORIES.join(", ")}`);
  }
  if (!body.location || !isNumberInRange(body.location.lat, -90, 90)) {
    errors.push("A valid latitude (-90 to 90) is required");
  }
  if (!body.location || !isNumberInRange(body.location.lng, -180, 180)) {
    errors.push("A valid longitude (-180 to 180) is required");
  }

  return errors;
}

function validateNewComplaint(req, res, next) {
  const errors = findComplaintErrors(req.body);
  if (errors.length > 0) {
    return res.status(400).json({ message: "Validation failed", errors });
  }
  next();
}

function validateStatusUpdate(req, res, next) {
  if (!STATUSES.includes(req.body.status)) {
    return res.status(400).json({
      message: "Validation failed",
      errors: [`Status must be one of: ${STATUSES.join(", ")}`],
    });
  }
  next();
}

module.exports = { validateNewComplaint, validateStatusUpdate };
