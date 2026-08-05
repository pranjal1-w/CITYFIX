const express = require("express");
const router = express.Router();

const { getLeaderboard, getMyRank } = require("../controllers/leaderboard.controller");
const { protect } = require("../middleware/auth.middleware");

router.get("/", getLeaderboard);
router.get("/me", protect, getMyRank);

module.exports = router;
