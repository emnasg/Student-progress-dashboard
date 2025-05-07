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



module.exports = router;