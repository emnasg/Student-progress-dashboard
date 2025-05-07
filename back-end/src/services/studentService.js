const prisma = require('../prismaClient');

const getAllStudents = async () => {
  try {
    // return await prisma.student.findMany();
    const student_records = await prisma.student.findMany();

    const modified_student_records = await Promise.all(
      student_records.map(async (data) => {
        const enrollment_ids = await prisma.course_Student.findMany({
          where: {
            org_defined_id: data.org_defined_id,
          },
          select: {
            enrollment_id: true,
            course_offering_code: true,
            calculated_final_grade: true,
          },
        });

        return {
          ...data,
          enrollment_ids,
        };
      })
    );

    return modified_student_records;

  } catch (error) {
    throw new Error('Failed to fetch students');
  }
};

const getStudentById = async (id) => {
  try {
    return await prisma.student.findUnique({
      where: {
        org_defined_id: id, 
      },
    });
  } catch (error) {
    throw new Error('Failed to fetch student by ID');
  }
};

module.exports = {
  getAllStudents,
  getStudentById,
};