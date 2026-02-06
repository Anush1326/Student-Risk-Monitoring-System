const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Database
const { connectSQL, connectMongo, sequelize } = require('./config/db');

// Import Models to ensure they are registered with Sequelize
require('./models/sql');


// Connect to Databases
connectSQL();
connectMongo();

// Sync SQL Models (Dev only - use migrations in prod)
// Sync SQL Models (Dev only - use migrations in prod)
sequelize.sync().then(() => console.log('SQL Models Synced'));

// Routes
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');
const subjectRoutes = require('./routes/subjectRoutes');
const assignmentRoutes = require('./routes/assignmentRoutes');
const noticeRoutes = require('./routes/noticeRoutes');
const markRoutes = require('./routes/markRoutes');

// Services
const initCronJobs = require('./services/cronJobs');

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/subjects', subjectRoutes);
app.use('/api/assignments', assignmentRoutes);
app.use('/api/notices', noticeRoutes);
app.use('/api/marks', markRoutes);

// Init Cron Jobs
initCronJobs();

// Basic Route

// Basic Route
app.get('/', (req, res) => {
    res.send('Student Risk Monitor API is running');
});

// Global Error Handler
app.use((err, req, res, next) => {
    console.error('Unhandled Error:', err);
    res.status(500).json({ success: false, message: 'Internal Server Error', error: err.message });
});

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
