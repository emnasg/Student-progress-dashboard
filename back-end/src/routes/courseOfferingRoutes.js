const express = require('express');
const router = express.Router();
const courseOfferingController = require('../controllers/courseOfferingController');

router.get('/', courseOfferingController.getAllCourseOfferings);
router.get('/:courseCode', courseOfferingController.getCourseOfferingById);
router.patch('/:courseOfferingCode/toggleArchived/', courseOfferingController.toggleArchiveCourseOffering);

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
 * /course-offerings/{courseOfferingCode}:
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


/**
 * @swagger
 * /course-offerings/{courseOfferingCode}/toggleArchived:
 *   patch:
 *     summary: Toggle archived state of course offering
 *     description: Toggles between true / false states on 'archived' field in course_offering
 *     tags: 
 *          - Course Offerings
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: courseOfferingCode
 *         schema:
 *           type: string
 *         required: true
 *         description: Course offering code to toggle
 *     responses:
 *       200:
 *         description: Course offering archive toggled successfully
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
 *                   example: Course offering archive toggled successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     course_offering_code:
 *                       type: string
 *                     course_code:
 *                       type: string
 *                     course_name:
 *                       type: string
 *                     date_added:
 *                       type: string
 *                       format: date-time
 *                     user_id:
 *                       type: integer
 *                     archived:
 *                       type: boolean
 *       404:
 *         description: Course offering not found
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
 *                       example: ARCHIVE_FAILED
 *                     message:
 *                       type: string
 *                       example: Course offering archive failed
 *                     details:
 *                       type: string
 *                       example: Resource not found
 *       500:
 *         description: Server error
 */

module.exports = router;