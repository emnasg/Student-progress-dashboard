const express = require('express');
const router = express.Router();
const courseStudentController = require('../controllers/courseStudentController');

router.get('/:enrollment_id', courseStudentController.getCourseStudentById);

router.get('/student/:org_defined_id', courseStudentController.getOfferingsByStudent);
router.get('/course/:course_offering_code', courseStudentController.getStudentsByOffering);
router.get('/highestFinalGrade/:course_offering_code', courseStudentController.getHighestFinalGrade);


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

/**
 * @swagger
 * /course-students/student/{org_defined_id}:
 *   get:
 *     summary: Retrieve Course_Student records for a specific org_defined_id
 *     tags:
 *       - Course_Students
 *     parameters:
 *       - in: path
 *         name: org_defined_id
 *         required: true
 *         schema:
 *           type: string
 *         description: The org_defined_id of the student
 *     responses:
 *       200:
 *         description: Course_Student records found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 statusCode:
 *                   type: integer
 *                 message:
 *                   type: string
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       enrollment_id:
 *                         type: integer
 *                       org_defined_id:
 *                         type: string
 *                       course_offering_code:
 *                         type: string
 *                       calculated_final_grade:
 *                         type: number
 *                         format: float
 *                       date_added:
 *                         type: string
 *                         format: date-time
 *       404:
 *         description: Not Found
 *       500:
 *         description: Server Error
 */

/**
 * @swagger
 * /course-students/course/{course_offering_code}:
 *   get:
 *     summary: Retrieve Course_Student records for a specific course_offering_code
 *     tags:
 *       - Course_Students
 *     parameters:
 *       - in: path
 *         name: course_offering_code
 *         required: true
 *         schema:
 *           type: string
 *         description: The course_offering_code of the course
 *     responses:
 *       200:
 *         description: Course_Student records found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 statusCode:
 *                   type: integer
 *                 message:
 *                   type: string
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       enrollment_id:
 *                         type: integer
 *                       org_defined_id:
 *                         type: string
 *                       course_offering_code:
 *                         type: string
 *                       calculated_final_grade:
 *                         type: number
 *                         format: float
 *                       date_added:
 *                         type: string
 *                         format: date-time
 *       404:
 *         description: Not Found
 *       500:
 *         description: Server Error
 */

/**
 * @swagger
 * /course-students/highestFinalGrade/{course_offering_code}:
 *   get:
 *     summary: Retrieve the highest calculated_final_grade for a specific course_offering_code
 *     tags:
 *       - Course_Students
 *     parameters:
 *       - in: path
 *         name: course_offering_code
 *         required: true
 *         schema:
 *           type: string
 *         description: The course_offering_code of the course
 *     responses:
 *       200:
 *         description: Highest calculated_final_grade for a specific course offering
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 statusCode:
 *                   type: integer
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     course_offering_code:
 *                       type: string
 *                     highest_calculated_final_grade:
 *                       type: number
 *                       format: float
 *       404:
 *         description: Not Found
 *       500:
 *         description: Server Error
 */



module.exports = router;