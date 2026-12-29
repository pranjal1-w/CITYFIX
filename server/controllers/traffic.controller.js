const AccidentReport = require("../models/AccidentReport");
const { parseCoordinates } = require("../utils/location");

const { SEVERITIES } = AccidentReport;
const DEFAULT_WINDOW_HOURS = 24;

// POST /api/traffic/accidents  (protected)
const createAccidentReport = async (req, res) => {
  try {
    const { description, severity, lat, lng } = req.body;

    if (!description) {
      return res.status(400).json({ message: "A description is required" });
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
      description,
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
    const hours = parseFloat(req.query.hours) || DEFAULT_WINDOW_HOURS;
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
