const express = require('express');
const router = express.Router();
const appointmentController = require('../controllers/appointmentController');
const { authenticateToken } = require('../middleware/authMiddleware');

router.use(authenticateToken); // Protect all

router.post('/book', appointmentController.createAppointment);
router.get('/', appointmentController.getAppointments);

module.exports = router;
