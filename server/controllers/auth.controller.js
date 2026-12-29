const User = require("../models/User");
const generateToken = require("../utils/generateToken");
const normalizeEmail = require("../utils/normalizeEmail");

// POST /api/auth/register
const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const normalizedEmail = normalizeEmail(email);
    if (
      typeof name !== "string" ||
      !name.trim() ||
      !normalizedEmail ||
      typeof password !== "string" ||
      !password
    ) {
      return res.status(400).json({ message: "Name, email and password are all required" });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ message: "An account with this email already exists" });
    }

    const user = await User.create({ name: name.trim(), email: normalizedEmail, password });
    const token = generateToken(user._id);

    res.status(201).json({ user: user.toSafeObject(), token });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "An account with this email already exists" });
    }
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }
    res.status(500).json({ message: "Registration failed", error: error.message });
  }
};

// POST /api/auth/login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const normalizedEmail = normalizeEmail(email);
    if (!normalizedEmail || typeof password !== "string" || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    // password has `select: false` in the schema, so it must be explicitly requested here
    const user = await User.findOne({ email: normalizedEmail }).select("+password");
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = generateToken(user._id);
    res.status(200).json({ user: user.toSafeObject(), token });
  } catch (error) {
    res.status(500).json({ message: "Login failed", error: error.message });
  }
};

// GET /api/auth/profile  (protected)
const getProfile = async (req, res) => {
  // req.user is attached by the `protect` middleware
  res.status(200).json({ user: req.user.toSafeObject() });
};

// POST /api/auth/logout
const logout = async (req, res) => {
  // JWTs are stateless, so "logout" just tells the client to discard its token.
  // If a blocklist is ever needed (e.g. for compromised tokens), it would be checked in `protect`.
  res.status(200).json({ message: "Logged out successfully" });
};

module.exports = { register, login, getProfile, logout };
