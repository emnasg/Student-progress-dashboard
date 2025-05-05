const express = require('express');
const router = express.Router();
const courseOfferingController = require('../controllers/courseOfferingController');

router.get('/', courseOfferingController.getAllCourseOfferings);
router.get('/getCourseOfferingById/{id}', courseOfferingController.getAllCourseOfferings);






/**
 * @swagger
 * /course-offerings:
 *   get:
 *     summary: Retrieve a list of course offerings
 *     tags:
 *       - Course Offerings
 *     responses:
 *       200:
 *         description: A list of course offerings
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


/**
 * @swagger
 * /course-offerings/{id}:
 *   get:
 *     summary: Retrieve course offerings by ID
 *     tags:
 *       - Course Offerings
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The ID of the course offering
 *     responses:
 *       200:
 *         description: A list of course offerings for the given ID
 *         security:
 *           - BearerAuth: []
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
 *       404:
 *         description: No course offerings found for the given ID
 */

module.exports = router;