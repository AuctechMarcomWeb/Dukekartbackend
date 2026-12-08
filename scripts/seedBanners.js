/**
 * Seed Home Banners for Testing
 * Run: node scripts/seedBanners.js
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import HomeSlider from '../models/HomeSlider.modal.js';

dotenv.config();

const banners = [
  {
    title: 'Fresh Vegetables Daily',
    subtitle: 'Farm fresh produce delivered to your doorstep',
    offer: 'UPTO 50% OFF',
    cta: 'Shop Now',
    image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=800',
    link: '/products',
    placement: 'home_hero',
    active: true,
    startDate: new Date('2024-01-01'),
    endDate: new Date('2025-12-31'),
  },
  {
    title: 'Grocery Essentials',
    subtitle: 'Stock up on daily essentials',
    offer: 'FLAT 30% OFF',
    cta: 'Order Now',
    image: 'https://images.unsplash.com/photo-1543168256-418811576931?w=800',
    link: '/products',
    placement: 'home_hero',
    active: true,
    startDate: new Date('2024-01-01'),
    endDate: new Date('2025-12-31'),
  },
  {
    title: 'Organic Collection',
    subtitle: '100% organic and chemical-free',
    offer: 'NEW ARRIVAL',
    cta: 'Explore Now',
    image: 'https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=800',
    link: '/products',
    placement: 'home_hero',
    active: true,
    startDate: new Date('2024-01-01'),
    endDate: new Date('2025-12-31'),
  },
  {
    title: 'Fruits & More',
    subtitle: 'Fresh seasonal fruits at best prices',
    offer: 'BUY 1 GET 1',
    cta: 'Shop Now',
    image: 'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?w=800',
    link: '/products',
    placement: 'home_hero',
    active: true,
    startDate: new Date('2024-01-01'),
    endDate: new Date('2025-12-31'),
  },
];

const seedBanners = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing banners
    await HomeSlider.deleteMany({});
    console.log('🗑️  Cleared existing banners');

    // Insert new banners
    const created = await HomeSlider.insertMany(banners);
    console.log(`✅ Created ${created.length} banners:`);
    created.forEach((b, i) => {
      console.log(`   ${i + 1}. ${b.title} (${b.placement})`);
    });

    console.log('\n🎉 Banner seeding complete!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

seedBanners();
