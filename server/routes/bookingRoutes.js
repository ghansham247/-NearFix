const router = require('express').Router();
const { createBooking, myBookings, updateStatus } = require('../controllers/bookingController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');

router.use(protect);
router.post(
  '/',
  authorize('customer'),
  validate({
    providerId: { required: true, type: 'string' },
    serviceId: { required: true, type: 'string' },
    scheduledAt: { required: true, type: 'date' },
    address: { required: true, type: 'string', maxLength: 300 },
    notes: { type: 'string', maxLength: 500 },
  }),
  createBooking
);
router.get('/my', authorize('customer', 'provider'), myBookings);
router.put(
  '/:id/status',
  authorize('customer', 'provider'),
  validate({ status: { required: true, oneOf: ['accepted', 'rejected', 'completed', 'cancelled'] } }),
  updateStatus
);

module.exports = router;
