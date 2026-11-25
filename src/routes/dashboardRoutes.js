const express = require('express');
const router = express.Router();
const DashboardController = require('../controllers/dashboardController');
const { requireAuth } = require('../middlewares/auth');

router.use(requireAuth);
router.get('/data', DashboardController.getDashboardData);

module.exports = router;
