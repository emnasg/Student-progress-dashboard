const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function getCourseById(courseId) {
  return await prisma.course.findUnique({
    where: { course_id: parseInt(courseId) },
  });
}

module.exports = { getCourseById };
