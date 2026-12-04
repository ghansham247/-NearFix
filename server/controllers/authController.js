const User = require('../models/User');
const Provider = require('../models/Provider');
const HttpError = require('../utils/HttpError');
const asyncHandler = require('../utils/asyncHandler');
const { signToken, toPoint } = require('../utils/helpers');

const withProviderId = async (user) => {
  const json = user.toJSON();
  if (user.role === 'provider') {
    const p = await Provider.findOne({ user: user._id }).select('_id verified');
    json.providerId = p ? p._id : null;
    json.verified = p ? p.verified : false;
  }
  return json;
};

// POST /api/auth/register
exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, role = 'customer', phone, city, lat, lng } = req.body;
  if (role === 'admin') throw new HttpError(403, 'Admin accounts cannot be self-registered');
  if (await User.findOne({ email: String(email).toLowerCase() })) throw new HttpError(409, 'Email already registered');

  const user = await User.create({ name, email, password, role, phone, city, location: toPoint(lat, lng) });

  if (role === 'provider') {
    try {
      const { services, hourlyRate, experience, bio, headline, address } = req.body;
      await Provider.create({
        user: user._id,
        services: Array.isArray(services) ? services : [],
        hourlyRate,
        experience,
        bio,
        headline,
        city,
        address,
        location: toPoint(lat, lng),
      });
    } catch (err) {
      await User.findByIdAndDelete(user._id); // roll back so the email is not blocked
      throw err;
    }
  }

  res.status(201).json({ token: signToken(user._id), user: await withProviderId(user) });
});

// POST /api/auth/login
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: String(email).toLowerCase() }).select('+password');
  if (!user || !(await user.matchPassword(password))) throw new HttpError(401, 'Invalid email or password');
  if (!user.isActive) throw new HttpError(403, 'This account has been deactivated');
  res.json({ token: signToken(user._id), user: await withProviderId(user) });
});

// GET /api/auth/me
exports.me = asyncHandler(async (req, res) => {
  res.json({ user: await withProviderId(req.user) });
});
