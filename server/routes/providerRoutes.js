const router = require('express').Router();
const ctrl = require('../controllers/providerController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');

router.get('/', ctrl.searchProviders);
// "me" routes must be declared before "/:id"
router.get('/me/profile', protect, authorize('provider'), ctrl.getMyProfile);
router.put(
  '/me/profile',
  protect,
  authorize('provider'),
  validate({
    hourlyRate: { type: 'number', min: 0 },
    experience: { type: 'number', min: 0, max: 60 },
    headline: { type: 'string', maxLength: 120 },
    bio: { type: 'string', maxLength: 1000 },
  }),
  ctrl.updateMyProfile
);
router.get('/:id', ctrl.getProvider);

module.exports = router;
