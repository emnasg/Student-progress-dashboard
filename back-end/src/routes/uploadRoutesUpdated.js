const express = require('express');
const multer = require('multer');
const { uploadCSVFiles, getUploadHistory, getOneUploadHistoryRecord } = require('../controllers/uploadController');
const { uploadCSVFile } = require('../controllers/uploadControllerUpdated');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() }); // Store file in memory

// Route to handle both single and multiple file uploads for attendance and grades CSVs
// router.post('/', upload.array('files', 10), uploadCSVFiles);
router.post('/', upload.array('files', 10), uploadCSVFile);

// Get upload history
// router.get('/history', getUploadHistory);
router.get('/history', getUploadHistory);

// Get one history record
// router.get('/history/:uploadId', getOneUploadHistoryRecord);
router.get('/history/:uploadId', getOneUploadHistoryRecord);

/**
 * @swagger
 * /updated/upload-csv:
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
 * /updated/upload-csv/history:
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

/**
 * @swagger
 * /updated/upload-csv/history/{uploadId}:
 *   get:
 *     summary: Retrieve a specific upload record by ID
 *     tags:
 *       - Upload
 *     parameters:
 *       - name: uploadId
 *         in: path
 *         description: The ID of the upload record to retrieve
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Upload record retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 statusCode:
 *                   type: integer
 *                   example: 200
 *                 message:
 *                   type: string
 *                   example: Upload record retrieved successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     upload_id:
 *                       type: integer
 *                       example: 14
 *                     file_name:
 *                       type: string
 *                       example: "WEBD55557788Student Progress DashboardCrocker,Michael_GradesExport_2025-04-27-12-10.csv"
 *                     faculty_user_id:
 *                       type: integer
 *                       example: 1
 *                     upload_date:
 *                       type: string
 *                       format: date-time
 *                       example: "2025-05-02T16:54:54.567Z"
 *                     status:
 *                       type: string
 *                       enum: [pending, completed, error]
 *                       example: "Completed"
 *                     record_count:
 *                       type: integer
 *                       example: 12
 *                     error_log:
 *                       type: string
 *                       nullable: true
 *                       example: null
 *                     date_added:
 *                       type: string
 *                       format: date-time
 *                       example: "2025-05-02T16:54:54.567Z"
 *       500:
 *         description: Failed to retrieve upload record
 */


module.exports = router;

