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

const getOfferingsByStudent = async (org_defined_id) => {
    try {
        return await prisma.course_Student.findMany({
            where: { org_defined_id: org_defined_id }
        });
    } catch (error) {
        throw new Error(`Failed to fetch course-student record: ${error.message}`);
    }
};

const getStudentsByOffering = async (course_offering_code) => {
    try {
        return await prisma.course_Student.findMany({
            where: { course_offering_code: course_offering_code }
        });
    } catch (error) {
        throw new Error(`Failed to fetch course-student record: ${error.message}`);
    }
};


module.exports = {
    getCourseStudentById,
    getOfferingsByStudent,
    getStudentsByOffering,
};