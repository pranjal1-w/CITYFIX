// Usage: npm run make-admin -- someone@example.com
require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const User = require("../models/User");

const run = async () => {
  const email = process.argv[2];
  if (!email) {
    console.error("Usage: npm run make-admin -- <email>");
    process.exit(1);
  }

  await connectDB();

  const user = await User.findOneAndUpdate(
    { email: email.toLowerCase() },
    { role: "admin" },
    { new: true }
  );

  if (!user) {
    console.error(`No user found with email ${email}. Register the account first, then run this again.`);
  } else {
    console.log(`${user.email} is now an admin.`);
  }

  await mongoose.connection.close();
  process.exit(user ? 0 : 1);
};

run();
