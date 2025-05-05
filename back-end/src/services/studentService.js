const prisma = require('../prismaClient');

const getAllStudents = async () => {
  try {
    return await prisma.student.findMany();
  } catch (error) {
    throw new Error('Failed to fetch students');
  }
};

const getStudentByOrgId = async (org_defined_id) => {
  try {
    return await prisma.student.findUnique({
      where: { org_defined_id: parseInt(org_defined_id) }
    });
  } catch (error) {
    throw new Error('Failed to fetch student');
  }
};

module.exports = {
  getAllStudents,
  getStudentByOrgId,
};