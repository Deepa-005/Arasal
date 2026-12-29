const Complaint = require('../models/Complaint');
const Zone = require('../models/Zone');
const User = require('../models/User');

exports.stats = async (req, res) => {
  try {
    const [open, inProgress, resolved, verified] = await Promise.all(
      ['open', 'in_progress', 'resolved', 'verified'].map((s) => Complaint.countDocuments({ status: s }))
    );
    const done = await Complaint.find({
      status: { $in: ['resolved', 'verified'] },
      resolvedAt: { $ne: null },
    }).select('createdAt resolvedAt').lean();

    const totalMs = done.reduce((sum, c) => sum + (new Date(c.resolvedAt) - new Date(c.createdAt)), 0);
    const avgResolutionHours = done.length ? Math.round((totalMs / done.length / 36e5) * 10) / 10 : 0;

    res.json({ open, inProgress, resolved, verified, avgResolutionHours });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Zone-wise uncleaned status + flood impact index (higher = act first during floods)
exports.zoneSummary = async (req, res) => {
  try {
    const zones = await Zone.find().lean();
    const pending = await Complaint.find({ status: { $in: ['open', 'in_progress'] } })
      .select('type zone').lean();

    const rows = zones.map((z) => {
      const mine = pending.filter((c) => String(c.zone) === String(z._id));
      const drains = mine.filter((c) => c.type === 'drain_blocked').length;
      return {
        _id: z._id,
        name: z.name,
        population: z.population,
        floodRisk: z.floodRisk,
        pending: mine.length,
        blockedDrains: drains,
        floodIndex: z.floodRisk * (mine.length + drains * 2),
      };
    });
    rows.sort((a, b) => b.floodIndex - a.floodIndex);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.leaderboard = async (req, res) => {
  try {
    const cleaners = await User.find({ role: 'cleaner' })
      .populate('zone', 'name')
      .sort({ score: -1 }).limit(10)
      .select('name score resolvedCount zone');
    const citizens = await User.find({ role: 'citizen' })
      .sort({ points: -1 }).limit(10)
      .select('name points');
    res.json({ cleaners, citizens });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.zoneList = async (req, res) => {
  res.json(await Zone.find().select('name').sort('name'));
};