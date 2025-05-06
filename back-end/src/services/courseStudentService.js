const prisma = require('../prismaClient');

const getCourseStudentById = async (enrollment_id) => {
    try {
        return await prisma.course_Student.findUnique({
            where: { enrollment_id:  parseInt(enrollment_id) }
        });
    } catch (error) {
        throw new Error('Failed to fetch course-student record');
    }
};


module.exports = {
    getCourseStudentById,
};