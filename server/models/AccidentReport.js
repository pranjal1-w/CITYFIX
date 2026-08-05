const mongoose = require("mongoose");

const SEVERITIES = ["minor", "moderate", "severe"];

const accidentReportSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    description: {
      type: String,
      required: [true, "A short description is required"],
      trim: true,
      maxlength: 300,
    },
    severity: {
      type: String,
      enum: SEVERITIES,
      default: "minor",
    },
    location: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: [true, "Location is required"],
        validate: {
          validator: (coords) => coords.length === 2,
          message: "Coordinates must be [longitude, latitude]",
        },
      },
    },
  },
  { timestamps: true }
);

accidentReportSchema.index({ location: "2dsphere" });
// Reports older than 24h stop showing up in the default feed — see getAccidentReports —
// but stay in the database rather than being deleted.

accidentReportSchema.methods.toSafeObject = function () {
  return {
    id: this._id,
    description: this.description,
    severity: this.severity,
    location: this.location,
    createdAt: this.createdAt,
  };
};

accidentReportSchema.statics.SEVERITIES = SEVERITIES;

module.exports = mongoose.model("AccidentReport", accidentReportSchema);
