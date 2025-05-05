const prisma = require('../prismaClient');

const getAllAttendanceStatuses = async () => {
  try {
    return await prisma.attendance_Status.findMany();
  } catch (error) {
    throw new Error('Failed to fetch attendance statuses');
  }
};

const getAttendanceStatus = async (attendanceStatusId) => {
  try {
    return await prisma.attendance_Status.findUnique({
      where: { attendance_status_id: attendanceStatusId }
    });
  } catch (error) {
    throw new Error(`Failed to fetch attendance status: ${error}`);
  }
};

module.exports = {
    getAllAttendanceStatuses,
    getAttendanceStatus,
};