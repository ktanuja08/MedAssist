const cron = require('node-cron');
const Medication = require('../models/Medication');
const User = require('../models/User');
const { sendEmailReminder } = require('../services/notificationService');

const initReminderJob = () => {
  // Run every minute
  cron.schedule('* * * * *', async () => {
    console.log('Running reminder check...');
    
    try {
      const now = new Date();
      const currentHour = now.getHours();
      const currentMinutes = now.getMinutes();
      const totalCurrentMinutes = currentHour * 60 + currentMinutes;

      // Find all medications that are NOT taken yet
      const medications = await Medication.find({ taken: false }).populate('user');

      for (const med of medications) {
        if (!med.user || !med.user.notificationsEnabled) continue;

        const timeParts = (med.timing || '').trim().split(/\s+/);
        if (timeParts.length < 2) continue;

        const [hourStr, minuteStr] = timeParts[0].split(':');
        let hour = parseInt(hourStr);
        let minutes = minuteStr ? parseInt(minuteStr) : 0;
        const ampm = timeParts[1].toUpperCase();

        if (isNaN(hour)) continue;

        if (ampm === 'PM' && hour !== 12) hour += 12;
        if (ampm === 'AM' && hour === 12) hour = 0;
        
        const medTotalMinutes = hour * 60 + (isNaN(minutes) ? 0 : minutes);

        // Frequency Check
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const start = new Date(med.startDate || med.createdAt);
        start.setHours(0, 0, 0, 0);
        
        const diffTime = Math.abs(today - start);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        let shouldTakeToday = true;
        if (med.frequency === 'Alternate Days' && diffDays % 2 !== 0) {
          shouldTakeToday = false;
        }

        // If current time matches exactly AND it's the right day
        if (shouldTakeToday && totalCurrentMinutes === medTotalMinutes) {
          console.log(`Triggering notification for ${med.user.email} - ${med.medicineName}`);
          await sendEmailReminder(med.user, med);
        }
      }
    } catch (error) {
      console.error('Reminder Job Error:', error);
    }
  });
};

module.exports = initReminderJob;
