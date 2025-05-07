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

module.exports = {
    getAttendanceItemById,
};