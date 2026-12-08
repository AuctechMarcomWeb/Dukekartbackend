/**
 * Check Production Database Banners
 * This checks what's actually in production DB
 * Run: node scripts/checkProductionBanners.js
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import HomeSlider from '../models/HomeSlider.modal.js';

dotenv.config();

const checkBanners = async () => {
  try {
    console.log('🔌 Connecting to Production MongoDB...');
    console.log('📍 URI:', process.env.MONGO_URI.substring(0, 50) + '...\n');
    
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to Production Database\n');

    // Get all banners
    const allBanners = await HomeSlider.find({}).sort({ createdAt: -1 });
    console.log('📊 Total Banners in Production DB:', allBanners.length);
    console.log('═'.repeat(80));

    if (allBanners.length === 0) {
      console.log('\n⚠️  NO BANNERS IN PRODUCTION DATABASE!');
      console.log('\n💡 Solution:');
      console.log('   1. Run: node scripts/seedBanners.js');
      console.log('   2. This will create 4 test banners in production DB\n');
      process.exit(0);
    }

    // Check which are active for API
    const now = new Date();
    console.log('📅 Current Date:', now.toLocaleString());
    console.log('═'.repeat(80));

    const activeBanners = [];
    const inactiveBanners = [];

    allBanners.forEach((b) => {
      const startDate = new Date(b.startDate);
      const endDate = new Date(b.endDate);
      const isActive = b.active && startDate <= now && endDate >= now;

      if (isActive) {
        activeBanners.push(b);
      } else {
        inactiveBanners.push(b);
      }
    });

    console.log('\n✅ ACTIVE BANNERS (Will show in mobile app):', activeBanners.length);
    console.log('═'.repeat(80));

    if (activeBanners.length === 0) {
      console.log('\n⚠️  NO ACTIVE BANNERS FOUND!\n');
      console.log('All banners are inactive. Reasons could be:');
      console.log('  - active: false');
      console.log('  - startDate in future');
      console.log('  - endDate in past\n');
    } else {
      activeBanners.forEach((b, i) => {
        console.log(`\n${i + 1}. ✅ ${b.title || 'Untitled'}`);
        console.log(`   ID: ${b._id}`);
        console.log(`   Image: ${b.image || 'No image'}`);
        console.log(`   Offer: ${b.offer || 'None'}`);
        console.log(`   Placement: ${b.placement}`);
        console.log(`   Dates: ${new Date(b.startDate).toLocaleDateString()} to ${new Date(b.endDate).toLocaleDateString()}`);
      });
    }

    if (inactiveBanners.length > 0) {
      console.log('\n\n❌ INACTIVE BANNERS (Will NOT show in app):', inactiveBanners.length);
      console.log('═'.repeat(80));

      inactiveBanners.forEach((b, i) => {
        console.log(`\n${i + 1}. ❌ ${b.title || 'Untitled'}`);
        console.log(`   ID: ${b._id}`);
        console.log(`   Active Flag: ${b.active ? 'YES' : 'NO ⚠️'}`);
        console.log(`   Start: ${new Date(b.startDate).toLocaleDateString()}`);
        console.log(`   End: ${new Date(b.endDate).toLocaleDateString()}`);

        // Explain why inactive
        const reasons = [];
        if (!b.active) reasons.push('Status is inactive (active: false)');
        if (new Date(b.startDate) > now) reasons.push(`Start date is in future (${new Date(b.startDate).toLocaleDateString()})`);
        if (new Date(b.endDate) < now) reasons.push(`End date has passed (${new Date(b.endDate).toLocaleDateString()})`);
        
        if (reasons.length > 0) {
          console.log(`   ⚠️  Reason: ${reasons.join(', ')}`);
        }
      });
    }

    // API Test Info
    console.log('\n\n🌐 API ENDPOINT TEST:');
    console.log('═'.repeat(80));
    console.log('URL: https://dukekartbackend.onrender.com/api/homeSlider/active');
    console.log(`Will Return: ${activeBanners.length} banner(s)\n`);

    if (activeBanners.length === 0) {
      console.log('⚠️  Mobile app will show FALLBACK banners (static mock data)');
      console.log('\n💡 To fix:');
      console.log('   1. Run: node scripts/activateBanners.js');
      console.log('   2. OR update via Admin Panel');
      console.log('   3. OR run: node scripts/seedBanners.js (creates new)\n');
    } else {
      console.log('✅ Mobile app will receive these banners from backend!\n');
    }

    // Show what mobile app will receive
    console.log('\n📱 MOBILE APP WILL RECEIVE:');
    console.log('═'.repeat(80));
    console.log(JSON.stringify({
      statusCode: 200,
      data: activeBanners.map(b => ({
        _id: b._id,
        title: b.title,
        subtitle: b.subtitle,
        offer: b.offer,
        image: b.image,
        cta: b.cta,
        placement: b.placement,
        active: b.active,
      })),
      message: 'Active banners fetched successfully'
    }, null, 2));

    console.log('\n✅ Check complete!\n');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error('Full error:', error);
    process.exit(1);
  }
};

checkBanners();
