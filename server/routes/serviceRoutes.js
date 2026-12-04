const router = require('express').Router();
const { listServices, createService, updateService, deleteService } = require('../controllers/serviceController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');

router.get('/', listServices);
router.post('/', protect, authorize('admin'), validate({ name: { required: true, type: 'string', maxLength: 60 } }), createService);
router.put('/:id', protect, authorize('admin'), updateService);
router.delete('/:id', protect, authorize('admin'), deleteService);

module.exports = router;
