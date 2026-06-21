const express = require('express');

const {
  addMedication,
  getMedications,
  markAsTaken,
  generateSchedule,
  uploadPrescription,
  checkReminders,
  triggerDemoNotification,
} = require('../controllers/medicationController');

const { protect } = require('../middleware/authMiddleware');
const multer = require('multer');

// Configure multer for memory storage
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
});

const router = express.Router();

// All medication routes are protected
router.use(protect);

// Add medication
router.post('/', addMedication);

// Get all medications
router.get('/', getMedications);

// Mark medication as taken
router.put('/:id/taken', markAsTaken);

// AI schedule generation (from text)
router.post('/generate-schedule', generateSchedule);

// AI schedule generation (from image)


// Reminder route
router.get('/reminders', checkReminders);

// Demo notification trigger
router.post('/trigger-demo', triggerDemoNotification);

module.exports = router;