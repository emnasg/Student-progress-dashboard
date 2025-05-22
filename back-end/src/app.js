const express = require('express');
const swaggerSetup = require('./swagger');
const cors = require('cors');
const { verifyAndRefreshToken } = require('./middleware/authMiddleware');
const app = express();

// Middleware
app.use(cors());
swaggerSetup(app);

app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));

app.use((req, res, next) => {
    if (req.path === '/login/userLogin') {
        return next();
    } else {
        return verifyAndRefreshToken(req, res, next);
    }
});

// Set up routes
const courseOfferingRoutes = require('./routes/courseOfferingRoutes');
const studentRoutes = require('./routes/studentRoutes');
const loginRoutes = require('./routes/loginRoutes');
const courseStudentRoutes = require('./routes/courseStudentRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const courseRoutes = require('./routes/courseRoutes');
const attendanceStatusRoutes = require('./routes/attendanceStatusRoutes');
const attendanceRoutes = require('./routes/attendanceRoutes');
const userRoutes = require('./routes/userRoutes');
const studentNoteRoutes = require('./routes/studentNoteRoutes');
const askAIRoutes = require('./routes/askAIRoutes')
const dbResetRoutes = require('./routes/dbResetRoutes');

//These are the controllers that are used in the routes
app.use('/login', loginRoutes);
app.use('/course-offerings', courseOfferingRoutes);
app.use('/course-students', courseStudentRoutes);
app.use('/students', studentRoutes);
app.use('/upload-csv', uploadRoutes);
app.use('/updated/upload-csv', uploadRoutes);
app.use('/courses', courseRoutes);
app.use('/attendanceStatus', attendanceStatusRoutes);
app.use('/attendance', attendanceRoutes);
app.use('/users', userRoutes);
app.use('/student-notes', studentNoteRoutes);
app.use('/grade-categories', require('./routes/gradeCategoryRoutes'));
app.use('/askAI', askAIRoutes);
app.use('/api', dbResetRoutes);

module.exports = app;