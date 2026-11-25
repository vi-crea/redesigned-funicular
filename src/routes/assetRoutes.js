const express = require('express');
const router = express.Router();
const AssetController = require('../controllers/assetController');
const { requireAuth, requireRole } = require('../middlewares/auth');

router.use(requireAuth);

router.get('/', AssetController.list);
router.get('/:id', AssetController.getDetail);
router.post('/', requireRole('admin', 'tech'), AssetController.create);
router.put('/:id', requireRole('admin', 'tech'), AssetController.update);
router.delete('/:id', requireRole('admin'), AssetController.delete);

module.exports = router;
