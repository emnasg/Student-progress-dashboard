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

const getHighestFinalGrade = async (course_offering_code) => {
    try {
        const allStudents = await prisma.course_Student.findMany({
            where: { course_offering_code: course_offering_code }
        });

        if(!allStudents || allStudents.length == 0){
            throw new Error(`No records found for provided course_offering_code.`);
        } 
        
        let highestGradedStudent = allStudents[0];

        allStudents.forEach(element => {
            if (element.calculated_final_grade > highestGradedStudent.calculated_final_grade) highestGradedStudent = element;
        });

        return {
            "course_offering_code": highestGradedStudent.course_offering_code,
            "highest_calculated_final_grade": highestGradedStudent.calculated_final_grade,
        }

    } catch (error) {
        throw new Error(`Failed to fetch course-student record: ${error.message}`);
    }
};


module.exports = {
    getCourseStudentById,
    getOfferingsByStudent,
    getStudentsByOffering,
    getHighestFinalGrade,
};