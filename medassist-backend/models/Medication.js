const mongoose = require('mongoose');

const medicationSchema = new mongoose.Schema({
  medicineName: {
    type: String,
    required: true,
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },

  dosage: {
    type: String,
    required: true,
  },

  timing: {
    type: String,
    // optional: some medicines like syrups may not need a specific time
  },

  instruction: {
    type: String,
  },

  taken: {
    type: Boolean,
    default: false,
  },
  status: {
    type: String,
    default: 'upcoming',
  },
  frequency: {
    type: String,
    default: 'Daily', // Daily, Alternate Days, Mon/Wed/Fri, etc.
  },
  startDate: {
    type: Date,
    default: Date.now,
  },
  duration: {
    type: String,
    default: 'Ongoing',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Medication', medicationSchema);