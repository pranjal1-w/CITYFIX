const fs = require("fs");
const mongoose = require("mongoose");
const Complaint = require("../models/Complaint");
const User = require("../models/User");
const { hasValidImageSignature } = require("../utils/imageValidation");
const { parseCoordinates } = require("../utils/location");
const { parseNearbyRadius } = require("../utils/nearbyRadius");

const { CATEGORIES, STATUSES } = Complaint;

// Removes an already-uploaded file when the rest of the request turns out invalid,
// so a bad submission doesn't leave orphaned photos on disk.
const deleteUploadedFile = (file) => {
  if (file?.path) fs.unlink(file.path, () => {});
};

// POST /api/complaints  (protected, multipart/form-data with an "image" file)
const createComplaint = async (req, res) => {
  try {
    const { title, description, category, lat, lng, address, aiCategory, aiConfidence, aiSeverity, aiDepartment, aiSummary } =
      req.body;

    if (!req.file) {
      return res.status(400).json({ message: "A photo is required" });
    }
    const imageHeader = Buffer.alloc(12);
    const fileHandle = await fs.promises.open(req.file.path, "r");
    let bytesRead;
    try {
      ({ bytesRead } = await fileHandle.read(imageHeader, 0, imageHeader.length, 0));
    } finally {
      await fileHandle.close();
    }
    if (!hasValidImageSignature(imageHeader.subarray(0, bytesRead), req.file.mimetype)) {
      deleteUploadedFile(req.file);
      return res.status(400).json({ message: "The uploaded file is not a valid image" });
    }

    const normalizedTitle = typeof title === "string" ? title.trim() : "";
    const normalizedDescription = typeof description === "string" ? description.trim() : "";
    if (!normalizedTitle || !normalizedDescription || !category) {
      deleteUploadedFile(req.file);
      return res.status(400).json({ message: "Title, description and category are required" });
    }
    if (normalizedTitle.length > 120 || normalizedDescription.length > 1000) {
      deleteUploadedFile(req.file);
      return res.status(400).json({ message: "Title must be at most 120 characters and description at most 1000" });
    }
    if (!CATEGORIES.includes(category)) {
      deleteUploadedFile(req.file);
      return res.status(400).json({ message: `Category must be one of: ${CATEGORIES.join(", ")}` });
    }

    const coordinates = parseCoordinates(lat, lng);
    if (!coordinates) {
      deleteUploadedFile(req.file);
      return res.status(400).json({ message: "A valid location (lat/lng) is required" });
    }

    const complaint = await Complaint.create({
      user: req.user._id,
      title: normalizedTitle,
      description: normalizedDescription,
      category,
      image: `/uploads/complaints/${req.file.filename}`,
      location: {
        type: "Point",
        coordinates: [coordinates.longitude, coordinates.latitude], // GeoJSON order: [lng, lat]
        address: address || "",
      },
      statusHistory: [{ status: "submitted", changedAt: new Date() }],
      aiDetection: aiCategory
        ? {
            category: aiCategory,
            confidence: aiConfidence ? Number(aiConfidence) : null,
            severity: aiSeverity || null,
            department: aiDepartment || "",
            summary: aiSummary || "",
          }
        : undefined,
    });

    res.status(201).json({ complaint: complaint.toSafeObject() });
  } catch (error) {
    deleteUploadedFile(req.file);
    res.status(500).json({ message: "Could not create complaint", error: error.message });
  }
};

// GET /api/complaints?category=&status=  (public — powers the map in Module 4)
const getComplaints = async (req, res) => {
  try {
    const filter = {};
    if (req.query.category) filter.category = req.query.category;
    if (req.query.status) filter.status = req.query.status;

    const complaints = await Complaint.find(filter)
      .sort({ createdAt: -1 })
      .limit(200)
      .populate("user", "name");

    res.status(200).json({ complaints: complaints.map((c) => c.toSafeObject()) });
  } catch (error) {
    res.status(500).json({ message: "Could not fetch complaints", error: error.message });
  }
};

// GET /api/complaints/nearby?lat=&lng=&radius=  (public, radius in meters — default 5km)
// Uses the 2dsphere index on `location` for a true geospatial query, sorted nearest-first.
const getNearbyComplaints = async (req, res) => {
  try {
    const coordinates = parseCoordinates(req.query.lat, req.query.lng);
    const radius = parseNearbyRadius(req.query.radius);

    if (!coordinates) {
      return res.status(400).json({ message: "lat and lng query params are required" });
    }
    if (radius === null) {
      return res.status(400).json({ message: "radius must be between 1 and 50000 meters" });
    }

    const complaints = await Complaint.find({
      location: {
        $near: {
          $geometry: { type: "Point", coordinates: [coordinates.longitude, coordinates.latitude] },
          $maxDistance: radius,
        },
      },
    }).limit(100);

    res.status(200).json({ complaints: complaints.map((c) => c.toSafeObject()) });
  } catch (error) {
    res.status(500).json({ message: "Could not fetch nearby complaints", error: error.message });
  }
};

// GET /api/complaints/mine  (protected)
const getMyComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({ complaints: complaints.map((c) => c.toSafeObject()) });
  } catch (error) {
    res.status(500).json({ message: "Could not fetch your complaints", error: error.message });
  }
};

// GET /api/complaints/:id
const getComplaintById = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid complaint ID" });
  }

  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ message: "Complaint not found" });
    res.status(200).json({ complaint: complaint.toSafeObject() });
  } catch (error) {
    res.status(500).json({ message: "Could not fetch complaint", error: error.message });
  }
};

// PATCH /api/complaints/:id/status  (protected, admin only — used by Module 12)
const updateComplaintStatus = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid complaint ID" });
  }

  try {
    const { status } = req.body;
    if (!STATUSES.includes(status)) {
      return res.status(400).json({ message: `Status must be one of: ${STATUSES.join(", ")}` });
    }

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ message: "Complaint not found" });

    if (complaint.status !== status) {
      complaint.status = status;
      complaint.statusHistory.push({ status, changedAt: new Date() });

      // Module 11 — reward the citizen the first (and only) time a complaint is verified
      if (status === "verified" && !complaint.pointsAwarded) {
        complaint.pointsAwarded = true;
        await User.findByIdAndUpdate(complaint.user, { $inc: { points: 100 } });
      }

      await complaint.save();
    }

    res.status(200).json({ complaint: complaint.toSafeObject() });
  } catch (error) {
    res.status(500).json({ message: "Could not update status", error: error.message });
  }
};

module.exports = {
  createComplaint,
  getComplaints,
  getNearbyComplaints,
  getMyComplaints,
  getComplaintById,
  updateComplaintStatus,
};
