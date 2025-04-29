const express = require('express');
const app = express();

// Middleware for parsing JSON
app.use(express.json());

// Import and use routes
// const userRoutes = require('./routes/userRoutes');
// app.use('/users', userRoutes);

module.exports = app;