const express = require("express");
const router = express.Router();

const { detectComplaint } = require("../controllers/ai.controller");
const { protect } = require("../middleware/auth.middleware");
const aiUpload = require("../middleware/aiUpload.middleware");

router.post("/detect", protect, aiUpload.single("image"), detectComplaint);

module.exports = router;
