const prisma = require('../prismaClient');

const getAllCourseOfferings = async () => {
  try {
    return await prisma.course_offering.findMany();
  } catch (error) {
    throw new Error('Failed to fetch course offerings');
  }
};


const getCourseOfferingById = async (id) => {
  try {
    return await prisma.course_offering.findUnique({
      where: {
        course_offering_code: id,
      },
    });
  } catch (error) {
    throw new Error('Failed to fetch course offerings');
  }
};

const archiveCourseOffering = async (id) => {
  try {
    const result = await prisma.course_offering.update({
      where: { course_offering_code: id }, 
      data: { archived: true },
    });
    return result;
  } catch (error) {
    throw new Error(`Failed to update course offerings: ${error}`);
  }
};

module.exports = {
  getAllCourseOfferings,
  getCourseOfferingById,
  archiveCourseOffering,
};