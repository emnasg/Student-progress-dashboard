const express = require('express');
const router = express.Router();
const { fetchCourseById } = require('../controllers/courseController');
const courseController = require('../controllers/courseController');
/**
 * @swagger
 * /courses:
 *   get:
 *     summary: Retrieve a list of courses
 *     tags:
 *       - Courses
 *     responses:
 *       200:
 *         description: A list of courses
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   course_id:
 *                     type: integer
 *                   course_name:
 *                     type: string
 *                   description:
 *                     type: string
 *                   credits:
 *                     type: integer
 *       500:
 *         description: Server error
 */

/**
 * @swagger
 * /courses/{id}:
 *   get:
 *     summary: Retrieve a course by ID
 *     description: Fetch details of a specific course using its ID.
 *     tags:
 *       - Courses
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The ID of the course to retrieve
 *     responses:
 *       200:
 *         description: Course details retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 course_id:
 *                   type: string
 *                 course_name:
 *                   type: string
 *                 description:
 *                   type: string
 *                 credits:
 *                   type: integer
 *                 instructor:
 *                   type: string
 *       404:
 *         description: Course not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: object
 *                   properties:
 *                     code:
 *                       type: string
 *                       example: COURSE_NOT_FOUND
 *                     message:
 *                       type: string
 *                       example: Course not found
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: Internal server error
 */
router.get('/', courseController.getAllCourses);
router.get('/:id', fetchCourseById);

module.exports = router;