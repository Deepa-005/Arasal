const router = require('express').Router();
const { createComplaint, getPriorityList, getMyComplaints } = require('../controllers/complaintController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/priority', getPriorityList); // public
router.get('/mine', protect, authorize('citizen'), getMyComplaints);
router.post('/', protect, authorize('citizen'), upload.single('photo'), createComplaint);

module.exports = router;