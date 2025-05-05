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
 *     summary: Retrieve a specific attendance status by attendance_status_id
 *     tags: 
 *          - Attendance Status
 *     responses:
 *       200:
 *         description: A list of courses
 *         security:
 *           - authentication: []
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   course_offering_code:
 *                     type: string
 *                   course_code:
 *                     type: string
 *                   course_name:
 *                     type: string
 *                   date_added:
 *                     type: string
 *                     format: date-time
 *                   archived:
 *                     type: boolean
 *                   user_id:
 *                     type: integer
 */

module.exports = router;