/**
 * List All Banners with Status
 * Run: node scripts/listBanners.js
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import HomeSlider from '../models/HomeSlider.modal.js';

dotenv.config();

const listBanners = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB\n');

    // Get all banners
    const allBanners = await HomeSlider.find({}).sort({ createdAt: -1 });
    console.log(`📊 Total Banners: ${allBanners.length}\n`);

    if (allBanners.length === 0) {
      console.log('⚠️  No banners found in database.');
      console.log('💡 Run: node scripts/seedBanners.js');
      process.exit(0);
    }

    // Check active banners
    const now = new Date();
    const activeBanners = allBanners.filter(b => 
      b.active && 
      new Date(b.startDate) <= now && 
      new Date(b.endDate) >= now
    );

    console.log(`✅ Active Banners (API will return): ${activeBanners.length}\n`);

    // List all banners
    console.log('═'.repeat(80));
    console.log('ALL BANNERS:');
    console.log('═'.repeat(80));

    allBanners.forEach((b, i) => {
      const isActive = b.active && new Date(b.startDate) <= now && new Date(b.endDate) >= now;
      const statusIcon = isActive ? '✅' : '❌';
      
      console.log(`\n${i + 1}. ${statusIcon} ${b.title || 'Untitled'}`);
      console.log(`   ID: ${b._id}`);
      console.log(`   Active: ${b.active ? 'YES' : 'NO'}`);
      console.log(`   Placement: ${b.placement}`);
      console.log(`   Start: ${new Date(b.startDate).toLocaleDateString()}`);
      console.log(`   End: ${new Date(b.endDate).toLocaleDateString()}`);
      console.log(`   Image: ${b.image ? b.image.substring(0, 50) + '...' : 'No image'}`);
      
      // Check why inactive
      if (!isActive) {
        const reasons = [];
        if (!b.active) reasons.push('Status is inactive');
        if (new Date(b.startDate) > now) reasons.push('Start date is in future');
        if (new Date(b.endDate) < now) reasons.push('End date has passed');
        console.log(`   ⚠️  Inactive Reason: ${reasons.join(', ')}`);
      }
    });

    console.log('\n' + '═'.repeat(80));
    console.log('API ENDPOINT TEST:');
    console.log('═'.repeat(80));
    console.log(`\n🌐 Test URL: http://localhost:5000/api/homeSlider/active`);
    console.log(`📦 Will return: ${activeBanners.length} banner(s)\n`);

    if (activeBanners.length === 0) {
      console.log('⚠️  NO ACTIVE BANNERS WILL BE RETURNED!\n');
      console.log('💡 Fix options:');
      console.log('   1. Run: node scripts/activateBanners.js');
      console.log('   2. Update banners via Admin Panel');
      console.log('   3. Run: node scripts/seedBanners.js (create new)\n');
    } else {
      console.log('✅ Mobile app will receive these banners:\n');
      activeBanners.forEach((b, i) => {
        console.log(`   ${i + 1}. ${b.title || 'Untitled'}`);
        console.log(`      Placement: ${b.placement}`);
        console.log(`      Offer: ${b.offer || 'None'}`);
      });
      console.log('');
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

listBanners();
