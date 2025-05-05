const express = require('express');
const router = express.Router();
const attendanceStatusController = require('../controllers/attendanceStatusController');

router.get('/', attendanceStatusController.getAllAttendanceStatuses);
router.get('/:attendanceStatusId', attendanceStatusController.getAttendanceStatus)

/**
 * @swagger
 * /attendanceStatus:
 *   get:
 *     summary: Retrieve a list of attendance statuses
 *     tags: 
 *          - Attendance Status
 *     responses:
 *       200:
 *         description: A list of attendance statuses
 *         security:
 *           - authentication: []
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   course_id:
 *                     type: integer
 *                   course_code:
 *                     type: string
 *                   course_name:
 *                     type: string
 *                   date_added:
 *                     type: string
 *                     format: date-time
 */

/**
 * @swagger
 * /attendanceStatus/{attendanceStatusId}:
 *   get:
 *     summary: Retrieve a specific attendance status
 *     tags:
 *       - Attendance Status
 *     parameters:
 *       - name: attendanceStatusId
 *         in: path
 *         required: true
 *         description: The ID of the attendance status to retrieve
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Attendance status fetched successfully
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
 *                   example: Attendance status(es) fetched successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     attendance_status_id:
 *                       type: integer
 *                       example: 1
 *                     status_code:
 *                       type: string
 *                       example: "P"
 *                     date_added:
 *                       type: string
 *                       format: date-time
 *                       example: "2025-05-05T16:23:46.908Z"
 *       404:
 *         description: Attendance status not found
 *       500:
 *         description: Failed to fetch attendance status
 */

module.exports = router;