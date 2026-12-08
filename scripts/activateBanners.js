/**
 * Activate All Existing Banners
 * Run: node scripts/activateBanners.js
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import HomeSlider from '../models/HomeSlider.modal.js';

dotenv.config();

const activateAll = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Get current banners
    const banners = await HomeSlider.find({});
    console.log(`📊 Found ${banners.length} banners`);

    if (banners.length === 0) {
      console.log('⚠️  No banners found. Run seedBanners.js first.');
      process.exit(0);
    }

    // Activate all and fix dates
    const result = await HomeSlider.updateMany(
      {},
      {
        $set: {
          active: true,
          startDate: new Date('2024-01-01'),
          endDate: new Date('2025-12-31'),
        },
      }
    );

    console.log(`\n✅ Updated ${result.modifiedCount} banners:`);
    console.log(`   - Set active: true`);
    console.log(`   - Start date: 2024-01-01`);
    console.log(`   - End date: 2025-12-31`);

    // Show updated banners
    const updated = await HomeSlider.find({ active: true });
    console.log(`\n📋 Active banners (${updated.length}):`);
    updated.forEach((b, i) => {
      console.log(`   ${i + 1}. ${b.title || 'Untitled'} (${b.placement})`);
    });

    console.log('\n🎉 All banners activated! Test mobile app now.');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

activateAll();
