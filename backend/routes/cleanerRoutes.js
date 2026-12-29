const router = require('express').Router();
const { getTasks, acceptTask, resolveTask, escalate } = require('../controllers/cleanerController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.use(protect, authorize('cleaner'));
router.get('/tasks', getTasks);
router.put('/tasks/:id/accept', acceptTask);
router.put('/tasks/:id/resolve', upload.single('afterPhoto'), resolveTask);
router.put('/tasks/:id/escalate', escalate);

module.exports = router;