const askGemini = require('../middleware/geminiMiddleware')
const courseStudentService = require('../services/courseStudentService');
const prisma = require('../prismaClient');

const AI_PROMPTS = [
  "Create a report titled Student Grade and Attendance Summary based on the following student's information.",
  "Omit ids and course_offering_codes.",
  "If included, provide a section for each course, include course_code with the name in the heading.",
  "For each course section, provide Final Grade and Attendance percentage(with # of presents and # of absenses) and a Details section in point form.",
  "For each Details section, include details for each course based on provided instructions.",
  "Include a detail if they are below 75% OR below 60% (but not both, 60% takes precedence) of the highest grade for the course and mention the highest grade.",
  "Include a detail if they have missed the last 3 classes for the course.",
  "If there are no details, include the section but put a point for 'No Concerns",
  "If notes are provided, summarize them in the relevant course section, or at the end in a General Notes section if no course is provided.",
  "Present it in an html section tag.",
  "Provide no other details or explanations, only the report.",
]

const getAIResponse = async (input) => {
  try {
    return await askGemini(input);
  } catch (error) {
    throw new Error(`Failed to fetch AI response: ${error}`);
  }
};

const generateStudentReport = async (org_defined_id) => {
  try {
    let AIPrompt = "";

    for (const prompt of AI_PROMPTS) {
      AIPrompt += prompt;
    }

    const course_student_records = await courseStudentService.getOfferingsByStudent(org_defined_id)
    
    for (const student_record of course_student_records){
      student_record.org_defined_id = "student"
    }
    
    AIPrompt += JSON.stringify(course_student_records, null, 2);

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

    const student_notes = await prisma.Student_Note.findMany({
      where: { student_id: org_defined_id },
      orderBy: { date_added: 'desc' },
    });

    AIPrompt += JSON.stringify(student_notes, null, 2);
    return await askGemini(AIPrompt);

  } catch (error) {
    throw new Error(`Failed to fetch AI response: ${error}`);
  }
};

module.exports = {
    getAIResponse,
    generateStudentReport,
  };