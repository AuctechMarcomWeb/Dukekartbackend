/**
 * Fix Banner Dates - Set to Current Valid Range
 * This will make your existing banners show in mobile app
 * Run: node scripts/fixBannerDates.js
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import HomeSlider from '../models/HomeSlider.modal.js';

dotenv.config();

const fixDates = async () => {
  try {
    console.log('🔌 Connecting to MongoDB...\n');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to Production Database\n');

    // Get all banners
    const banners = await HomeSlider.find({});
    console.log(`📊 Found ${banners.length} banners\n`);

    if (banners.length === 0) {
      console.log('⚠️  No banners found in database.');
      process.exit(0);
    }

    console.log('🔧 Updating banner dates...\n');

    // Update all banners with valid date range
    const result = await HomeSlider.updateMany(
      {}, // Update all
      {
        $set: {
          startDate: new Date('2024-01-01T00:00:00.000Z'),
          endDate: new Date('2027-12-31T23:59:59.999Z'),
          active: true, // Also make sure active is true
        }
      }
    );

    console.log(`✅ Updated ${result.modifiedCount} banner(s)\n`);

    // Show updated banners
    const updated = await HomeSlider.find({}).sort({ createdAt: -1 });

    console.log('═'.repeat(80));
    console.log('UPDATED BANNERS:');
    console.log('═'.repeat(80));

    updated.forEach((b, i) => {
      console.log(`\n${i + 1}. ${b.title || b.offer || 'Banner'}`);
      console.log(`   ID: ${b._id}`);
      console.log(`   Image: ${b.image.substring(0, 60)}...`);
      console.log(`   Placement: ${b.placement}`);
      console.log(`   Active: ${b.active ? '✅ YES' : '❌ NO'}`);
      console.log(`   Start: ${new Date(b.startDate).toLocaleDateString()}`);
      console.log(`   End: ${new Date(b.endDate).toLocaleDateString()}`);
    });

    console.log('\n' + '═'.repeat(80));
    console.log('🌐 TEST API NOW:');
    console.log('═'.repeat(80));
    console.log('\nURL: https://dukekartbackend.onrender.com/api/homeSlider/active');
    console.log(`Will return: ${updated.length} banner(s)\n`);

    console.log('✅ Your admin panel banners will now show in mobile app!\n');
    console.log('📱 Next step: Restart mobile app');
    console.log('   cd DukekartApp');
    console.log('   npm start -- --reset-cache\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

fixDates();
