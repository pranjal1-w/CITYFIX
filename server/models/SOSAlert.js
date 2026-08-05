const mongoose = require("mongoose");

const TYPES = ["police", "ambulance", "fire"];

const sosAlertSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    type: {
      type: String,
      enum: TYPES,
      required: true,
    },
    location: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
      },
      coordinates: {
        // [longitude, latitude] — optional: an alert can still be logged if GPS failed
        type: [Number],
        default: undefined,
      },
    },
  },
  { timestamps: true }
);

sosAlertSchema.methods.toSafeObject = function () {
  return {
    id: this._id,
    type: this.type,
    location: this.location,
    createdAt: this.createdAt,
  };
};

sosAlertSchema.statics.TYPES = TYPES;

module.exports = mongoose.model("SOSAlert", sosAlertSchema);
