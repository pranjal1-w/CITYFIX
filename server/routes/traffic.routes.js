const express = require("express");
const router = express.Router();

const { createAccidentReport, getAccidentReports } = require("../controllers/traffic.controller");
const { protect } = require("../middleware/auth.middleware");

router.get("/accidents", getAccidentReports);
router.post("/accidents", protect, createAccidentReport);

module.exports = router;
