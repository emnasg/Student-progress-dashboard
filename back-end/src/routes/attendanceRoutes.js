const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/attendanceController');

router.get('/:attendance_id', attendanceController.getAttendanceItemById);

/**
 * @swagger
 * /attendance/{attendance_id}:
 *   get:
 *     summary: Retrieve an Attendance_Item record by attendance_id
 *     tags:
 *       - Attendance
 *     parameters:
 *       - in: path
 *         name: attendance_id
 *         required: true
 *         schema:
 *           type: integer
 *         description: The attendance_id of the item
 *     responses:
 *       200:
 *         description: Attendance item retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 attendance_id:
 *                   type: integer
 *                 session_name:
 *                   type: string
 *                 status:
 *                   type: string
 *                 date_added:
 *                   type: string
 *                   format: date-time
 *       404:
 *         description: Not Found
 *       500:
 *         description: Server Error
 */

module.exports = router;