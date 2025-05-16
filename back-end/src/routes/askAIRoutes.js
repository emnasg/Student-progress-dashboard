const express = require('express');
const router = express.Router();
const askAIController = require('../controllers/askAIController');

router.get('/student/:org_defined_id', askAIController.getStudentReport);
router.get('/course/:course_offering_code', askAIController.getCourseReport);
router.get('/:input', askAIController.getAIResponse);

/**
 * @swagger
 * /askAI/{input}:
 *   get:
 *     summary: Get a response from the AI based on user input
 *     description: |
 *       This endpoint sends a user-provided string to the AI model and returns a generated response.
 *       
 *       **Usage Notes:**
 *       - This endpoint requires a valid GEMINI_API_KEY in your environment variables to function
 *     tags:
 *       - AI Interaction
 *     parameters:
 *       - in: path
 *         name: input
 *         required: true
 *         schema:
 *           type: string
 *         description: >
 *           The input string to send to the AI.
 *     responses:
 *       200:
 *         description: AI successfully returned a response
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
 *                   example: AI Response successful.
 *                 data:
 *                   type: string
 *                   description: The AI's generated response
 *       400:
 *         description: Invalid or missing input string
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /askAI/student/{org_defined_id}:
 *   get:
 *     summary: Get a student-specific AI-generated report
 *     description: |
 *       This endpoint retrieves an AI-generated report for a specific student based on their organization-defined ID.
 *       
 *       **Usage Notes:**
 *       - The `org_defined_id` must be a valid identifier associated with a student.
 *       - This endpoint requires a valid GEMINI_API_KEY in your environment variables to function.
 *     tags:
 *       - AI Interaction
 *     parameters:
 *       - in: path
 *         name: org_defined_id
 *         required: true
 *         schema:
 *           type: string
 *         description: >
 *           The organization-defined ID for the student whose report is being requested.
 *     responses:
 *       200:
 *         description: AI successfully returned a student report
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
 *                   example: Student report retrieved successfully.
 *                 data:
 *                   type: object
 *                   description: The AI-generated student report
 *                   example:
 *                     studentName: John Doe
 *                     insights: "John has shown improvement in engagement and participation."
 *                     recommendations: "Encourage continued participation and assign collaborative projects."
 *       400:
 *         description: Invalid or missing org_defined_id
 *       500:
 *         description: Internal server error
 */

module.exports = router;