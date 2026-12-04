const mongoose = require('mongoose');
const pointSchema = require('./pointSchema');

const providerSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    headline: { type: String, trim: true, maxlength: 120 },
    bio: { type: String, trim: true, maxlength: 1000 },
    services: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Service' }],
    experience: { type: Number, min: 0, max: 60, default: 0 }, // years
    hourlyRate: { type: Number, min: 0, default: 0 }, // INR
    available: { type: Boolean, default: true },
    workingHours: { type: String, trim: true, default: 'Mon-Sat, 9am - 7pm' },
    city: { type: String, trim: true },
    address: { type: String, trim: true },
    photo: { type: String, trim: true }, // image URL (Cloudinary later)
    location: { type: pointSchema, default: undefined },
    verified: { type: Boolean, default: false },
    isListed: { type: Boolean, default: true }, // admin can hide a provider
    ratingAvg: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Enables "providers near me" searches ($geoNear).
providerSchema.index({ location: '2dsphere' });
providerSchema.index({ services: 1, ratingAvg: -1 });

module.exports = mongoose.model('Provider', providerSchema);
