const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    category: { type: String, trim: true, default: 'Home Services' },
    description: { type: String, trim: true },
    icon: { type: String, default: '🛠️' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Service', serviceSchema);
