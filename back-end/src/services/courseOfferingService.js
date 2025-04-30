const prisma = require('../prismaClient');

const getAllCourseOfferings = async () => {
  try {
    return await prisma.course_offering.findMany();
  } catch (error) {
    throw new Error('Failed to fetch course offerings');
  }
};


module.exports = {
  getAllCourseOfferings,
};