const express = require('express');
const router = express.Router();
const { uploadFile } = require('../controllers/uploadController.js');

router.post('/upload-csv', uploadFile);