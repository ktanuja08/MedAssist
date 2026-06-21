const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

/**
 * Generates an iCalendar (.ics) string for a medication reminder
 */
const generateICS = (medication) => {
  const now = new Date();
  const timestamp = now.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  
  // For MVP, we'll just set it to start now and last 15 mins
  const start = new Date();
  const end = new Date(start.getTime() + 15 * 60000);
  
  const dateToICS = (date) => date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//MedAssist AI//Medication Reminder//EN',
    'BEGIN:VEVENT',
    `UID:${medication._id}-${timestamp}`,
    `DTSTAMP:${timestamp}`,
    `DTSTART:${dateToICS(start)}`,
    `DTEND:${dateToICS(end)}`,
    `SUMMARY:Take Medication: ${medication.medicineName}`,
    `DESCRIPTION:Dosage: ${medication.dosage}\\nInstruction: ${medication.instruction || 'None'}`,
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');
};

/**
 * Sends an email reminder with a calendar attachment
 */
const sendEmailReminder = async (user, medication) => {
  const icsContent = generateICS(medication);

  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: user.email,
    subject: `🕒 Medication Reminder: ${medication.medicineName}`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: auto; border: 1px solid #e2e8f0; border-radius: 16px; padding: 24px;">
        <h2 style="color: #075985;">Medication Reminder</h2>
        <p>Hello ${user.name},</p>
        <p>It's time to take your medication:</p>
        <div style="background-color: #f8fafc; padding: 16px; border-radius: 12px; margin: 16px 0;">
          <h3 style="margin-top: 0;">${medication.medicineName}</h3>
          <p><strong>Dosage:</strong> ${medication.dosage}</p>
          <p><strong>Timing:</strong> ${medication.timing}</p>
          <p><strong>Instruction:</strong> ${medication.instruction || 'None'}</p>
        </div>
        <p>We've attached a calendar invite to this email so you can track this on your schedule.</p>
        <p style="color: #64748b; font-size: 14px;">Stay healthy,<br>MedAssist AI Team</p>
      </div>
    `,
    attachments: [
      {
        filename: 'medication-reminder.ics',
        content: icsContent,
        contentType: 'text/calendar; charset=utf-8; method=REQUEST',
      },
    ],
  };

  try {
    // If using placeholder credentials, mock the success for the demo
    if (process.env.SMTP_USER === 'test@ethereal.email' || !process.env.SMTP_USER) {
      console.log('--- MOCK EMAIL MODE ---');
      console.log(`To: ${user.email}`);
      console.log(`Subject: ${mailOptions.subject}`);
      console.log('-----------------------');
      return true;
    }

    await transporter.sendMail(mailOptions);
    console.log(`Email sent to ${user.email} for ${medication.medicineName}`);
    return true;
  } catch (error) {
    console.error('Email sending failed:', error);
    return false;
  }
};

module.exports = {
  sendEmailReminder,
};
