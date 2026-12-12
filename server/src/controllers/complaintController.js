// Purpose: the logic for each API action (create, list, update status, delete).
// Connects to: called by routes/complaintRoutes.js, talks to models/Complaint.js.
// Each function is wrapped in try/catch and passes errors to errorHandler via next(err).

const mongoose = require("mongoose");
const { Complaint } = require("../models/Complaint");

// Escape special regex characters so user input like ( or [ cannot crash the server.
function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Fields a user is allowed to set. Anything else in the body is ignored,
// so nobody can sneak in a "status" when creating a complaint.
function pickNewComplaintFields(body) {
  return {
    title: body.title,
    description: body.description,
    category: body.category,
    location: { lat: body.location.lat, lng: body.location.lng },
    // An empty name becomes undefined so the model's default ("Anonymous") is used.
    // (Mongoose only applies a default when the value is undefined, not for "".)
    reporterName: typeof body.reporterName === "string" ? body.reporterName.trim() || undefined : undefined,
  };
}

// POST /api/complaints
async function createComplaint(req, res, next) {
  try {
    const complaint = await Complaint.create(pickNewComplaintFields(req.body));
    res.status(201).json(complaint);
  } catch (err) {
    next(err);
  }
}

// GET /api/complaints?status=open&category=pothole&search=foo
async function listComplaints(req, res, next) {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.category) filter.category = req.query.category;
    let search = req.query.search;

    // Ignore search unless it is a single string (repeated ?search= makes it an array).
    if (typeof search === "string") {
      search = search.trim();
    } else {
      search = "";
    }

    // Search across title and description, case-insensitive, safe for special chars.
    if (search) {
      const re = new RegExp(`(${escapeRegExp(search)})`, "i");
      filter.$or = [
        { title: { $regex: re } },
        { description: { $regex: re } },
      ];
    }

    // Newest complaints first.
    const complaints = await Complaint.find(filter).sort({ createdAt: -1 });
    res.json(complaints);
  } catch (err) {
    next(err);
  }
}

// PATCH /api/complaints/:id/status   (admin only)
async function updateComplaintStatus(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid complaint id" });
    }

    const updated = await Complaint.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true, runValidators: true } // return the updated document
    );

    if (!updated) {
      return res.status(404).json({ message: "Complaint not found" });
    }
    res.json(updated);
  } catch (err) {
    next(err);
  }
}

// DELETE /api/complaints/:id   (admin only)
async function deleteComplaint(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid complaint id" });
    }

    const deleted = await Complaint.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Complaint not found" });
    }
    res.json({ message: "Complaint deleted" });
  } catch (err) {
    next(err);
  }
}

module.exports = { createComplaint, listComplaints, updateComplaintStatus, deleteComplaint };
