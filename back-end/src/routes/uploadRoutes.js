const express = require('express');
const multer = require('multer');
const { uploadCSVFiles, getUploadHistory } = require('../controllers/uploadController');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() }); // Store file in memory

// Route to handle both single and multiple file uploads for attendance and grades CSVs
router.post('/', upload.array('files', 10), uploadCSVFiles);

// Get upload history
router.get('/history', getUploadHistory);

/**
 * @swagger
 * /upload-csv:
 *   post:
 *     summary: Upload attendance and grades CSV files
 *     tags:
 *       - Upload
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               files:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       200:
 *         description: Upload complete
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 totalFiles:
 *                   type: integer
 *                 successfulUploads:
 *                   type: integer
 *                 failedUploads:
 *                   type: integer
 *                 results:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       fileName:
 *                         type: string
 *                       type:
 *                         type: string
 *                         example: attendance
 *                       data:
 *                         type: object
 *                       recordCount:
 *                         type: integer
 *                       uploadId:
 *                         type: integer
 *                       error:
 *                         type: string
 *                         nullable: true
 *       400:
 *         description: No files uploaded
 *       500:
 *         description: Upload failed due to server error
 */

/**
 * @swagger
 * /upload-csv/history:
 *   get:
 *     summary: Retrieve upload history
 *     tags:
 *       - Upload
 *     responses:
 *       200:
 *         description: Upload history retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   upload_id:
 *                     type: integer
 *                   file_name:
 *                     type: string
 *                   faculty_user_id:
 *                     type: integer
 *                   upload_date:
 *                     type: string
 *                     format: date-time
 *                   status:
 *                     type: string
 *                     enum: [pending, completed, error]
 *                   record_count:
 *                     type: integer
 *                     nullable: true
 *                   error_log:
 *                     type: string
 *                     nullable: true
 *                   date_added:
 *                     type: string
 *                     format: date-time
 *       500:
 *         description: Failed to retrieve upload history
 */



module.exports = router;

