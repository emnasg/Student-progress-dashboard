const attendanceService = require('../services/attendanceService');
const { sendSuccessResponse, sendErrorResponse } = require('../helpers/responseHelper');
const messages = require('../helpers/messagesHelper');

const getAttendanceItemById = async (req, res) => {
    try {
      const { attendance_id } = req.params;
      const record = await attendanceService.getAttendanceItemById(attendance_id);
  
      if (!record) {
        return sendErrorResponse(res, 'NOT_FOUND', messages.ATTENDANCE.NOT_FOUND, 404);
      }
  
      sendSuccessResponse(res, record, messages.ATTENDANCE.FETCH_SUCCESS, 200);
    } catch (error) {
      console.error('Error fetching attendance record:', error);
      sendErrorResponse(res, 'FETCH_FAILED', messages.ATTENDANCE.FETCH_FAILED, 500, { error: error.message });
    }
  };

module.exports = {
    getAttendanceItemById,
}