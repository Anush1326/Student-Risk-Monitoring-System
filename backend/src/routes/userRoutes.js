const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticateToken, authorizeRole } = require('../middleware/authMiddleware'); // Verify path
const multer = require('multer');
const upload = multer({ dest: 'uploads/' });

// Protect all routes
router.use(authenticateToken);

router.get('/all', userController.getUsers);
router.get('/students', userController.getStudents);
router.post('/attendance', authorizeRole(['admin', 'staff', 'faculty']), userController.updateAttendance);
router.post('/import', upload.single('file'), userController.importStudents);
router.post('/batch-update', userController.batchUpdateUsers);
router.post('/alert', userController.sendManualAlert);
router.post('/create-student', userController.createStudent);
router.post('/add', authorizeRole(['admin']), userController.addUser);
router.put('/:id', userController.updateUser);
router.delete('/:id', userController.deleteUser);

router.get('/my-students', authorizeRole(['faculty']), userController.getFacultyStudents);

module.exports = router;
