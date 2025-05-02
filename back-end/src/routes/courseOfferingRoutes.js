const express = require('express');
const router = express.Router();
const courseOfferingController = require('../controllers/courseOfferingController');

router.get('/', courseOfferingController.getAllCourseOfferings);

router.patch('/archive/:id', courseOfferingController.archiveCourseOffering);

/**
 * @swagger
 * /course-offerings:
 *   get:
 *     summary: Retrieve a list of course offerings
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

module.exports = router;