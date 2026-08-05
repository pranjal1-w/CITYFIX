const express = require("express");
const router = express.Router();

const { getStats, getAllComplaints, getAllUsers, updateUserRole } = require("../controllers/admin.controller");
const { protect, requireRole } = require("../middleware/auth.middleware");

router.use(protect, requireRole("admin"));

router.get("/stats", getStats);
router.get("/complaints", getAllComplaints);
router.get("/users", getAllUsers);
router.patch("/users/:id/role", updateUserRole);

module.exports = router;
