const prisma = require('../prismaClient');

const getAllCourseOfferings = async () => {
  try {
    return await prisma.course_offering.findMany();
  } catch (error) {
    throw new Error('Failed to fetch course offerings');
  }
};

const archiveCourseOffering = async (id) => {
  try {
    const result = await prisma.course_offering.update({
      where: { course_offering_code: id }, 
      data: { archived: 1 },
    });
    return result;
  } catch (error) {
    throw new Error('Failed to archive course offerings');
  }
};

module.exports = {
  getAllCourseOfferings,
  archiveCourseOffering,
};