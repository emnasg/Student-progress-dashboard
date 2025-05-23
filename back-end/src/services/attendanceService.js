const prisma = require('../prismaClient');

const getAttendanceItemById = async (attendance_id) => {
    try {
        return await prisma.attendance_Item.findUnique({
            where: { attendance_id: parseInt(attendance_id) }
        });
    } catch (error) {
        throw new Error('Failed to fetch attendance record');
    }
};

const addAttendanceItem = async (attendanceItem) => {
    try {
        return await prisma.attendance_Item.create({
            data: {
                session_name: attendanceItem.session_name,
                attendance_status_id: attendanceItem.attendance_status_id,
                enrollment_id: attendanceItem.enrollment_id,
            },
        });
    } catch (error) {
        throw new Error('Failed to add attendance record');
    }
}

module.exports = {
    getAttendanceItemById,
    addAttendanceItem
};