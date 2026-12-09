/**
 * createAdminUser.js
 * ------------------
 * Creates an admin user with phone and OTP login
 * 
 * Admin Credentials:
 *   Phone: 9999999999
 *   OTP: 123456 (fixed for this number)
 *   Role: Admin
 * 
 * Usage:
 *   node scripts/createAdminUser.js
 */

import dotenv from "dotenv";
import mongoose from "mongoose";
import User from "../models/User.modal.js";

dotenv.config();

const ADMIN_USER = {
  name: "Admin",
  email: "admin@dukekart.com",
  phone: "9999999999",
  role: "Admin",
  isNew: false,
  activeStatus: true,
  otp: "123456", // Fixed OTP for admin
};

async function createAdmin() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB connected\n");

    // Check if admin already exists
    const existingAdmin = await User.findOne({ phone: ADMIN_USER.phone });
    
    if (existingAdmin) {
      console.log("ℹ️  Admin user already exists!");
      console.log("   Phone    :", existingAdmin.phone);
      console.log("   Email    :", existingAdmin.email);
      console.log("   Role     :", existingAdmin.role);
      console.log("   ID       :", existingAdmin._id.toString());
      
      // Update role to Admin if it's not already
      if (existingAdmin.role !== "Admin") {
        existingAdmin.role = "Admin";
        await existingAdmin.save();
        console.log("\n✅ Updated existing user to Admin role");
      }
    } else {
      // Create new admin user
      const admin = await User.create(ADMIN_USER);
      
      console.log("🎉 Admin user created successfully!");
      console.log("   Phone    :", admin.phone);
      console.log("   Email    :", admin.email);
      console.log("   Role     :", admin.role);
      console.log("   OTP      : 123456 (fixed)");
      console.log("   ID       :", admin._id.toString());
    }

    console.log("\n" + "=".repeat(50));
    console.log("📱 Admin Login Credentials:");
    console.log("=".repeat(50));
    console.log("Phone Number : 9999999999");
    console.log("OTP          : 123456");
    console.log("Role         : Admin");
    console.log("=".repeat(50));

  } catch (err) {
    console.error("❌ Error:", err.message);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log("\n✅ Database connection closed");
  }
}

createAdmin();
