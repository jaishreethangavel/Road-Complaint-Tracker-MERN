// Purpose: maps URLs to controller functions and adds middleware in front of them.
// Connects to: mounted at /api/complaints in app.js.

const express = require("express");
const controller = require("../controllers/complaintController");
const { validateNewComplaint, validateStatusUpdate } = require("../middleware/validateComplaint");
const requireAdminKey = require("../middleware/adminAuth");

const router = express.Router();

// Anyone can report and view complaints.
router.get("/", controller.listComplaints);
router.post("/", validateNewComplaint, controller.createComplaint);

// Only an admin can change status or delete.
router.patch("/:id/status", requireAdminKey, validateStatusUpdate, controller.updateComplaintStatus);
router.delete("/:id", requireAdminKey, controller.deleteComplaint);

module.exports = router;
