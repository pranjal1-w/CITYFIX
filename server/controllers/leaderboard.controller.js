const User = require("../models/User");

// GET /api/leaderboard  (public — only name + points, never email or other fields)
const getLeaderboard = async (req, res) => {
  try {
    const users = await User.find({ points: { $gt: 0 } })
      .sort({ points: -1 })
      .limit(20)
      .select("name points");

    const leaderboard = users.map((u, i) => ({
      rank: i + 1,
      name: u.name,
      points: u.points,
    }));

    res.status(200).json({ leaderboard });
  } catch (error) {
    res.status(500).json({ message: "Could not fetch leaderboard", error: error.message });
  }
};

// GET /api/leaderboard/me  (protected)
const getMyRank = async (req, res) => {
  try {
    const higherCount = await User.countDocuments({ points: { $gt: req.user.points } });
    res.status(200).json({ rank: higherCount + 1, points: req.user.points, name: req.user.name });
  } catch (error) {
    res.status(500).json({ message: "Could not compute rank", error: error.message });
  }
};

module.exports = { getLeaderboard, getMyRank };
