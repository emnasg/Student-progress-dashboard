const attendanceStatusService = require('../services/attendanceStatusService');
const { sendSuccessResponse, sendErrorResponse } = require('../helpers/responseHelper');
const messages = require('../helpers/messagesHelper');

const getAllAttendanceStatuses = async (req, res) => {
  try {
    // Fetch all courses from the service
    const attendanceStatuses = await attendanceStatusService.getAllAttendanceStatuses();

    // Send a success response with the data
    sendSuccessResponse(res, attendanceStatuses, messages.attendanceStatuses.FETCH_SUCCESS,200);
  } catch (error) {
    console.error('Error fetching courses:', error);

    // Send an error response
    sendErrorResponse(res, 'FETCH_FAILED', messages.attendanceStatuses.FETCH_FAILED, 500, { error: error.message });
  }
};

const getAttendanceStatus = async (req, res) => {
  try {
    const attendanceStatusId = Number(req.params.attendanceStatusId);
    const attendanceStatus = await attendanceStatusService.getAttendanceStatus(attendanceStatusId);

    // Send a success response with the data
    sendSuccessResponse(res, attendanceStatus, messages.attendanceStatuses.FETCH_SUCCESS,200);
  } catch (error) {
    console.error('Error fetching attendance status:', error);

    // Send an error response
    sendErrorResponse(res, 'FETCH_FAILED', messages.attendanceStatuses.FETCH_FAILED, 500, { error: error.message });
  }
};

module.exports = {
    getAllAttendanceStatuses,
    getAttendanceStatus,
};