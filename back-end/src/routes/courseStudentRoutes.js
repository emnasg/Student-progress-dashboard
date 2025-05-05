const express = require('express');
const router = express.Router();
const courseStudentController = require('../controllers/courseStudentController');

router.get('/:enrollment_id', courseStudentController.getCourseStudentById);


/**
 * @swagger
 * /course-students/{enrollment_id}:
 *   get:
 *     summary: Retrieve a Course_Student record by enrollment_id
 *     tags:
 *       - Course_Students
 *     parameters:
 *       - in: path
 *         name: enrollment_id
 *         required: true
 *         schema:
 *           type: integer
 *         description: The enrollment_id of the record
 *     responses:
 *       200:
 *         description: Course_Student record found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 enrollment_id:
 *                   type: integer
 *                 course_offering_code:
 *                   type: integer
 *       404:
 *         description: Not Found
 *       500:
 *         description: Server Error
 */

module.exports = router;