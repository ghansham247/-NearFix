const router = require('express').Router();
const { createReview } = require('../controllers/reviewController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');

router.post(
  '/',
  protect,
  authorize('customer'),
  validate({
    bookingId: { required: true, type: 'string' },
    rating: { required: true, type: 'number', min: 1, max: 5 },
    comment: { type: 'string', maxLength: 600 },
  }),
  createReview
);

module.exports = router;
