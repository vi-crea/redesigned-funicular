const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/authController');

router.post('/login', AuthController.login);
router.get('/logout', AuthController.logout);
router.get('/demo-switch/:role', AuthController.demoSwitch);
router.get('/me', AuthController.getCurrentUser);

module.exports = router;
