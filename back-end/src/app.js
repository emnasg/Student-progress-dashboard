const express = require('express');
const swaggerSetup = require('./swagger');

const app = express();

// Middleware setup
app.use(express.json());

// Setup Swagger
swaggerSetup(app);

// Middleware for parsing JSON
app.use(express.json());

// Import and use routes
// const userRoutes = require('./routes/userRoutes');
// app.use('/users', userRoutes);

module.exports = app;