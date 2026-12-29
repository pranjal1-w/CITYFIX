const Complaint = require("../models/Complaint");
const mongoose = require("mongoose");
const User = require("../models/User");
const DEPARTMENTS = require("../utils/departments");

const { CATEGORIES, STATUSES } = Complaint;

// GET /api/admin/stats
const getStats = async (req, res) => {
  try {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const [totalComplaints, todayCount, totalUsers, statusAgg, categoryAgg] = await Promise.all([
      Complaint.countDocuments(),
      Complaint.countDocuments({ createdAt: { $gte: startOfToday } }),
      User.countDocuments(),
      Complaint.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
      Complaint.aggregate([{ $group: { _id: "$category", count: { $sum: 1 } } }]),
    ]);

    const byStatus = Object.fromEntries(STATUSES.map((s) => [s, 0]));
    statusAgg.forEach((row) => {
      if (row._id) byStatus[row._id] = row.count;
    });

    const byCategory = Object.fromEntries(CATEGORIES.map((c) => [c, 0]));
    categoryAgg.forEach((row) => {
      if (row._id) byCategory[row._id] = row.count;
    });

    const byDepartment = {};
    Object.entries(byCategory).forEach(([category, count]) => {
      const dept = DEPARTMENTS[category] || "General Municipal Department";
      byDepartment[dept] = (byDepartment[dept] || 0) + count;
    });

    res.status(200).json({
      totalComplaints,
      todayCount,
      totalUsers,
      pending: byStatus.submitted + byStatus.verified + byStatus.in_progress,
      resolved: byStatus.resolved,
      byStatus,
      byCategory,
      byDepartment,
    });
  } catch (error) {
    res.status(500).json({ message: "Could not compute stats", error: error.message });
  }
};

// GET /api/admin/complaints?status=&category=  — unlike the public list, this includes reporter identity
const getAllComplaints = async (req, res) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.category) filter.category = req.query.category;

    const complaints = await Complaint.find(filter)
      .sort({ createdAt: -1 })
      .limit(300)
      .populate("user", "name email");

    res.status(200).json({ complaints: complaints.map((c) => c.toSafeObject()) });
  } catch (error) {
    res.status(500).json({ message: "Could not fetch complaints", error: error.message });
  }
};

// GET /api/admin/users
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 }).select("name email role points createdAt");
    res.status(200).json({ users: users.map((u) => u.toSafeObject()) });
  } catch (error) {
    res.status(500).json({ message: "Could not fetch users", error: error.message });
  }
};

// PATCH /api/admin/users/:id/role
const updateUserRole = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid user ID" });
  }

  try {
    const { role } = req.body;
    if (!["citizen", "admin"].includes(role)) {
      return res.status(400).json({ message: "Role must be citizen or admin" });
    }
    if (req.params.id === req.user._id.toString() && role !== "admin") {
      return res.status(400).json({ message: "You can't remove your own admin access" });
    }

    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true });
    if (!user) return res.status(404).json({ message: "User not found" });

    res.status(200).json({ user: user.toSafeObject() });
  } catch (error) {
    res.status(500).json({ message: "Could not update role", error: error.message });
  }
};

module.exports = { getStats, getAllComplaints, getAllUsers, updateUserRole };
