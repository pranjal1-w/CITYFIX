const jwt = require("jsonwebtoken");

// Signs a JWT carrying just the user id — kept minimal so the token stays small
// and any role/points changes are re-read from the DB on each request instead of trusted from the token.
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
};

module.exports = generateToken;
