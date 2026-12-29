const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['waste_overflow', 'bin_not_maintained', 'drain_blocked'],
      required: true,
    },
    description: { type: String, default: '' },
    photo: { type: String, default: '' },
    address: { type: String, default: '' },
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], required: true }, // [lng, lat]
    },
    zone: { type: mongoose.Schema.Types.ObjectId, ref: 'Zone' },

    // Saved when the complaint is created; used to compute priority
    factors: {
      schools: { type: Number, default: 0 },
      hospitals: { type: Number, default: 0 },
      population: { type: Number, default: 0 },
      floodRisk: { type: Number, default: 1 },
    },

    status: {
      type: String,
      enum: ['open', 'in_progress', 'resolved', 'verified'],
      default: 'open',
    },
    reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

    // Cleaner's proof
    afterPhoto: { type: String, default: '' },
    cleanerNote: { type: String, default: '' },
    resolvedAt: Date,
    verifiedAt: Date,
    pointsAwarded: { type: Number, default: 0 },
    officerNote: { type: String, default: '' },

    // Cleaner informs the higher official
    escalation: {
      note: String,
      by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      at: Date,
    },
  },
  { timestamps: true }
);
complaintSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Complaint', complaintSchema);