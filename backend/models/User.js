const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ['citizen', 'cleaner', 'officer'], default: 'citizen' },
    zone: { type: mongoose.Schema.Types.ObjectId, ref: 'Zone' }, // cleaner's working area
    score: { type: Number, default: 0 },        // cleaner performance score
    resolvedCount: { type: Number, default: 0 },
    points: { type: Number, default: 0 },       // citizen reward points
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.matchPassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

module.exports = mongoose.model('User', userSchema);