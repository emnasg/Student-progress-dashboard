const courseStudentService = require('../services/courseStudentService');
const { sendSuccessResponse, sendErrorResponse } = require('../helpers/responseHelper');
const messages = require('../helpers/messagesHelper');

const getCourseStudentById = async (req, res) => {
    try {
        const { enrollment_id } = req.params;
        const record = await courseStudentService.getCourseStudentById(enrollment_id);

        if (!record) {
            return sendErrorResponse(res, 'NOT_FOUND', messages.courseStudent.NOT_FOUND, 404);
        }

        sendSuccessResponse(res, record, messages.courseStudent.FETCH_SUCCESS, 200);
    } catch (error) {
        console.error('Error fetching course-student record:', error);
        sendErrorResponse(res, 'FETCH_FAILED', messages.courseStudent.FETCH_FAILED, 500, { error: error.message });
    }
};

module.exports = {
    getCourseStudentById,
};