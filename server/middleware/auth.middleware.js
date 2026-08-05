const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Protects a route: requires a valid "Authorization: Bearer <token>" header,
// then attaches the matching user document (minus password) to req.user.
const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Not authorized — no token provided" });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ message: "Not authorized — user no longer exists" });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Not authorized — invalid or expired token" });
  }
};

// Optional guard for role-restricted routes, e.g. router.get("/admin", protect, requireRole("admin"), ...)
// Wired up here now so Module 12 (Admin Dashboard) can use it without touching this file again.
const requireRole = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({ message: "You don't have permission to do that" });
  }
  next();
};

module.exports = { protect, requireRole };
