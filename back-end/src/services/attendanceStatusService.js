const prisma = require('../prismaClient');

const getAllAttendanceStatuses = async () => {
  try {
    return await prisma.attendance_Status.findMany();
  } catch (error) {
    throw new Error('Failed to fetch attendance statuses');
  }
};

const getAttendanceStatus = async (req, res) => {
  const attendanceStatusId = req.params.attendanceStatusId;
  try {
    const record = await prisma.courses.findUnique({
      where: { attendance_status_id: attendanceStatusId }
    });
    sendSuccessResponse(res, record, 'Attendance status retrieved successfully', 200);
  } catch (error) {
    sendErrorResponse(res, 'ATTENDANCE_STATUS_FAILED', 'Failed to retrieve attendance status', 500, { error: error.message });
  }
};

module.exports = {
    getAllAttendanceStatuses,
    getAttendanceStatus,
};