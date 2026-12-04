const Booking = require('../models/Booking');
const Provider = require('../models/Provider');
const HttpError = require('../utils/HttpError');
const asyncHandler = require('../utils/asyncHandler');

const POPULATE = [
  { path: 'customer', select: 'name phone email' },
  { path: 'provider', select: 'user city hourlyRate photo', populate: { path: 'user', select: 'name phone' } },
  { path: 'service', select: 'name icon' },
];

// Who may move a booking from which status to which.
const TRANSITIONS = {
  provider: { pending: ['accepted', 'rejected'], accepted: ['completed'] },
  customer: { pending: ['cancelled'], accepted: ['cancelled'] },
};

// POST /api/bookings   (customer)
exports.createBooking = asyncHandler(async (req, res) => {
  const { providerId, serviceId, scheduledAt, address, notes } = req.body;
  const provider = await Provider.findById(providerId);
  if (!provider || !provider.isListed) throw new HttpError(404, 'Provider not found');
  if (!provider.available) throw new HttpError(400, 'This provider is not accepting bookings right now');
  if (!provider.services.some((s) => String(s) === String(serviceId))) {
    throw new HttpError(400, 'This provider does not offer the selected service');
  }
  const when = new Date(scheduledAt);
  if (when.getTime() < Date.now()) throw new HttpError(400, 'Please choose a date and time in the future');

  const booking = await Booking.create({
    customer: req.user._id,
    provider: provider._id,
    service: serviceId,
    scheduledAt: when,
    address,
    notes,
  });
  await booking.populate(POPULATE);
  res.status(201).json({ booking });
});

// GET /api/bookings/my   (customer: own bookings, provider: requests received)
exports.myBookings = asyncHandler(async (req, res) => {
  let filter;
  if (req.user.role === 'provider') {
    const provider = await Provider.findOne({ user: req.user._id });
    if (!provider) throw new HttpError(404, 'Provider profile not found');
    filter = { provider: provider._id };
  } else {
    filter = { customer: req.user._id };
  }
  if (req.query.status) filter.status = req.query.status;
  const bookings = await Booking.find(filter).sort('-createdAt').populate(POPULATE);
  res.json({ bookings });
});

// PUT /api/bookings/:id/status
exports.updateStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const booking = await Booking.findById(req.params.id).populate('provider', 'user');
  if (!booking) throw new HttpError(404, 'Booking not found');

  let actor = null;
  if (req.user.role === 'provider' && String(booking.provider.user) === String(req.user._id)) actor = 'provider';
  else if (String(booking.customer) === String(req.user._id)) actor = 'customer';
  if (!actor) throw new HttpError(403, 'You are not part of this booking');

  const allowed = (TRANSITIONS[actor][booking.status] || []);
  if (!allowed.includes(status)) {
    throw new HttpError(400, `A ${actor} cannot change a "${booking.status}" booking to "${status}"`);
  }
  booking.status = status;
  await booking.save();
  await booking.populate(POPULATE);
  res.json({ booking });
});
