const express = require('express');
const router = express.Router();
const askAIController = require('../controllers/askAIController');

router.get('/student/:org_defined_id', askAIController.getStudentReport);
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
 *       Retrieves an AI-generated academic summary for a specific student, including grades, attendance, and other insights.
 *       
 *       **Usage Notes:**
 *       - `org_defined_id` must match a valid student identifier.
 *       - A valid `GEMINI_API_KEY` must be set in your environment variables.
 *     tags:
 *       - AI Interaction
 *     parameters:
 *       - in: path
 *         name: org_defined_id
 *         required: true
 *         schema:
 *           type: string
 *         description: The organization-defined ID for the student.
 *     responses:
 *       200:
 *         description: AI successfully returned a student report.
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
 *                   format: html
 *                   description: HTML report inside a `<section>` tag.
 *                   example: |
 *                     <section>
 *                       <h1>Student Grade and Attendance Summary</h1>
 *                       <section>
 *                         <h2>WEBD5555: Student Progress Dashboard</h2>
 *                         <p><b>Final Grade:</b> 39.96</p>
 *                         <p><b>Attendance:</b> 87.5% (14 presents, 2 absences)</p>
 *                         <h3>Details:</h3>
 *                         <ul>
 *                           <li>Final Grade is below 60% of the highest grade for the course (53.58).</li>
 *                         </ul>
 *                         <h3>Notes:</h3>
 *                         <ul>
 *                           <li>Student will be missing 3 days of class next week, and handing in all missing assignments on June 1st.</li>
 *                         </ul>
 *                       </section>
 *                     </section>
 *       400:
 *         description: Invalid or missing `org_defined_id`.
 *       500:
 *         description: Internal server error.
 */

module.exports = router;