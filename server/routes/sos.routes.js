const express = require("express");
const router = express.Router();

const { createAlert, getMyAlerts } = require("../controllers/sos.controller");
const { protect } = require("../middleware/auth.middleware");

router.post("/", protect, createAlert);
router.get("/mine", protect, getMyAlerts);

module.exports = router;
