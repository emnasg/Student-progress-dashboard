const express = require('express');
const router = express.Router();
const askAIController = require('../controllers/askAIController');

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


module.exports = router;