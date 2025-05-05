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
    console.log('ID:', id);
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
/**
 * @swagger
 * /course-offerings:
 * post:
    security: 
      - BearerAuth: []
 *   get:
 *     summary: Retrieve a list of course offerings
 *     responses:
 *       200:
 *         description: A list of course offerings
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   course_offering_code:
 *                     type: string
 *                   course_code:
 *                     type: string
 *                   course_name:
 *                     type: string
 *                   date_added:
 *                     type: string
 *                     format: date-time
 *                   archived:
 *                     type: boolean
 */

module.exports = {
  getAllCourseOfferings,
  getCourseOfferingById,
  archiveCourseOffering,
};