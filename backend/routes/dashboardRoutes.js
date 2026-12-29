const router = require('express').Router();
const { stats, zoneSummary, leaderboard, zoneList } = require('../controllers/dashboardController');

router.get('/stats', stats);
router.get('/zones', zoneSummary);
router.get('/leaderboard', leaderboard);
router.get('/zone-list', zoneList);

module.exports = router;