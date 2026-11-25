const express = require('express');
const router = express.Router();
const UserController = require('../controllers/userController');
const { requireAuth, requireRole } = require('../middlewares/auth');

router.use(requireAuth);
router.use(requireRole('admin'));

router.get('/', UserController.list);
router.post('/', UserController.create);
router.put('/:id', UserController.update);

module.exports = router;
