const express = require('express');
const swaggerSetup = require('./swagger');

const app = express();

// Middleware
app.use(express.json());

swaggerSetup(app);

// Set up routes
const courseOfferingRoutes = require('./routes/courseOfferingRoutes');
const studentRoutes = require('./routes/studentRoutes');

app.use('/course-offerings', courseOfferingRoutes);
app.use('/students', studentRoutes);

module.exports = app;