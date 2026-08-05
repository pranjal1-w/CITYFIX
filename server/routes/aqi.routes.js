const express = require("express");
const router = express.Router();

const { getAQI } = require("../controllers/aqi.controller");

router.get("/", getAQI);

module.exports = router;
