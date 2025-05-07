const prisma = require('../prismaClient');

const getAllStudents = async () => {
  try {
    return await prisma.student.findMany();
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