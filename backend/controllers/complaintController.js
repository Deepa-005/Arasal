const Complaint = require('../models/Complaint');
const User = require('../models/User');
const { gatherFactors, computeScore, levelOf } = require('../utils/priority');

// Citizen creates a complaint (photo and/or text + location)
exports.createComplaint = async (req, res) => {
  try {
    const { type, description = '', address = '' } = req.body;
    const lat = parseFloat(req.body.lat);
    const lng = parseFloat(req.body.lng);

    if (!['waste_overflow', 'bin_not_maintained', 'drain_blocked'].includes(type)) {
      return res.status(400).json({ message: 'Choose a valid complaint type' });
    }
    if (isNaN(lat) || isNaN(lng)) {
      return res.status(400).json({ message: 'Location is required' });
    }
    if (!req.file && !description.trim()) {
      return res.status(400).json({ message: 'Add a photo or a text description' });
    }

    const { zone, factors } = await gatherFactors(lng, lat);

    const complaint = await Complaint.create({
      type, description, address,
      photo: req.file ? `/uploads/${req.file.filename}` : '',
      location: { type: 'Point', coordinates: [lng, lat] },
      zone, factors,
      reportedBy: req.user._id,
    });

    await User.findByIdAndUpdate(req.user._id, { $inc: { points: 10 } });
    res.status(201).json(complaint);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Public: uncleaned places sorted by priority. ?mode=flood for flood planning
exports.getPriorityList = async (req, res) => {
  try {
    const mode = req.query.mode === 'flood' ? 'flood' : 'normal';
    const filter = { status: { $in: ['open', 'in_progress'] } };
    if (req.query.zone) filter.zone = req.query.zone;

    const list = await Complaint.find(filter)
      .populate('zone', 'name floodRisk')
      .populate('assignedTo', 'name')
      .lean();

    const result = list
      .map(({ reportedBy, ...c }) => {
        const score = computeScore(c, mode);
        return { ...c, score, level: levelOf(score) };
      })
      .sort((a, b) => b.score - a.score);

    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Citizen's own complaints
exports.getMyComplaints = async (req, res) => {
  try {
    const list = await Complaint.find({ reportedBy: req.user._id })
      .populate('zone', 'name')
      .populate('assignedTo', 'name')
      .sort({ createdAt: -1 })
      .lean();
    res.json(list.map((c) => ({ ...c, score: computeScore(c), level: levelOf(computeScore(c)) })));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};