const express = require('express');
const router = express.Router();
const ticketController = require('../controllers/ticketController');
const authMiddleware = require('../middleware/authMiddleware');

router.get('/', authMiddleware, ticketController.getAllTickets);
router.post('/', authMiddleware, ticketController.createTicket);
router.get('/stats/overview', authMiddleware, ticketController.getTicketStats);
router.get('/stats/top-agents', authMiddleware, ticketController.getTopAgents);
router.get('/:id', authMiddleware, ticketController.getTicketById);
router.get('/:id/comments', authMiddleware, ticketController.getComments);
router.post('/:id/comments', authMiddleware, ticketController.addComment);
router.patch('/:id', authMiddleware, ticketController.updateTicketStatus);
router.delete('/:id', authMiddleware, ticketController.deleteTicket);
router.patch('/:id/assign', authMiddleware, ticketController.updateTicketAssignment);

module.exports = router;
