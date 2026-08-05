const express = require("express");
const router = express.Router();

// GET /api/health — used by the client and by deployment platforms to verify the API is alive
router.get("/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    service: "cityfix-api",
    timestamp: new Date().toISOString(),
  });
});

router.use("/auth", require("./auth.routes")); // Module 2 — Authentication
router.use("/complaints", require("./complaint.routes")); // Module 3 — Complaint Reporting
router.use("/ai", require("./ai.routes")); // Module 6 — AI Complaint Detection
router.use("/sos", require("./sos.routes")); // Module 8 — Emergency SOS
router.use("/traffic", require("./traffic.routes")); // Module 9 — Traffic Dashboard
router.use("/aqi", require("./aqi.routes")); // Module 10 — AQI Dashboard
router.use("/leaderboard", require("./leaderboard.routes")); // Module 11 — Citizen Rewards
router.use("/admin", require("./admin.routes")); // Module 12 — Admin Dashboard

// ---------------------------------------------------------------
// Future module routes will be mounted here, e.g.:
// router.use("/tracking", require("./tracking.routes")); // Module 5
// ---------------------------------------------------------------

module.exports = router;
