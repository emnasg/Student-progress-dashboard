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

const addAttendanceStatus = async (attendanceStatus) => {
  try {
    return await prisma.attendance_Status.create({
      status_code: attendanceStatus
    });
  } catch (error) {
    throw new Error(`Failed to add attendance status: ${error}`);
  }
}

module.exports = {
    getAllAttendanceStatuses,
    getAttendanceStatus,
    addAttendanceStatus
};