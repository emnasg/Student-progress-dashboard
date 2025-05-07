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

    // Fetch the student note by ID from the service
    const studentNote = await studentNoteService.getStudentNoteById(id);

    // Send a success response with the data
    sendSuccessResponse(res, studentNote, messages.STUDENT_NOTE.FETCH_SUCCESS, 200);
  } catch (error) {
    console.error('Error fetching student note by ID:', error);

    // Send an error response
    sendErrorResponse(res, messages.FETCH_FAILED, messages.STUDENT_NOTE.FETCH_FAILED, 500, { error: error.message });
  }
};

module.exports = {
  getAllStudentNotes,
  getStudentNoteById,
};