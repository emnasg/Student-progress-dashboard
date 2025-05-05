const studentService = require('../services/studentService');
const { sendSuccessResponse, sendErrorResponse } = require('../helpers/responseHelper');
const messages = require('../helpers/messagesHelper');

const getAllStudents = async (req, res) => {
  try {
    const students = await studentService.getAllStudents();
    sendSuccessResponse(res, students, messages.STUDENT.FETCH_SUCCESS, 200);
  } catch (error) {
    console.error('Error fetching students:', error);
    sendErrorResponse(res, messages.FETCH_FAILED, messages.STUDENT.FETCH_FAILED, 500, { error: error.message });
  }
};

const getStudentById = async (req, res) => {
  try {
    const id = Number(req.params.id);
    console.log("🚀 ~ getStudentById ~ id TYPE:", typeof(id))
    const student = await studentService.getStudentById(id);

    sendSuccessResponse(res, student, messages.STUDENT.FETCH_SUCCESS, 200);
  } catch (error) {
    console.error('Error fetching student by ID:', error);
    sendErrorResponse(res, messages.FETCH_FAILED, messages.STUDENT.FETCH_FAILED, 500, { error: error.message });
  }
};

const getStudentByOrgId = async (req, res) => {
  try {
    const { org_defined_id } = req.params;
    const student = await studentService.getStudentByOrgId(org_defined_id);

    if (!student) {
      return sendErrorResponse(res, 'NOT_FOUND', messages.STUDENT.NOT_FOUND, 404);
    }

    sendSuccessResponse(res, student, messages.STUDENT.FETCH_SUCCESS, 200);
  } catch (error) {
    console.error('Error fetching student by org_defined_id:', error);
    sendErrorResponse(res, 'FETCH_FAILED', messages.STUDENT.FETCH_FAILED, 500, { error: error.message });
  }
};



module.exports = {
  getAllStudents,
  getStudentById,
  getStudentByOrgId,
};