const express = require('express');
const router = express.Router();
const TicketController = require('../controllers/ticketController');
const { requireAuth, requireRole } = require('../middlewares/auth');

router.use(requireAuth);

router.get('/', TicketController.list);
router.get('/export/csv', TicketController.exportCSV);
router.get('/:id', TicketController.getDetail);
router.post('/', TicketController.create);
router.patch('/:id/status', TicketController.updateStatus);
router.patch('/:id/assign', requireRole('admin', 'tech'), TicketController.assign);
router.post('/:id/comments', TicketController.addComment);

module.exports = router;
