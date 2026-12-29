const Complaint = require('../models/Complaint');
const User = require('../models/User');
const { computeScore, levelOf } = require('../utils/priority');

// Tasks in the cleaner's zone, or assigned directly to the cleaner
exports.getTasks = async (req, res) => {
  try {
    const list = await Complaint.find({
      status: { $in: ['open', 'in_progress'] },
      $or: [{ assignedTo: req.user._id }, { zone: req.user.zone, assignedTo: null }],
    })
      .populate('zone', 'name')
      .populate('assignedTo', 'name')
      .lean();

    const tasks = list
      .map(({ reportedBy, ...c }) => {
        const score = computeScore(c);
        return { ...c, score, level: levelOf(score) };
      })
      .sort((a, b) => b.score - a.score);

    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.acceptTask = async (req, res) => {
  try {
    const c = await Complaint.findById(req.params.id);
    if (!c) return res.status(404).json({ message: 'Complaint not found' });
    if (c.status !== 'open') return res.status(400).json({ message: 'Task already taken' });
    if (c.assignedTo && String(c.assignedTo) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Assigned to another cleaner' });
    }
    c.assignedTo = req.user._id;
    c.status = 'in_progress';
    await c.save();
    res.json(c);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Cleaner marks cleaned + uploads proof photo
exports.resolveTask = async (req, res) => {
  try {
    const c = await Complaint.findById(req.params.id);
    if (!c) return res.status(404).json({ message: 'Complaint not found' });
    if (c.status !== 'in_progress' || String(c.assignedTo) !== String(req.user._id)) {
      return res.status(400).json({ message: 'Accept the task first' });
    }
    if (!req.file) return res.status(400).json({ message: 'Proof photo is required' });

    const hours = (Date.now() - new Date(c.createdAt)) / 36e5;
    let pts = 10 + Math.round(computeScore(c) / 10); // harder/urgent work = more points
    if (hours <= 24) pts += 10;                      // fast-response bonus

    c.status = 'resolved';
    c.afterPhoto = `/uploads/${req.file.filename}`;
    c.cleanerNote = req.body.note || '';
    c.resolvedAt = new Date();
    c.pointsAwarded = pts;
    await c.save();

    await User.findByIdAndUpdate(req.user._id, { $inc: { score: pts, resolvedCount: 1 } });
    res.json({ complaint: c, pointsAwarded: pts });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Cleaner informs the higher official (needs machinery, blocked access, etc.)
exports.escalate = async (req, res) => {
  try {
    const { note } = req.body;
    if (!note || !note.trim()) return res.status(400).json({ message: 'Write the problem' });
    const c = await Complaint.findById(req.params.id);
    if (!c) return res.status(404).json({ message: 'Complaint not found' });

    c.escalation = { note, by: req.user._id, at: new Date() };
    await c.save();
    res.json(c);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};