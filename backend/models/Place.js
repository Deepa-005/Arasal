const mongoose = require('mongoose');

// Sensitive places (schools, hospitals) that raise complaint priority
const placeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, enum: ['school', 'hospital'], required: true },
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], required: true }, // [lng, lat]
  },
});
placeSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Place', placeSchema);