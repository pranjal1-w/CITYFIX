const SOSAlert = require("../models/SOSAlert");
const { parseCoordinates } = require("../utils/location");

const { TYPES } = SOSAlert;

// POST /api/sos  (protected)
// NOTE: this only logs the alert for the citizen's own records — it does not contact
// police/ambulance/fire services. The client is expected to also place a real call.
const createAlert = async (req, res) => {
  try {
    const { type, lat, lng } = req.body;

    if (!TYPES.includes(type)) {
      return res.status(400).json({ message: `Type must be one of: ${TYPES.join(", ")}` });
    }

    const hasLocation = lat !== undefined || lng !== undefined;
    const coordinates = hasLocation ? parseCoordinates(lat, lng) : null;
    if (hasLocation && !coordinates) {
      return res.status(400).json({ message: "A valid location (lat/lng) is required" });
    }

    const alert = await SOSAlert.create({
      user: req.user._id,
      type,
      location: hasLocation
        ? { type: "Point", coordinates: [coordinates.longitude, coordinates.latitude] }
        : undefined,
    });

    res.status(201).json({ alert: alert.toSafeObject() });
  } catch (error) {
    res.status(500).json({ message: "Could not log alert", error: error.message });
  }
};

// GET /api/sos/mine  (protected)
const getMyAlerts = async (req, res) => {
  try {
    const alerts = await SOSAlert.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(20);
    res.status(200).json({ alerts: alerts.map((a) => a.toSafeObject()) });
  } catch (error) {
    res.status(500).json({ message: "Could not fetch alerts", error: error.message });
  }
};

module.exports = { createAlert, getMyAlerts };
