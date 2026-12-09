/**
 * setAdminPassword.js
 * -------------------
 * Sets/updates password for an admin user
 * 
 * Default Admin Credentials:
 *   Phone: 9876543210
 *   Password: Admin@123
 * 
 * Usage:
 *   node scripts/setAdminPassword.js
 */

import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import User from "../models/User.modal.js";

dotenv.config();

const ADMIN_PHONE = "9876543210";
const NEW_PASSWORD = "Admin@123";

async function setAdminPassword() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB connected\n");

    // Find admin user
    const admin = await User.findOne({ phone: ADMIN_PHONE });
    
    if (!admin) {
      console.log(`❌ No user found with phone ${ADMIN_PHONE}`);
      return;
    }

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(NEW_PASSWORD, salt);
    
    // Update password
    admin.password = hashedPassword;
    admin.role = "Admin"; // Ensure role is Admin
    admin.activeStatus = true; // Ensure active
    await admin.save();

    console.log("=" .repeat(60));
    console.log("✅ ADMIN PASSWORD UPDATED SUCCESSFULLY");
    console.log("=".repeat(60));
    console.log(`\nAdmin Details:`);
    console.log(`   Name     : ${admin.name || "Admin"}`);
    console.log(`   Phone    : ${admin.phone}`);
    console.log(`   Email    : ${admin.email || "admin@dukekart.com"}`);
    console.log(`   Role     : ${admin.role}`);
    console.log(`   ID       : ${admin._id.toString()}`);
    
    console.log("\n" + "=".repeat(60));
    console.log("🔐 LOGIN CREDENTIALS:");
    console.log("=".repeat(60));
    console.log(`Phone    : ${ADMIN_PHONE}`);
    console.log(`Password : ${NEW_PASSWORD}`);
    console.log("=".repeat(60));

  } catch (err) {
    console.error("❌ Error:", err.message);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log("\n✅ Database connection closed");
  }
}

setAdminPassword();
