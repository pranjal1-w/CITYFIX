const AccidentReport = require("../models/AccidentReport");
const { parseCoordinates } = require("../utils/location");
const { parseAccidentWindowHours } = require("../utils/accidentWindow");

const { SEVERITIES } = AccidentReport;

// POST /api/traffic/accidents  (protected)
const createAccidentReport = async (req, res) => {
  try {
    const { description, severity, lat, lng } = req.body;

    const normalizedDescription = typeof description === "string" ? description.trim() : "";
    if (!normalizedDescription || normalizedDescription.length > 300) {
      return res.status(400).json({ message: "Description must be between 1 and 300 characters" });
    }
    if (severity && !SEVERITIES.includes(severity)) {
      return res.status(400).json({ message: `Severity must be one of: ${SEVERITIES.join(", ")}` });
    }

    const coordinates = parseCoordinates(lat, lng);
    if (!coordinates) {
      return res.status(400).json({ message: "A valid location (lat/lng) is required" });
    }

    const report = await AccidentReport.create({
      user: req.user._id,
      description: normalizedDescription,
      severity: severity || "minor",
      location: { type: "Point", coordinates: [coordinates.longitude, coordinates.latitude] },
    });

    res.status(201).json({ report: report.toSafeObject() });
  } catch (error) {
    res.status(500).json({ message: "Could not log accident report", error: error.message });
  }
};

// GET /api/traffic/accidents?hours=  (public — only recent reports, accidents go stale fast)
const getAccidentReports = async (req, res) => {
  try {
    const hours = parseAccidentWindowHours(req.query.hours);
    if (hours === null) {
      return res.status(400).json({ message: "hours must be greater than 0 and no more than 168" });
    }

    const since = new Date(Date.now() - hours * 60 * 60 * 1000);

    const reports = await AccidentReport.find({ createdAt: { $gte: since } })
      .sort({ createdAt: -1 })
      .limit(100);

    res.status(200).json({ reports: reports.map((r) => r.toSafeObject()) });
  } catch (error) {
    res.status(500).json({ message: "Could not fetch accident reports", error: error.message });
  }
};

module.exports = { createAccidentReport, getAccidentReports };
