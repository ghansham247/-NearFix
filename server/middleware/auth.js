const jwt = require('jsonwebtoken');
const User = require('../models/User');
const HttpError = require('../utils/HttpError');
const asyncHandler = require('../utils/asyncHandler');

// Authentication: verifies the JWT sent as "Authorization: Bearer <token>".
exports.protect = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) throw new HttpError(401, 'Not authorised: token missing');
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  const user = await User.findById(decoded.id);
  if (!user) throw new HttpError(401, 'Not authorised: user no longer exists');
  if (!user.isActive) throw new HttpError(403, 'This account has been deactivated');
  req.user = user;
  next();
});

// Role check: authorize('provider'), authorize('admin', 'provider'), ...
exports.authorize = (...roles) => (req, _res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return next(new HttpError(403, `Forbidden: requires role ${roles.join(' or ')}`));
  }
  next();
};
