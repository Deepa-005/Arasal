const jwt = require('jsonwebtoken');
const User = require('../models/User');

const sign = (user) => jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

const pack = (u) => ({
  _id: u._id,
  name: u.name,
  email: u.email,
  role: u.role,
  zone: u.zone,
  score: u.score,
  points: u.points,
  resolvedCount: u.resolvedCount,
});

exports.register = async (req, res) => {
  try {
    const { name, email, password, role = 'citizen', zone, officerCode } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email and password are required' });
    }
    if (!['citizen', 'cleaner', 'officer'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }
    if (role === 'officer' && officerCode !== process.env.OFFICER_CODE) {
      return res.status(403).json({ message: 'Wrong officer code' });
    }
    if (role === 'cleaner' && !zone) {
      return res.status(400).json({ message: 'Cleaner must choose a working zone' });
    }
    if (await User.findOne({ email: email.toLowerCase() })) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const user = await User.create({
      name, email, password, role,
      zone: role === 'cleaner' ? zone : undefined,
    });
    res.status(201).json({ token: sign(user), user: pack(user) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: (email || '').toLowerCase() }).select('+password');
    if (!user || !(await user.matchPassword(password || ''))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    res.json({ token: sign(user), user: pack(user) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.me = (req, res) => res.json(pack(req.user));