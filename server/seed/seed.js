// Fills the database with demo data.   Usage: npm run seed   (from project root or server/)
// WARNING: this DELETES existing users, providers, services, bookings and reviews.
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const connectDB = require('../config/db');
const User = require('../models/User');
const Provider = require('../models/Provider');
const Service = require('../models/Service');
const Booking = require('../models/Booking');
const Review = require('../models/Review');
const { slugify, toPoint } = require('../utils/helpers');

const SERVICES = [
  ['Plumber', '🚰', 'Leaks, taps, pipes, bathroom fittings and drainage'],
  ['Electrician', '💡', 'Wiring, switches, fans, inverters and fault finding'],
  ['Carpenter', '🪚', 'Furniture repair, doors, wardrobes and woodwork'],
  ['AC Repair', '❄️', 'AC servicing, gas refill, installation and repair'],
  ['Painter', '🎨', 'Interior and exterior painting, waterproofing'],
  ['Home Cleaning', '🧹', 'Deep cleaning for homes, kitchens and bathrooms'],
  ['Appliance Repair', '🔧', 'Washing machine, fridge, microwave and more'],
  ['Pest Control', '🐜', 'Cockroach, termite and rodent treatment'],
];

// [name, email, phone, city, area, lat, lng, services, years, rate, headline, verified]
const PROVIDERS = [
  ['Ramesh Patil', 'ramesh@nearfix.com', '9876500001', 'Pune', 'Narhe', 18.4575, 73.825, ['Plumber'], 12, 350, 'Expert plumber for leaks and bathroom fittings', true],
  ['Sunil Jadhav', 'sunil@nearfix.com', '9876500002', 'Pune', 'Katraj', 18.4529, 73.8652, ['Electrician'], 8, 400, 'Certified electrician - wiring and fault finding', true],
  ['Anil Kamble', 'anil@nearfix.com', '9876500003', 'Pune', 'Wakad', 18.5985, 73.7606, ['Plumber', 'Appliance Repair'], 15, 450, 'Plumbing and appliance repair under one roof', true],
  ['Prakash More', 'prakash@nearfix.com', '9876500004', 'Pune', 'Kothrud', 18.5074, 73.8077, ['Carpenter'], 10, 500, 'Custom furniture and quick repairs', false],
  ['Meena Shaikh', 'meena@nearfix.com', '9876500005', 'Pune', 'Hadapsar', 18.5089, 73.926, ['Home Cleaning'], 6, 300, 'Deep cleaning with eco-friendly products', true],
  ['Vikas Gaikwad', 'vikas@nearfix.com', '9876500006', 'Pune', 'Baner', 18.559, 73.7868, ['AC Repair', 'Electrician'], 9, 550, 'AC service, repair and installation', true],
  ['Santosh Pawar', 'santosh@nearfix.com', '9876500007', 'Pune', 'Sinhgad Road', 18.4789, 73.8212, ['Painter'], 11, 380, 'Neat interior painting and waterproofing', false],
  ['Imran Khan', 'imran@nearfix.com', '9876500008', 'Mumbai', 'Andheri', 19.1136, 72.8697, ['Plumber', 'Electrician'], 14, 600, 'Quick response for emergencies', true],
];

(async () => {
  await connectDB();
  console.log('Clearing old data...');
  await Promise.all([User.deleteMany(), Provider.deleteMany(), Service.deleteMany(), Booking.deleteMany(), Review.deleteMany()]);

  const services = {};
  for (const [name, icon, description] of SERVICES) {
    services[name] = await Service.create({ name, slug: slugify(name), icon, description });
  }

  const adminEmail = process.env.ADMIN_EMAIL || 'admin@nearfix.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123';
  await User.create({ name: 'NearFix Admin', email: adminEmail, password: adminPassword, role: 'admin' });

  const customer = await User.create({
    name: 'Demo Customer', email: 'customer@nearfix.com', password: 'Customer@123', role: 'customer',
    phone: '9000000001', city: 'Pune', location: toPoint(18.4575, 73.825),
  });
  const customer2 = await User.create({
    name: 'Priya Deshmukh', email: 'priya@nearfix.com', password: 'Customer@123', role: 'customer', phone: '9000000002', city: 'Pune',
  });

  const providers = [];
  for (const [name, email, phone, city, area, lat, lng, svc, years, rate, headline, verified] of PROVIDERS) {
    const user = await User.create({ name, email, password: 'Provider@123', role: 'provider', phone, city, location: toPoint(lat, lng) });
    providers.push(
      await Provider.create({
        user: user._id, headline, services: svc.map((s) => services[s]._id), experience: years, hourlyRate: rate,
        city, address: `${area}, ${city}`, location: toPoint(lat, lng), verified,
        bio: `${name} has ${years} years of experience serving customers around ${area}. Punctual, polite and transparent about pricing.`,
      })
    );
  }

  // A few completed bookings with reviews so ratings are visible.
  const reviewData = [
    [0, customer, 5, 'Fixed the leak in 30 minutes. Very professional.'],
    [0, customer2, 4, 'Good work, arrived a little late but fair price.'],
    [1, customer, 5, 'Solved a tricky wiring issue that two others could not.'],
    [2, customer2, 4, 'Reliable and clean work.'],
    [4, customer, 5, 'The house looks spotless. Highly recommended!'],
    [5, customer2, 3, 'AC works fine now, but the visit was delayed.'],
  ];
  for (const [idx, cust, rating, comment] of reviewData) {
    const p = providers[idx];
    const booking = await Booking.create({
      customer: cust._id, provider: p._id, service: p.services[0], scheduledAt: new Date(Date.now() - 7 * 86400000),
      address: 'Demo address, Pune', status: 'completed', reviewed: true,
    });
    await Review.create({ booking: booking._id, customer: cust._id, provider: p._id, rating, comment });
  }
  for (const p of providers) await Review.updateProviderRating(p._id);

  // One pending request so the provider dashboard has something to show.
  await Booking.create({
    customer: customer._id, provider: providers[0]._id, service: providers[0].services[0],
    scheduledAt: new Date(Date.now() + 2 * 86400000), address: 'Flat 4B, Narhe, Pune', notes: 'Kitchen tap is leaking', status: 'pending',
  });

  console.log('\nSeed complete. Demo logins:');
  console.log(`  Admin     : ${adminEmail} / ${adminPassword}`);
  console.log('  Customer  : customer@nearfix.com / Customer@123');
  console.log('  Provider  : ramesh@nearfix.com / Provider@123   (all providers use Provider@123)');
  process.exit(0);
})().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
