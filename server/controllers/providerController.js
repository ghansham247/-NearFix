const mongoose = require('mongoose');
const Provider = require('../models/Provider');
const Service = require('../models/Service');
const Review = require('../models/Review');
const HttpError = require('../utils/HttpError');
const asyncHandler = require('../utils/asyncHandler');
const { escapeRegex, toPoint } = require('../utils/helpers');

const POPULATE = [
  { path: 'user', select: 'name' },
  { path: 'services', select: 'name slug icon' },
];

const SORTS = {
  rating: { ratingAvg: -1, ratingCount: -1 },
  price: { hourlyRate: 1 },
  experience: { experience: -1 },
  distance: { distance: 1 },
};

// GET /api/providers?service=plumber&q=pune&lat=..&lng=..&radius=25&minRating=4&verified=true&sort=rating
exports.searchProviders = asyncHandler(async (req, res) => {
  const { service, q, lat, lng, radius = 25, minRating, maxRate, verified } = req.query;
  let { sort = 'rating' } = req.query;
  const filter = { isListed: true };

  if (service) {
    let serviceId = null;
    if (mongoose.isValidObjectId(service)) serviceId = new mongoose.Types.ObjectId(service);
    else {
      const found = await Service.findOne({
        $or: [{ slug: String(service).toLowerCase() }, { name: new RegExp(`^${escapeRegex(service)}$`, 'i') }],
      });
      if (found) serviceId = found._id;
    }
    if (!serviceId) return res.json({ count: 0, providers: [] });
    filter.services = serviceId;
  }
  if (q) {
    const rx = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ city: rx }, { address: rx }, { headline: rx }, { bio: rx }];
  }
  if (minRating) filter.ratingAvg = { $gte: Number(minRating) || 0 };
  if (maxRate) filter.hourlyRate = { $lte: Number(maxRate) || 0 };
  if (verified === 'true') filter.verified = true;

  const point = toPoint(lat, lng);
  let providers;

  if (point) {
    if (!SORTS[sort]) sort = 'distance';
    const maxDistance = Math.max(1, Number(radius) || 25) * 1000; // km -> metres
    providers = await Provider.aggregate([
      { $geoNear: { near: point, distanceField: 'distance', maxDistance, spherical: true, query: filter } },
      { $sort: SORTS[sort] },
      { $limit: 50 },
    ]);
    providers = await Provider.populate(providers, POPULATE);
    providers.forEach((p) => {
      p.distanceKm = Math.round((p.distance / 1000) * 10) / 10;
    });
  } else {
    if (!SORTS[sort] || sort === 'distance') sort = 'rating';
    providers = await Provider.find(filter).sort(SORTS[sort]).limit(50).populate(POPULATE).lean();
  }

  res.json({ count: providers.length, providers });
});

// GET /api/providers/:id
exports.getProvider = asyncHandler(async (req, res) => {
  const provider = await Provider.findById(req.params.id).populate([
    { path: 'user', select: 'name createdAt' },
    { path: 'services', select: 'name slug icon' },
  ]);
  if (!provider || !provider.isListed) throw new HttpError(404, 'Provider not found');
  const reviews = await Review.find({ provider: provider._id })
    .sort('-createdAt')
    .limit(20)
    .populate('customer', 'name');
  res.json({ provider, reviews });
});

// GET /api/providers/me/profile
exports.getMyProfile = asyncHandler(async (req, res) => {
  const provider = await Provider.findOne({ user: req.user._id }).populate(POPULATE);
  if (!provider) throw new HttpError(404, 'Provider profile not found');
  res.json({ provider });
});

// PUT /api/providers/me/profile
exports.updateMyProfile = asyncHandler(async (req, res) => {
  const provider = await Provider.findOne({ user: req.user._id });
  if (!provider) throw new HttpError(404, 'Provider profile not found');

  const fields = ['headline', 'bio', 'experience', 'hourlyRate', 'workingHours', 'available', 'city', 'address', 'photo'];
  fields.forEach((f) => {
    if (req.body[f] !== undefined) provider[f] = req.body[f];
  });
  if (Array.isArray(req.body.services)) provider.services = req.body.services;
  const point = toPoint(req.body.lat, req.body.lng);
  if (point) provider.location = point;
  await provider.save();

  // Keep a few basic fields on the User document in sync.
  if (req.body.name) req.user.name = req.body.name;
  if (req.body.phone !== undefined) req.user.phone = req.body.phone;
  if (req.body.city !== undefined) req.user.city = req.body.city;
  await req.user.save();

  await provider.populate(POPULATE);
  res.json({ provider });
});
