const router = require('express').Router();
const { listComplaints, verify, reject, assign, listCleaners } = require('../controllers/officerController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('officer'));
router.get('/complaints', listComplaints);
router.get('/cleaners', listCleaners);
router.put('/complaints/:id/verify', verify);
router.put('/complaints/:id/reject', reject);
router.put('/complaints/:id/assign', assign);

module.exports = router;