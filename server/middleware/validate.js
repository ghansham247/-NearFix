const HttpError = require('../utils/HttpError');

// Tiny declarative validator for req.body.
// validate({ email: { required: true, type: 'email' }, rating: { type: 'number', min: 1, max: 5 } })
module.exports = (rules) => (req, _res, next) => {
  const errors = [];
  for (const [field, r] of Object.entries(rules)) {
    let v = req.body[field];
    const empty = v === undefined || v === null || (typeof v === 'string' && v.trim() === '');
    if (empty) {
      if (r.required) errors.push(`${field} is required`);
      continue;
    }
    if (typeof v === 'string') {
      v = v.trim();
      req.body[field] = v;
    }
    if (r.type === 'string' || r.type === 'email') {
      if (typeof v !== 'string') {
        errors.push(`${field} must be text`);
        continue;
      }
      if (r.type === 'email' && !/^\S+@\S+\.\S+$/.test(v)) errors.push(`${field} must be a valid email`);
      if (r.minLength && v.length < r.minLength) errors.push(`${field} must be at least ${r.minLength} characters`);
      if (r.maxLength && v.length > r.maxLength) errors.push(`${field} must be at most ${r.maxLength} characters`);
    }
    if (r.type === 'number') {
      const n = Number(v);
      if (Number.isNaN(n)) errors.push(`${field} must be a number`);
      else {
        if (r.min !== undefined && n < r.min) errors.push(`${field} must be >= ${r.min}`);
        if (r.max !== undefined && n > r.max) errors.push(`${field} must be <= ${r.max}`);
        req.body[field] = n;
      }
    }
    if (r.type === 'date' && Number.isNaN(Date.parse(v))) errors.push(`${field} must be a valid date`);
    if (r.oneOf && !r.oneOf.includes(v)) errors.push(`${field} must be one of: ${r.oneOf.join(', ')}`);
  }
  if (errors.length) return next(new HttpError(400, errors.join('. '), errors));
  next();
};
