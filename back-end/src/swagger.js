const swaggerJSDoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

// Basic Swagger Definition
const swaggerDefinition = {
  openapi: '3.0.0',
  info: {
    title: 'Student Progress Tracker API',
    version: '1.0.0',
    description: 'API documentation for Student Progress Tracker Application',
  },
  servers: [
    {
      url: 'http://localhost:3000', // Update this with your server's URL
    },
  ],
};

// Options for the Swagger docs
const options = {
  swaggerDefinition,
  // Paths to files containing OpenAPI definitions
  apis: ['./src/routes/*.js'], // Adjust this as needed
};

// Initialize swagger-jsdoc
const swaggerSpec = swaggerJSDoc(options);

module.exports = (app) => {
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
};