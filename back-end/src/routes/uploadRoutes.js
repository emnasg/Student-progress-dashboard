const express = require('express');
const multer = require('multer');
const { uploadCSVFiles, getUploadHistory } = require('../controllers/uploadController');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() }); // Store file in memory

// Route to handle both single and multiple file uploads for attendance and grades CSVs
router.post('/', upload.array('files', 10), uploadCSVFiles);

// Get upload history
router.get('/history', getUploadHistory);

module.exports = router;