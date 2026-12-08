require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const connectDB = require("../config/db");
const User = require("../models/User");

(async () => {
  try {
    await connectDB();
    const email = (process.env.ADMIN_EMAIL || "admin@example.com").toLowerCase();
    const password = process.env.ADMIN_PASSWORD || "change_this_admin_password";
    const name = process.env.ADMIN_NAME || "Placement Admin";

    let user = await User.findOne({ email });
    if (user) {
      user.role = "admin";
      user.name = name;
      if (password && password !== "change_this_admin_password") {
        user.passwordHash = await bcrypt.hash(password, 10);
      }
      await user.save();
      console.log("Admin user updated:", email);
    } else {
      const passwordHash = await bcrypt.hash(password, 10);
      await User.create({ name, email, passwordHash, role: "admin", isVerified: true });
      console.log("Admin user created:", email);
    }
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
})();
