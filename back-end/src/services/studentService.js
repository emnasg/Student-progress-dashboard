const prisma = require('../prismaClient');

const getAllStudents = async () => {
  try {
    return await prisma.student.findMany();
  } catch (error) {
    throw new Error('Failed to fetch students');
  }
};


module.exports = {
  getAllStudents,
};