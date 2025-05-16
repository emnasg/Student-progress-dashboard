const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function getCourseById(courseId) {
  return await prisma.course.findUnique({
    where: { course_id: parseInt(courseId) },
  });
}

async function getAllCourses() {
  return await prisma.course.findMany();
}

module.exports = { getCourseById, getAllCourses };