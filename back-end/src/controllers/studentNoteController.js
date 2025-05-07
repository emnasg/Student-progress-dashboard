const studentNoteService = require('../services/studentNoteService');
const { sendSuccessResponse, sendErrorResponse } = require('../helpers/responseHelper');
const messages = require('../helpers/messagesHelper');

const getAllStudentNotes = async (req, res) => {
  try {
    // Fetch all student notes from the service
    const studentNotes = await studentNoteService.getAllStudentNotes();

    // Send a success response with the data
    sendSuccessResponse(res, studentNotes, messages.STUDENT_NOTE.FETCH_SUCCESS, 200);
  } catch (error) {
    console.error('Error fetching student notes:', error);

    // Send an error response
    sendErrorResponse(res, messages.FETCH_FAILED, messages.STUDENT_NOTE.FETCH_FAILED, 500, { error: error.message });
  }
};

const getStudentNoteById = async (req, res) => {
  try {
    const id = req.params.noteId;
    console.log(typeof(req.params.noteId))

    // Fetch the student note by ID from the service
    const studentNote = await studentNoteService.getStudentNoteById(Number(id));

    // Send a success response with the data
    sendSuccessResponse(res, studentNote, messages.STUDENT_NOTE.FETCH_SUCCESS, 200);
  } catch (error) {
    console.error('Error fetching student note by ID:', error);

    // Send an error response
    sendErrorResponse(res, messages.FETCH_FAILED, messages.STUDENT_NOTE.FETCH_FAILED, 500, { error: error.message });
  }
};

const createStudentNote = async (req, res) => {
  try {
    const noteData = req.body; // Extract note data from request body

    // Call service to create the note
    const newNote = await studentNoteService.createNote(noteData);

    // Respond with created note and success message
    sendSuccessResponse(res, newNote, messages.STUDENT_NOTE.CREATE_SUCCESS, 201);
  } catch (error) {
    console.error('Error creating student note:', error);

    // Respond with error message
    sendErrorResponse(res, messages.CREATE_FAILED, messages.STUDENT_NOTE.CREATE_FAILED, 500, {
      error: error.message,
    });
  }
};

const deleteStudentNote = async (req, res) => {
  try {
    const id = parseInt(req.params.noteId); // Extract and parse note ID from URL params

    // Call service to delete the note
    await studentNoteService.deleteNote(id);

    // Respond with success (204 No Content)
    sendSuccessResponse(res, null, messages.STUDENT_NOTE.DELETE_SUCCESS, 204);
  } catch (error) {
    console.error('Error deleting student note:', error);

    // Respond with error message
    sendErrorResponse(res, messages.DELETE_FAILED, messages.STUDENT_NOTE.DELETE_FAILED, 500, {
      error: error.message,
    });
  }
};

const updateStudentNote = async (req, res) => {
  try {
    const noteId = parseInt(req.params.noteId); // Get note ID from URL
    const updatedData = req.body; // New data for the note

    const updatedNote = await studentNoteService.updateNote(noteId, updatedData);

    sendSuccessResponse(res, updatedNote, messages.STUDENT_NOTE.UPDATE_SUCCESS, 200);
  } catch (error) {
    console.error('Error updating student note:', error);
    sendErrorResponse(res, messages.UPDATE_FAILED, messages.STUDENT_NOTE.UPDATE_FAILED, 500, {
      error: error.message,
    });
  }
};

module.exports = {
  getAllStudentNotes,
  getStudentNoteById,
  createStudentNote,
  deleteStudentNote,
  updateStudentNote
};