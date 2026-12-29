const Complaint = require('../models/Complaint');
const User = require('../models/User');
const { computeScore, levelOf } = require('../utils/priority');

// ?status=resolved | active | verified   or   ?escalated=true
exports.listComplaints = async (req, res) => {
  try {
    const filter = {};
    if (req.query.escalated === 'true') {
      filter['escalation.note'] = { $exists: true };
      filter.status = { $in: ['open', 'in_progress'] };
    } else if (req.query.status === 'active') {
      filter.status = { $in: ['open', 'in_progress'] };
    } else if (req.query.status) {
      filter.status = req.query.status;
    }

    const list = await Complaint.find(filter)
      .populate('zone', 'name')
      .populate('reportedBy', 'name')
      .populate('assignedTo', 'name')
      .populate('escalation.by', 'name')
      .sort({ createdAt: -1 })
      .lean();

    res.json(list.map((c) => ({ ...c, score: computeScore(c), level: levelOf(computeScore(c)) })));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.verify = async (req, res) => {
  try {
    const c = await Complaint.findById(req.params.id);
    if (!c || c.status !== 'resolved') {
      return res.status(400).json({ message: 'Only resolved complaints can be verified' });
    }
    c.status = 'verified';
    c.verifiedAt = new Date();
    await c.save();

    // Bonus for the cleaner and the citizen who reported
    if (c.assignedTo) await User.findByIdAndUpdate(c.assignedTo, { $inc: { score: 15 } });
    await User.findByIdAndUpdate(c.reportedBy, { $inc: { points: 20 } });
    res.json(c);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Proof not acceptable: send back to the cleaner and take the points back
exports.reject = async (req, res) => {
  try {
    const { note } = req.body;
    if (!note) return res.status(400).json({ message: 'Give a reason' });
    const c = await Complaint.findById(req.params.id);
    if (!c || c.status !== 'resolved') {
      return res.status(400).json({ message: 'Only resolved complaints can be rejected' });
    }
    if (c.assignedTo) {
      await User.findByIdAndUpdate(c.assignedTo, {
        $inc: { score: -c.pointsAwarded, resolvedCount: -1 },
      });
    }
    c.status = 'in_progress';
    c.officerNote = note;
    c.afterPhoto = '';
    c.pointsAwarded = 0;
    c.resolvedAt = undefined;
    await c.save();
    res.json(c);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.assign = async (req, res) => {
  try {
    const cleaner = await User.findOne({ _id: req.body.cleanerId, role: 'cleaner' });
    if (!cleaner) return res.status(400).json({ message: 'Cleaner not found' });
    const c = await Complaint.findById(req.params.id);
    if (!c) return res.status(404).json({ message: 'Complaint not found' });

    c.assignedTo = cleaner._id;
    c.status = 'in_progress';
    c.escalation = undefined; // officer has acted on the escalation
    await c.save();
    res.json(c);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.listCleaners = async (req, res) => {
  const cleaners = await User.find({ role: 'cleaner' }).populate('zone', 'name').select('name zone score');
  res.json(cleaners);
};