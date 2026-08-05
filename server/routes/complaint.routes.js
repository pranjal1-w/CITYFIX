const express = require("express");
const router = express.Router();

const {
  createComplaint,
  getComplaints,
  getNearbyComplaints,
  getMyComplaints,
  getComplaintById,
  updateComplaintStatus,
} = require("../controllers/complaint.controller");
const { protect, requireRole } = require("../middleware/auth.middleware");
const upload = require("../middleware/upload.middleware");

router.get("/", getComplaints);
router.get("/nearby", getNearbyComplaints);
router.get("/mine", protect, getMyComplaints);
router.post("/", protect, upload.single("image"), createComplaint);
router.get("/:id", getComplaintById);
router.patch("/:id/status", protect, requireRole("admin"), updateComplaintStatus);

module.exports = router;
