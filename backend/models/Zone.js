const mongoose = require('mongoose');

// A zone = ward / locality. Used for population and flood-risk priority.
const zoneSchema = new mongoose.Schema({
  name: { type: String, required: true },
  population: { type: Number, default: 0 },
  floodRisk: { type: Number, min: 1, max: 5, default: 1 }, // 5 = most flood-prone
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], required: true }, // [lng, lat]
  },
});
zoneSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Zone', zoneSchema);