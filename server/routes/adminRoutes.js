const router = require('express').Router();
const ctrl = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin'));
router.get('/stats', ctrl.stats);
router.get('/users', ctrl.listUsers);
router.put('/users/:id/toggle', ctrl.toggleUser);
router.get('/providers', ctrl.listProviders);
router.put('/providers/:id/verify', ctrl.verifyProvider);
router.get('/bookings', ctrl.listBookings);

module.exports = router;
