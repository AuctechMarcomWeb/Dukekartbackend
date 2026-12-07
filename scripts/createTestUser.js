/**
 * createTestUser.js
 * -----------------
 * Run once to create Google Play review test accounts in your DB.
 *
 *   - OTP-based test user  : phone 1111111111, OTP always = 123456 (hardcoded in authController)
 *   - Password-based user  : phone 9999999999, password Test@12345  (for email/password login)
 *
 * Usage:
 *   node scripts/createTestUser.js
 */

import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import User from "../models/User.modal.js";

dotenv.config();

const TEST_USERS = [
  {
    label:       "OTP Test User (Google Play reviewer)",
    name:        "Test User",
    email:       "testuser@dukekart.com",
    phone:       "1111111111",   // hardcoded in authController → OTP is always 123456
    password:    null,           // no password needed — OTP login only
    role:        "User",
    isNew:       false,
    activeStatus: true,
  },
  {
    label:       "Password Test User (backup)",
    name:        "Test User 2",
    email:       "testuser2@dukekart.com",
    phone:       "9999999999",
    password:    "Test@12345",
    role:        "User",
    isNew:       false,
    activeStatus: true,
  },
];

async function createOrReport(testUser) {
  const existing = await User.findOne({ phone: testUser.phone });
  if (existing) {
    console.log(`ℹ️  Already exists — ${testUser.label}`);
    console.log(`   Phone : ${existing.phone}`);
    return;
  }

  const userData = {
    name:        testUser.name,
    email:       testUser.email,
    phone:       testUser.phone,
    role:        testUser.role,
    isNew:       testUser.isNew,
    activeStatus: testUser.activeStatus,
  };

  if (testUser.password) {
    userData.password = await bcrypt.hash(testUser.password, 10);
  }

  const user = await User.create(userData);

  console.log(`🎉 Created — ${testUser.label}`);
  console.log(`   Phone    : ${user.phone}`);
  console.log(`   Email    : ${user.email}`);
  if (testUser.password) {
    console.log(`   Password : ${testUser.password}`);
  } else {
    console.log(`   OTP      : 123456  (always fixed for this number)`);
  }
  console.log(`   ID       : ${user._id.toString()}`);
}

async function main() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB connected\n");

    for (const u of TEST_USERS) {
      console.log("────────────────────────────────────");
      await createOrReport(u);
    }

    console.log("────────────────────────────────────");
    console.log("\n✅ Done! Google Play Console mein yeh details use karo:\n");
    console.log("  Name    : Test User Account");
    console.log("  Phone   : 1111111111");
    console.log("  OTP     : 123456  (fixed — no real SMS needed)");
    console.log("\n  'Any other info' field mein likho:");
    console.log("  Enter phone number 1111111111, tap Send OTP, then enter OTP 123456.");
  } catch (err) {
    console.error("❌ Error:", err.message);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
  }
}

main();
