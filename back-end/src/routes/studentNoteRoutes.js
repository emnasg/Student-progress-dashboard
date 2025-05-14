const express = require('express');
const router = express.Router();
const studentNoteController = require('../controllers/studentNoteController');

//Create new student note
router.post('/', studentNoteController.createStudentNote);

//get all student notes
router.get('/', studentNoteController.getAllStudentNotes);

//get student note by id    
router.get('/:noteId', studentNoteController.getStudentNoteById);

//Update student note by id
router.put('/:noteId', studentNoteController.updateStudentNote);

//delete student note by id
router.delete('/:noteId', studentNoteController.deleteStudentNote);

// Get all notes for a specific student by student_id
router.get('/student/:student_id', studentNoteController.getStudentNotesByStudentId);


/**
 * @swagger
 * /student-notes:
 *   get:
 *     summary: Retrieve a list of student notes
 *     tags:
 *       - Student Notes
 *     responses:
 *       200:
 *         description: A list of student notes
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   note_id:
 *                     type: string
 *                     description: The unique ID of the student note
 *                   student_id:
 *                     type: string
 *                     description: The ID of the student associated with the note
 *                   note:
 *                     type: string
 *                     description: The content of the student note
 *                   date_added:
 *                     type: string
 *                     format: date-time
 *                     description: The date the note was added
 */

/**
 * @swagger
 * /student-notes/{noteId}:
 *   get:
 *     summary: Retrieve a student note by ID
 *     tags:
 *       - Student Notes
 *     parameters:
 *       - in: path
 *         name: noteId
 *         required: true
 *         schema:
 *           type: string
 *         description: The ID of the student note
 *     responses:
 *       200:
 *         description: A single student note
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 note_id:
 *                   type: string
 *                   description: The unique ID of the student note
 *                 student_id:
 *                   type: string
 *                   description: The ID of the student associated with the note
 *                 note:
 *                   type: string
 *                   description: The content of the student note
 *                 date_added:
 *                   type: string
 *                   format: date-time
 *                   description: The date the note was added
 *       404:
 *         description: Student note not found
 *       500:
 *         description: Server error
 */

/**
 * @swagger
 * /student-notes:
 *   post:
 *     summary: Create a new student note
 *     tags:
 *       - Student Notes
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               student_id:
 *                 type: string
 *                 description: The ID of the student associated with the note
 *               note:
 *                 type: string
 *                 description: The content of the student note
 *     responses:
 *       201:
 *         description: Student note created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 note_id:
 *                   type: string
 *                 student_id:
 *                   type: string
 *                 note:
 *                   type: string
 *                 date_added:
 *                   type: string
 *                   format: date-time
 *       400:
 *         description: Invalid input
 *       500:
 *         description: Server error
 */

/**
 * @swagger
 * /student-notes/{noteId}:
 *   put:
 *     summary: Update a student note by ID
 *     tags:
 *       - Student Notes
 *     parameters:
 *       - in: path
 *         name: noteId
 *         required: true
 *         schema:
 *           type: string
 *         description: The ID of the student note to update
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               note:
 *                 type: string
 *                 description: The updated content of the student note
 *     responses:
 *       200:
 *         description: Student note updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 note_id:
 *                   type: string
 *                 student_id:
 *                   type: string
 *                 note:
 *                   type: string
 *                 date_added:
 *                   type: string
 *                   format: date-time
 *       404:
 *         description: Student note not found
 *       500:
 *         description: Server error
 */

/**
 * @swagger
 * /student-notes/{noteId}:
 *   delete:
 *     summary: Delete a student note by ID
 *     tags:
 *       - Student Notes
 *     parameters:
 *       - in: path
 *         name: noteId
 *         required: true
 *         schema:
 *           type: string
 *         description: The ID of the student note to delete
 *     responses:
 *       204:
 *         description: Student note deleted successfully
 *       404:
 *         description: Student note not found
 *       500:
 *         description: Server error
 */

/**
 * @swagger
 * /student-notes/student/{student_id}:
 *   get:
 *     summary: Retrieve all notes for a specific student
 *     tags:
 *       - Student Notes
 *     parameters:
 *       - in: path
 *         name: student_id
 *         required: true
 *         schema:
 *           type: string
 *         description: The ID of the student
 *     responses:
 *       200:
 *         description: A list of notes for the student
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   note_id:
 *                     type: string
 *                   student_id:
 *                     type: string
 *                   note:
 *                     type: string
 *                   date_added:
 *                     type: string
 *                     format: date-time
 *       404:
 *         description: No notes found for this student
 *       500:
 *         description: Server error
 */

module.exports = router;