/**
 * getAdminCredentials.js
 * ----------------------
 * Shows all admin users and their credentials from database
 * 
 * Usage:
 *   node scripts/getAdminCredentials.js
 */

import dotenv from "dotenv";
import mongoose from "mongoose";
import User from "../models/User.modal.js";

dotenv.config();

async function getAdminUsers() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB connected\n");

    // Find all admin users
    const adminUsers = await User.find({ role: "Admin" }).select("name email phone role password activeStatus createdAt");
    
    if (adminUsers.length === 0) {
      console.log("❌ No admin users found in database!");
      console.log("\nTo create an admin user, run:");
      console.log("  node scripts/createAdminUser.js");
      return;
    }

    console.log("=" .repeat(60));
    console.log("📋 ADMIN USERS IN DATABASE");
    console.log("=".repeat(60));
    
    adminUsers.forEach((admin, index) => {
      console.log(`\n${index + 1}. Admin User:`);
      console.log(`   Name     : ${admin.name || "Not set"}`);
      console.log(`   Email    : ${admin.email || "Not set"}`);
      console.log(`   Phone    : ${admin.phone}`);
      console.log(`   Role     : ${admin.role}`);
      console.log(`   Status   : ${admin.activeStatus ? "Active" : "Inactive"}`);
      console.log(`   Password : ${admin.password ? "✓ Set (encrypted)" : "✗ Not set"}`);
      console.log(`   ID       : ${admin._id.toString()}`);
      console.log(`   Created  : ${admin.createdAt?.toLocaleString() || "Unknown"}`);
      
      // If password is set, show login method
      if (admin.password) {
        console.log(`\n   📱 LOGIN WITH:`);
        console.log(`      Phone    : ${admin.phone}`);
        console.log(`      Password : [Check with owner - encrypted in DB]`);
      } else {
        console.log(`\n   📱 LOGIN WITH OTP:`);
        console.log(`      Phone : ${admin.phone}`);
        console.log(`      OTP   : Will be sent via WhatsApp`);
      }
    });

    console.log("\n" + "=".repeat(60));
    console.log(`Total Admin Users: ${adminUsers.length}`);
    console.log("=".repeat(60));

  } catch (err) {
    console.error("❌ Error:", err.message);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log("\n✅ Database connection closed");
  }
}

getAdminUsers();
