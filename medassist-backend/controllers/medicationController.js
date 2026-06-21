const Medication = require('../models/Medication');
const {
  generateMedicationSchedule,
  extractFromImage,
} = require('../services/openaiService');
const { sendEmailReminder } = require('../services/notificationService');
const User = require('../models/User');

// Add medication
const addMedication = async (req, res) => {
  try {
    const medication = await Medication.create({
      ...req.body,
      user: req.user.id
    });

    res.status(201).json(medication);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Get all medications
const getMedications = async (req, res) => {
  try {
    const medications = await Medication.find({ user: req.user.id });

    res.json(medications);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Mark medication as taken
const markAsTaken = async (req, res) => {
  try {
    const medication = await Medication.findById(req.params.id);

    if (!medication) {
      return res.status(404).json({
        message: 'Medication not found',
      });
    }

    medication.taken = true;

    await medication.save();

    res.json(medication);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
// Generate AI medication schedule
const generateSchedule = async (req, res) => {
  try {
    const { prescriptionText } = req.body;

    const aiResponse = await generateMedicationSchedule(
      prescriptionText
    );

    res.json({
      schedule: aiResponse,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Upload prescription image and extract schedule
const uploadPrescription = async (req, res) => {
  try {
    console.log('[Upload] Received file:', req.file?.originalname, req.file?.mimetype, req.file?.size);
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    // Convert buffer to base64
    const base64Image = req.file.buffer.toString('base64');
    
    console.log('[Upload] Calling OpenAI Vision...');
    const aiResponse = await extractFromImage(base64Image, req.file.mimetype);
    console.log('[Upload] AI Response received');

    res.json({
      schedule: aiResponse,
    });
  } catch (error) {
    console.error('[Upload Error] Detailed Error:', error);
    res.status(500).json({
      message: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
};
// Check medication reminders
const checkReminders = async (req, res) => {
  try {
    const medications = await Medication.find({ user: req.user.id });
    const now = new Date();
    const currentHour = now.getHours();
    const currentMinutes = now.getMinutes();
    const totalCurrentMinutes = currentHour * 60 + currentMinutes;

    const updatedMedications = medications.map((med) => {
      const timing = med.timing || '';
      const timeParts = timing.trim().split(/\s+/);

      let medTotalMinutes = 0;
      let isValidTime = false;
      let hour = 0;
      let minutes = 0;

      if (timeParts.length >= 2) {
        const [hourStr, minuteStr] = timeParts[0].split(':');
        hour = parseInt(hourStr);
        minutes = minuteStr ? parseInt(minuteStr) : 0;
        const ampm = timeParts[1].toUpperCase();

        if (!isNaN(hour)) {
          // Convert to 24-hour format
          if (ampm === 'PM' && hour !== 12) hour += 12;
          if (ampm === 'AM' && hour === 12) hour = 0;
          
          medTotalMinutes = hour * 60 + minutes;
          isValidTime = true;
        }
      }

      // Status logic
      let nextReminderDate = new Date();
      nextReminderDate.setHours(0, 0, 0, 0);
      const timeDiff = totalCurrentMinutes - medTotalMinutes;

      if (med.taken) {
        med.status = 'taken';
        // If taken today, next one is tomorrow
        nextReminderDate.setDate(nextReminderDate.getDate() + 1);
      } else if (isValidTime) {
        if (timeDiff > 120) { // If more than 2 hours past, consider it "Next Day"
          med.status = 'upcoming';
          nextReminderDate.setDate(nextReminderDate.getDate() + 1);
        } else if (timeDiff > 30) {
          med.status = 'missed';
        } else if (Math.abs(timeDiff) <= 30) {
          med.status = 'due';
        } else {
          med.status = 'upcoming';
        }
      }

      // Set the next reminder time
      nextReminderDate.setHours(hour, minutes, 0, 0);
      
      // Formatting the next reminder string
      const options = { month: 'short', day: 'numeric' };
      const dateStr = nextReminderDate.toLocaleDateString('en-US', options);
      const isTomorrow = nextReminderDate.getDate() !== now.getDate();
      const dayLabel = isTomorrow ? 'Tomorrow' : 'Today';
      
      med.nextReminder = `${dayLabel}, ${dateStr} at ${timing}`;

      return med;
    });

    res.json(updatedMedications);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Trigger a demo notification for testing
const triggerDemoNotification = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Find the first medication to use for the demo
    const medication = await Medication.findOne({ user: req.user.id });
    
    if (!medication) {
      return res.status(400).json({ 
        message: 'No medications found. Please add a medication first to test notifications.' 
      });
    }

    const success = await sendEmailReminder(user, medication);

    if (success) {
      res.json({ message: 'Demo notification sent successfully!' });
    } else {
      res.status(500).json({ message: 'Failed to send demo notification.' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  addMedication,
  getMedications,
  markAsTaken,
  generateSchedule,
  uploadPrescription,
  checkReminders,
  triggerDemoNotification,
};