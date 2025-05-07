const express = require('express');
const router = express.Router();
const gradeCategoryController = require('../controllers/GradeCategoryController');

/**
 * @swagger
 * /grade-categories:
 *   get:
 *     summary: Get all grade categories
 *     description: Fetches all grade categories from the database.
 *     tags:
 *       - Grade Categories
 *     responses:
 *       200:
 *         description: A list of grade categories.
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                     description: The ID of the grade category.
 *                   name:
 *                     type: string
 *                     description: The name of the grade category.
 *                   courseId:
 *                     type: integer
 *                     description: The ID of the associated course.
 *                   archived:
 *                     type: boolean
 *                     description: Indicates if the grade category is archived.
 *       500:
 *         description: Failed to fetch grade categories.
 */
router.get('/', gradeCategoryController.getAllGradeCategory);

/**
 * @swagger
 * /grade-categories/{gradeCategoryId}:
 *   get:
 *     summary: Get a grade category by ID
 *     description: Fetches a specific grade category by its ID.
 *     tags:
 *       - Grade Categories
 *     parameters:
 *       - in: path
 *         name: gradeCategoryId
 *         required: true
 *         schema:
 *           type: integer
 *         description: The ID of the grade category to fetch.
 *     responses:
 *       200:
 *         description: The grade category details.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: integer
 *                   description: The ID of the grade category.
 *                 name:
 *                   type: string
 *                   description: The name of the grade category.
 *                 courseId:
 *                   type: integer
 *                   description: The ID of the associated course.
 *                 archived:
 *                   type: boolean
 *                   description: Indicates if the grade category is archived.
 *                 category:
 *                   type: object
 *                   description: The related category details.
 *                   properties:
 *                     id:
 *                       type: integer
 *                       description: The ID of the related category.
 *                     name:
 *                       type: string
 *                       description: The name of the related category.
 *       404:
 *         description: Grade category not found.
 *       500:
 *         description: Failed to fetch grade category by ID.
 */
router.get('/:gradeCategoryId', gradeCategoryController.getGradeCategoryById);

module.exports = router;