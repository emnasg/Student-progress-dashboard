const express = require('express');
const swaggerSetup = require('./swagger');
const cors = require('cors');

const app = express();

// Middleware
app.use(express.json());
app.use(cors());
swaggerSetup(app);

// Set up routes
const courseOfferingRoutes = require('./routes/courseOfferingRoutes');
const studentRoutes = require('./routes/studentRoutes');

app.use('/course-offerings', courseOfferingRoutes);
app.use('/students', studentRoutes);

module.exports = app;