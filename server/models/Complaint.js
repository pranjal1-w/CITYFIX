const mongoose = require("mongoose");

const CATEGORIES = ["pothole", "garbage", "water_leakage", "street_light", "stray_animal"];
const STATUSES = ["submitted", "verified", "in_progress", "resolved"];

const complaintSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      maxlength: 120,
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      maxlength: 1000,
    },
    category: {
      type: String,
      enum: CATEGORIES,
      required: [true, "Category is required"],
    },
    image: {
      // relative path served statically by the server, e.g. /uploads/complaints/169..-photo.jpg
      type: String,
      required: [true, "A photo is required"],
    },
    location: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
      },
      coordinates: {
        // [longitude, latitude] — GeoJSON order, required for the 2dsphere index below
        type: [Number],
        required: [true, "Location is required"],
        validate: {
          validator: (coords) => coords.length === 2,
          message: "Coordinates must be [longitude, latitude]",
        },
      },
      address: {
        type: String,
        default: "",
      },
    },
    status: {
      type: String,
      enum: STATUSES,
      default: "submitted",
    },
    statusHistory: [
      {
        status: { type: String, enum: STATUSES, required: true },
        changedAt: { type: Date, default: Date.now },
      },
    ],
    // Populated when the report was filed with AI assistance (Module 6). Left undefined otherwise.
    aiDetection: {
      category: { type: String, default: null },
      confidence: { type: Number, default: null },
      severity: { type: String, default: null },
      department: { type: String, default: "" },
      summary: { type: String, default: "" },
    },
    // Module 11 — set true the first (and only) time this complaint's status becomes "verified"
    pointsAwarded: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Powers "nearby complaints" and the heatmap in Module 4
complaintSchema.index({ location: "2dsphere" });

complaintSchema.methods.toSafeObject = function () {
  return {
    id: this._id,
    title: this.title,
    description: this.description,
    category: this.category,
    image: this.image,
    location: this.location,
    status: this.status,
    statusHistory: this.statusHistory,
    aiDetection: this.aiDetection,
    user: this.user,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

complaintSchema.statics.CATEGORIES = CATEGORIES;
complaintSchema.statics.STATUSES = STATUSES;

module.exports = mongoose.model("Complaint", complaintSchema);
