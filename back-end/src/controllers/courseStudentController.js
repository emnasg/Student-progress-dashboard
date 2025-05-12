const courseStudentService = require('../services/courseStudentService');
const { sendSuccessResponse, sendErrorResponse } = require('../helpers/responseHelper');
const messages = require('../helpers/messagesHelper');

const getCourseStudentById = async (req, res) => {
    try {
        const { enrollment_id } = req.params;
        const record = await courseStudentService.getCourseStudentById(enrollment_id);

        if (!record) {
            return sendErrorResponse(res, 'NOT_FOUND', messages.COURSE_STUDENT.NOT_FOUND, 404);
        }

        sendSuccessResponse(res, { data: record }, messages.COURSE_STUDENT.FETCH_SUCCESS, 200);
    } catch (error) {
        console.error('Error fetching course-student record:', error);
        sendErrorResponse(res, 'FETCH_FAILED', messages.COURSE_STUDENT.FETCH_FAILED, 500, { error: error.message });
    }
};

const getOfferingsByStudent = async (req, res) => {
    try {
        const { org_defined_id } = req.params;
        const records = await courseStudentService.getOfferingsByStudent(org_defined_id);

        if (!records || records.length == 0) {
            return sendErrorResponse(res, 'NOT_FOUND', messages.COURSE_STUDENT.NOT_FOUND, 404);
        }

        sendSuccessResponse(res, { data: records }, messages.COURSE_STUDENT.FETCH_SUCCESS, 200);
    } catch (error) {
        console.error('Error fetching course-student record:', error);
        sendErrorResponse(res, 'FETCH_FAILED', messages.COURSE_STUDENT.FETCH_FAILED, 500, { error: error.message });
    }
};

const getStudentsByOffering = async (req, res) => {
    try {
        const { course_offering_code } = req.params;
        const records = await courseStudentService.getStudentsByOffering(course_offering_code);

        if (!records || records.length == 0) {
            return sendErrorResponse(res, 'NOT_FOUND', messages.COURSE_STUDENT.NOT_FOUND, 404);
        }

        sendSuccessResponse(res, { data: records }, messages.COURSE_STUDENT.FETCH_SUCCESS, 200);
    } catch (error) {
        console.error('Error fetching course-student record:', error);
        sendErrorResponse(res, 'FETCH_FAILED', messages.COURSE_STUDENT.FETCH_FAILED, 500, { error: error.message });
    }
};

const getHighestFinalGrade = async (req, res) => {
    try {
        const { course_offering_code } = req.params;
        const record = await courseStudentService.getHighestFinalGrade(course_offering_code);

        if (!record || record.length == 0) {
            return sendErrorResponse(res, 'NOT_FOUND', messages.COURSE_STUDENT.NOT_FOUND, 404);
        }

        sendSuccessResponse(res, record, messages.COURSE_STUDENT.FETCH_SUCCESS, 200);
    } catch (error) {
        console.error('Error fetching course-student record:', error);
        sendErrorResponse(res, 'FETCH_FAILED', messages.COURSE_STUDENT.FETCH_FAILED, 500, { error: error.message });
    }
};

const getHighestFinalGrade = async (req, res) => {
    try {
        const { course_offering_code } = req.params;
        const record = await courseStudentService.getHighestFinalGrade(course_offering_code);

        if (!record || record.length == 0) {
            return sendErrorResponse(res, 'NOT_FOUND', messages.COURSE_STUDENT.NOT_FOUND, 404);
        }

        sendSuccessResponse(res, record, messages.COURSE_STUDENT.FETCH_SUCCESS, 200);
    } catch (error) {
        console.error('Error fetching course-student record:', error);
        sendErrorResponse(res, 'FETCH_FAILED', messages.COURSE_STUDENT.FETCH_FAILED, 500, { error: error.message });
    }
};

const getHighestFinalGrade = async (req, res) => {
    try {
        const { course_offering_code } = req.params;
        const record = await courseStudentService.getHighestFinalGrade(course_offering_code);

        if (!record || record.length == 0) {
            return sendErrorResponse(res, 'NOT_FOUND', messages.COURSE_STUDENT.NOT_FOUND, 404);
        }

        sendSuccessResponse(res, record, messages.COURSE_STUDENT.FETCH_SUCCESS, 200);
    } catch (error) {
        console.error('Error fetching course-student record:', error);
        sendErrorResponse(res, 'FETCH_FAILED', messages.COURSE_STUDENT.FETCH_FAILED, 500, { error: error.message });
    }
};

module.exports = {
    getCourseStudentById,
    getOfferingsByStudent,
    getStudentsByOffering,
    getHighestFinalGrade,
};