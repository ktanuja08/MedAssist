require('dotenv').config();

const express = require('express');
const cors = require('cors');

const connectDB = require('./config/db');

const medicationRoutes = require('./routes/medicationRoutes');
const initReminderJob = require('./jobs/reminderJob');

const app = express();

// Middleware
app.use(cors({
  origin: '*', // Allow all for MVP demo stability
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// Home Route
app.get('/', (req, res) => {
  res.send('MedAssist Backend Running');
});

// Global Logger for debugging
app.use((req, res, next) => {
  console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.url}`);
  next();
});

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/medications', require('./routes/medicationRoutes'));

// Start Server Function
const startServer = async () => {
  const PORT = process.env.PORT || 5000;
  
  console.log('Connecting to MongoDB...');
  try {
    // Connect Database
    await connectDB();
    
    // Start listening only after DB is connected
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 Server successfully running on port ${PORT}`);
      // Start background jobs
      initReminderJob();
    });
  } catch (error) {
    console.error('❌ CRITICAL: Failed to connect to MongoDB.');
    console.error('The server will not start without a database connection.');
    console.error('Error details:', error.message);
    process.exit(1); // Exit with error
  }
};

startServer();
