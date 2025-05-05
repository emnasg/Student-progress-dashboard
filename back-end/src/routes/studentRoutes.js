const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');


router.get('/', studentController.getAllStudents);
router.get('/:id', studentController.getStudentById);


/**
 * @swagger
 * /students:
 *   get:
 *     summary: Retrieve a list of students
 *     tags:
 *       - Students
 *     responses:
 *       200:
 *         description: A list of students
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   student_id:
 *                     type: string
 *                   first_name:
 *                     type: string
 *                   last_name:
 *                     type: string
 *                   email:
 *                     type: string
 *                   date_of_birth:
 *                     type: string
 *                     format: date
 */

/**
 * @swagger
 * /students/{id}:
 *   get:
 *     summary: Retrieve a student by ID
 *     tags:
 *       - Students
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: The ID of the student
 *     responses:
 *       200:
 *         description: A single student
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 student_id:
 *                   type: string
 *                 first_name:
 *                   type: string
 *                 last_name:
 *                   type: string
 *                 email:
 *                   type: string
 *                 date_of_birth:
 *                   type: string
 *                   format: date
 *       404:
 *         description: Student not found
 */

/**
 * @swagger
 * /students/org/{org_defined_id}:
 *   get:
 *     summary: Retrieve a student by org_defined_id
 *     tags:
 *       - Students
 *     parameters:
 *       - in: path
 *         name: org_defined_id
 *         schema:
 *           type: integer
 *         required: true
 *         description: The org_defined_id of the student
 *     responses:
 *       200:
 *         description: Student retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 org_defined_id:
 *                   type: integer
 *                 first_name:
 *                   type: string
 *                 last_name:
 *                   type: string
 *                 date_added:
 *                   type: string
 *                   format: date-time
 *       404:
 *         description: Student not found
 *       500:
 *         description: Server error
 */

module.exports = router;