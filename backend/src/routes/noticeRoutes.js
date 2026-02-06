const express = require('express');
const router = express.Router();
const noticeController = require('../controllers/noticeController');
const { authenticateToken } = require('../middleware/authMiddleware');

router.use(authenticateToken);

router.post('/', noticeController.createNotice); // Admin/Faculty
router.get('/', noticeController.getNotices); // Authenticated

module.exports = router;
