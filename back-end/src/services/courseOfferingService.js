const prisma = require('../prismaClient');

const getAllCourseOfferings = async () => {
  try {
    return await prisma.course_offering.findMany({
      include: {
        Course: true
      }
    });
  } catch (error) {
    throw new Error('Failed to fetch course offerings');
  }
};


const getCourseOfferingById = async (courseOfferingCode) => {
  try {
    return await prisma.course_offering.findUnique({
      where: {
        course_offering_code: courseOfferingCode,
      },
    });
  } catch (error) {
    throw new Error('Failed to fetch course offerings');
  }
};


const toggleArchiveCourseOffering = async (id) => {
  try {
    const current = await prisma.course_offering.findUnique({
      where: { course_offering_code: id },
    });

    if (!current) {
      throw new Error('Course offering not found');
    }

    const result = await prisma.course_offering.update({
      where: { course_offering_code: id }, 
      data: { archived: !current.archived },
    });

    return result;
  } catch (error) {
    throw new Error(`Failed to toggle archive on course offering: ${error}`);
  }
};

module.exports = {
  getAllCourseOfferings,
  getCourseOfferingById,
  toggleArchiveCourseOffering,
};