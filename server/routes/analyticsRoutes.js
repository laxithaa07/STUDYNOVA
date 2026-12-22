const express = require('express');
const { getDaily, getWeekly, getSubjects } = require('../controllers/analyticsController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/daily', getDaily);
router.get('/weekly', getWeekly);
router.get('/subjects', getSubjects);

module.exports = router;
