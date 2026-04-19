const mongoose = require('mongoose');
const User = require('./models/User');
const Request = require('./models/Request');
const Offer = require('./models/Offer');
require('dotenv').config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/demandmart');
    
    // Clear existing
    await User.deleteMany({});
    await Request.deleteMany({});
    await Offer.deleteMany({});

    console.log('🌱 Seeding database...');

    // Create Users
    const buyer = await User.create({ name: 'Niraj Buyer', email: 'buyer@demandmart.com', password: 'password123', role: 'buyer' });
    const seller1 = await User.create({ name: 'Apple Reseller', email: 'apple@seller.com', password: 'password123', role: 'seller' });
    const seller2 = await User.create({ name: 'Tech Store', email: 'tech@seller.com', password: 'password123', role: 'seller' });

    // Create Request
    const req = await Request.create({
      buyer: buyer._id,
      title: 'iPhone 15 Pro Max',
      description: 'Need a brand new iPhone 15 Pro Max 256GB in Natural Titanium.',
      budget: 130000,
      category: 'Electronics'
    });

    // Create Offers
    await Offer.create({
      request: req._id,
      seller: seller1._id,
      price: 125000,
      message: 'Can provide with 1 year warranty and original bill.'
    });

    await Offer.create({
      request: req._id,
      seller: seller2._id,
      price: 122000,
      message: 'Special offer! Sealed pack unit.'
    });

    await Request.findByIdAndUpdate(req._id, { offersCount: 2 });

    console.log('✅ Database seeded successfully!');
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seedData();
