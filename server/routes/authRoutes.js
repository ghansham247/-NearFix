const router = require('express').Router();
const { register, login, me } = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');

router.post(
  '/register',
  validate({
    name: { required: true, type: 'string', maxLength: 80 },
    email: { required: true, type: 'email' },
    password: { required: true, type: 'string', minLength: 6 },
    role: { oneOf: ['customer', 'provider'] },
    hourlyRate: { type: 'number', min: 0 },
    experience: { type: 'number', min: 0, max: 60 },
  }),
  register
);
router.post('/login', validate({ email: { required: true, type: 'email' }, password: { required: true, type: 'string' } }), login);
router.get('/me', protect, me);

module.exports = router;
