const Booking = require('../models/Booking');
const Review = require('../models/Review');
const HttpError = require('../utils/HttpError');
const asyncHandler = require('../utils/asyncHandler');

// POST /api/reviews   (customer, completed booking, one review per booking)
exports.createReview = asyncHandler(async (req, res) => {
  const { bookingId, rating, comment } = req.body;
  const booking = await Booking.findById(bookingId);
  if (!booking) throw new HttpError(404, 'Booking not found');
  if (String(booking.customer) !== String(req.user._id)) throw new HttpError(403, 'You can only review your own bookings');
  if (booking.status !== 'completed') throw new HttpError(400, 'You can review a booking only after it is completed');
  if (booking.reviewed) throw new HttpError(409, 'You have already reviewed this booking');

  const review = await Review.create({
    booking: booking._id,
    customer: req.user._id,
    provider: booking.provider,
    rating,
    comment,
  });
  booking.reviewed = true;
  await booking.save();
  await Review.updateProviderRating(booking.provider);
  res.status(201).json({ review });
});
