const express = require('express');
const swaggerSetup = require('./swagger');
const cors = require('cors');
const {verifyAndRefreshToken} = require('./middleware/authMiddleware');

const app = express();

// Middleware
app.use(express.json());
app.use(cors());
swaggerSetup(app);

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
const courseRoutes = require('./routes/courseRouter')
const uploadRoutes = require('./routes/uploadRoutes');
const attendanceStatusRoutes = require('./routes/attendanceStatusRoutes')

//These are the controllers that are used in the routes
app.use('/login', loginRoutes);
app.use('/course-offerings', courseOfferingRoutes);
app.use('/students', studentRoutes);
app.use('/upload-csv', uploadRoutes);
app.use('/courses', courseRoutes);
app.use('/attendanceStatus', attendanceStatusRoutes);

module.exports = app;