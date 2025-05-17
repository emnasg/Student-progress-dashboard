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
            where: { org_defined_id: org_defined_id },
            //added here
            include: {
                Course_offering: {
                    include: {
                        Course: {
                            select: {
                                course_code: true,
                                course_name: true,
                            },
                        },
                    },
                },
                Grade_Item: {
                    include: {
                        Grade_Category: {
                            select: {
                                category_id: true,
                                category_name: true,
                                category_weight: true,
                                date_added: true,
                                points: true,
                                max_points: true,
                            }
                        }
                    }
                },
                Attendance_Item: {
                    include: {
                        Attendance_Status: {
                            select: {
                                attendance_status_id: true,
                                status_code: true,
                                date_added: true,
                            }
                        }
                    }
                }
            },
        });
    } catch (error) {
        throw new Error(`Failed to fetch course-student record: ${error.message}`);
    }
};

const getStudentsByOffering = async (course_offering_code) => {
    try {
        return await prisma.course_Student.findMany({
            where: { course_offering_code: course_offering_code },
            include: {
                Student: {
                    select: {
                        org_defined_id: true,
                        first_name: true,
                        last_name: true,
                        date_added: true,
                    },
                },
                Attendance_Item: {
                    select: { // Explicitly selecting fields for Attendance_Item
                        attendance_id: true, // Assuming this is a field in Attendance_Item
                        session_name: true, // Assuming this is a field in Attendance_Item
                        date_added: true, // Assuming this is a field in Attendance_Item
                        Attendance_Status: {
                            select: {
                                attendance_status_id: true,
                                status_code: true,
                                date_added: true,
                            }
                        }
                    }
                },
                Grade_Item: {
                    select: { // Explicitly selecting fields for Grade_Item
                        item_id: true, // Assuming this is the primary key for Grade_Item
                        item_name: true,
                        points: true, // points achieved for this grade item
                        max_points: true, // max points for this grade item
                        item_weight: true,
                        date_added: true,
                        Grade_Category: {
                            select: {
                                category_id: true,
                                category_name: true,
                                category_weight: true,
                                date_added: true,
                                // These 'points' and 'max_points' are category-level properties,
                                // not aggregated from individual grade items, but good to include if relevant.
                                points: true,
                                max_points: true,
                            }
                        }
                    }
                }
            },
        });
    } catch (error) {
        throw new Error(`Failed to fetch course-student record: ${error.message}`);
    }
};

const getHighestFinalGrade = async (course_offering_code) => {
    try {
        const records = await prisma.course_Student.findMany({
            where: { course_offering_code: course_offering_code }
        });

        if(!records || records.length == 0){
            throw new Error(`No records found for provided course_offering_code.`);
        } 
        
        let highest_calculated_final_grade = 0;

        records.forEach(element => {
            if (element.calculated_final_grade > highest_calculated_final_grade) highest_calculated_final_grade = element.calculated_final_grade;
        });

        return {
            "course_offering_code": course_offering_code,
            "highest_calculated_final_grade": highest_calculated_final_grade,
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