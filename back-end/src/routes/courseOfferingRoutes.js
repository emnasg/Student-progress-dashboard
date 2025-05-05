const express = require('express');
const router = express.Router();
const courseOfferingController = require('../controllers/courseOfferingController');

router.get('/', courseOfferingController.getAllCourseOfferings);

router.patch('/:courseOfferingCode/archive/', courseOfferingController.archiveCourseOffering);

/**
 * @swagger
 * /course-offerings:
 *   get:
 *     summary: Retrieve a list of course offerings
 *     tags: 
 *          - Course Offerings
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
 * /course-offerings/{courseOfferingCode}/archive:
 *   patch:
 *     summary: Archive a course offering
 *     description: Marks a course offering as archived by setting its `archived` field to true.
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
 *         description: Course offering code to archive
 *     responses:
 *       200:
 *         description: Course offering archived successfully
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
 *                   example: Course offering archived successfully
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