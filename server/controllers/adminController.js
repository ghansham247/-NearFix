const User = require('../models/User');
const Provider = require('../models/Provider');
const Booking = require('../models/Booking');
const Review = require('../models/Review');
const HttpError = require('../utils/HttpError');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/admin/stats
exports.stats = asyncHandler(async (_req, res) => {
  const [customers, providers, pendingVerification, reviews, byStatus] = await Promise.all([
    User.countDocuments({ role: 'customer' }),
    Provider.countDocuments(),
    Provider.countDocuments({ verified: false }),
    Review.countDocuments(),
    Booking.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
  ]);
  const bookings = { total: 0, pending: 0, accepted: 0, completed: 0, rejected: 0, cancelled: 0 };
  byStatus.forEach((s) => {
    bookings[s._id] = s.count;
    bookings.total += s.count;
  });
  res.json({ customers, providers, pendingVerification, reviews, bookings });
});

// GET /api/admin/users
exports.listUsers = asyncHandler(async (_req, res) => {
  const users = await User.find().sort('-createdAt');
  res.json({ users });
});

// PUT /api/admin/users/:id/toggle   (activate / deactivate)
exports.toggleUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new HttpError(404, 'User not found');
  if (user.role === 'admin') throw new HttpError(400, 'Admin accounts cannot be deactivated here');
  user.isActive = !user.isActive;
  await user.save();
  if (user.role === 'provider') await Provider.updateOne({ user: user._id }, { isListed: user.isActive });
  res.json({ user });
});

// GET /api/admin/providers
exports.listProviders = asyncHandler(async (_req, res) => {
  const providers = await Provider.find()
    .sort('verified -createdAt')
    .populate('user', 'name email phone isActive')
    .populate('services', 'name');
  res.json({ providers });
});

// PUT /api/admin/providers/:id/verify   body: { verified: true|false } (defaults to true)
exports.verifyProvider = asyncHandler(async (req, res) => {
  const verified = req.body.verified === undefined ? true : Boolean(req.body.verified);
  const provider = await Provider.findByIdAndUpdate(req.params.id, { verified }, { new: true });
  if (!provider) throw new HttpError(404, 'Provider not found');
  res.json({ provider });
});

// GET /api/admin/bookings
exports.listBookings = asyncHandler(async (_req, res) => {
  const bookings = await Booking.find()
    .sort('-createdAt')
    .limit(200)
    .populate('customer', 'name')
    .populate({ path: 'provider', select: 'user', populate: { path: 'user', select: 'name' } })
    .populate('service', 'name');
  res.json({ bookings });
});
