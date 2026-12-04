const jwt = require('jsonwebtoken');

exports.signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

exports.escapeRegex = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

exports.slugify = (s) =>
  String(s).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

// Returns a GeoJSON Point ([lng, lat]) or undefined when the input is not valid.
exports.toPoint = (lat, lng) => {
  if (lat === undefined || lng === undefined || lat === '' || lng === '' || lat === null || lng === null) return undefined;
  const la = Number(lat);
  const ln = Number(lng);
  if (Number.isNaN(la) || Number.isNaN(ln) || la < -90 || la > 90 || ln < -180 || ln > 180) return undefined;
  return { type: 'Point', coordinates: [ln, la] };
};
