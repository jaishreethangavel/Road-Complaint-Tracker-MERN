// Purpose: describes what a road complaint looks like in MongoDB.
// Connects to: used by controllers/complaintController.js to read and write data.

const mongoose = require("mongoose");

// Allowed values are kept in arrays so the model, validation and the
// React dropdowns can all agree on them.
const CATEGORIES = ["pothole", "streetlight", "drainage", "road-damage", "other"];
const STATUSES = ["open", "in-progress", "resolved"];

const complaintSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      minlength: [5, "Title must be at least 5 characters"],
      maxlength: [100, "Title must be at most 100 characters"],
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      minlength: [10, "Description must be at least 10 characters"],
      maxlength: [1000, "Description must be at most 1000 characters"],
    },
    category: {
      type: String,
      enum: { values: CATEGORIES, message: "Invalid category" },
      default: "other",
    },
    status: {
      type: String,
      enum: { values: STATUSES, message: "Invalid status" },
      default: "open",
    },
    // Where the problem is on the map.
    location: {
      lat: { type: Number, required: [true, "Latitude is required"], min: -90, max: 90 },
      lng: { type: Number, required: [true, "Longitude is required"], min: -180, max: 180 },
    },
    reporterName: {
      type: String,
      trim: true,
      maxlength: [60, "Name must be at most 60 characters"],
      default: "Anonymous",
    },
  },
  // timestamps adds createdAt and updatedAt automatically.
  { timestamps: true }
);

const Complaint = mongoose.model("Complaint", complaintSchema);

module.exports = { Complaint, CATEGORIES, STATUSES };
