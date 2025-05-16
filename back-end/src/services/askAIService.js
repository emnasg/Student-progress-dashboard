const askGemini = require('../middleware/geminiMiddleware')
const courseStudentService = require('../services/courseStudentService');
const prisma = require('../prismaClient');

const STARTER_AI_PROMPT = "This is grade and attendance information for a single student. Generate a summary of this information. Don't mention ids or offering codes. Begin with a general summary of all information, then give a section for concerns per course. For attendance, report if 3 or more most recent classes show absent. Compare the student's final grade in a class against the highest grade in the class and warn me if they are below 75% of the highest grade or if they are below 60% of that final grade. Mention what the highest grade is. Present it in an html section tag."

const getAIResponse = async (input) => {
  try {
    return await askGemini(input);
  } catch (error) {
    throw new Error(`Failed to fetch AI response: ${error}`);
  }
};

const generateStudentReport = async (org_defined_id) => {
  try {
    let AIPrompt = STARTER_AI_PROMPT;

    const course_student_records = await courseStudentService.getOfferingsByStudent(org_defined_id)
    
    course_student_records[0].org_defined_id = "student"

    let stringified_records = JSON.stringify(course_student_records, null, 2);
    AIPrompt += stringified_records;

    let student_courses = await prisma.course_Student.findMany({
      where: { org_defined_id: org_defined_id }
    })

    student_courses = student_courses.map((record)=>{
      return record.course_offering_code;
    })

    for (const course_code of student_courses) {
      const course_record = await courseStudentService.getHighestFinalGrade(course_code);
      AIPrompt += JSON.stringify(course_record, null, 2);
    }
    
    return await askGemini(AIPrompt);

  } catch (error) {
    throw new Error(`Failed to fetch AI response: ${error}`);
  }
};

module.exports = {
    getAIResponse,
    generateStudentReport,
  };