const askGemini = require('../middleware/geminiMiddleware')
const courseStudentService = require('../services/courseStudentService');
const prisma = require('../prismaClient');

const SUMMARY_PROMPTS = [
  "Create a report titled 'Student Grade and Attendance Summary' based on the following student's information.",
  "Create a section in the report for each course_offering_code, include course_code and course_name in its heading.",
  "For each course section, provide Final Grade points(include '(% of highest grade)') and Attendance percentage(with # of presents, and # of absenses) and a Details section in point form.",
  "For each Details section, include details for each course based on provided instructions.",
  // "Include a detail if they were absent for the 3 most recent attendance records.",
  "Include a detail titled 'Student has not submitted or has received a failing grade in the following deliverables:' if they have a 0 in an assignment where any other students have >0, include a sub-detail under this heading simply mentioning the assignment name",
  "If there are no details, include the section but put a point for 'No Concerns",
  "If notes are provided, summarize them. Make sure they are in the relevant course section. If no course is provided with the note, include it in a General Notes section after the course sections",
  "Provide no other details or explanations, only the report.",
  "Present it in an html section tag.",
];

const getAIResponse = async (input) => {
  try {
    return await askGemini(input);
  } catch (error) {
    throw new Error(`Failed to fetch AI response: ${error}`);
  }
};

const generateStudentReport = async (org_defined_id) => {
  try {
    let ai_prompt = ``

    for (const prompt of SUMMARY_PROMPTS) {
      ai_prompt += prompt;
    }

    let student_courses = await prisma.course_Student.findMany({
      where: { org_defined_id: org_defined_id },
      select: { 
        enrollment_id: true,
        course_offering_code: true,
        calculated_final_grade: true,
        present_count: true,
        absence_count: true,
        percentage_attendance: true,
        Course_offering: {
          select: {
            course_id: true,
            course_code: true,
            Course: {
              select: {
                course_name: true,
              }
            }
          }
        },
      }

    })
    
    ai_prompt += JSON.stringify(student_courses, null, 1);

    let course_offering_codes = student_courses.map((record)=>{
      return record.course_offering_code;
    })

    for (const course_code of course_offering_codes) {
      const course_record = await courseStudentService.getHighestFinalGrade(course_code);
      ai_prompt += JSON.stringify(course_record, null, 1);
    }

    const student_notes = await prisma.Student_Note.findMany({
      where: { student_id: org_defined_id },
      select: {
        text: true,
        course_offering_code: true,
      },
    });

    ai_prompt += JSON.stringify(student_notes, null, 1);

    const course_offering_grades = await getGradesForOfferings(student_courses)

    ai_prompt += JSON.stringify(course_offering_grades, null, 1);

    const report = await askGemini(ai_prompt)

    console.log(report)
    return report

  } catch (error) {
    throw new Error(`Failed to fetch AI response: ${error}`);
  }
};

const getGradesForOfferings = async (student_courses) => {
  const course_offering_grades = {};

  for (const student_course_record of student_courses) {
    const student_enrollment_id = student_course_record.enrollment_id;
    const offering_code = student_course_record.course_offering_code;

    const students_of_offering = await prisma.course_Student.findMany({
      where: { course_offering_code: offering_code },
      select: {
        enrollment_id: true,
      }
    });

    let grade_data = {};

    for (const student_record of students_of_offering) {
      const grade_items = await prisma.grade_Item.findMany({
        where: { enrollment_id: student_record.enrollment_id },
        select: {
          item_name: true,
          points: true,
          enrollment_id: true,
        },
      });

      for (const record of grade_items) {
        const key = record.item_name;

        if (!grade_data[key]) {
          grade_data[key] = {};
        }

        if (record.enrollment_id === student_enrollment_id) {
          grade_data[key].student_grade = record.points;
        } else {
          if (!grade_data[key].classmates_grades) {
            grade_data[key].classmates_grades = [];
          }
          grade_data[key].classmates_grades.push(record.points);
        }
      }
    }

    course_offering_grades[offering_code] = grade_data;
  }

  return course_offering_grades;
};

module.exports = {
    getAIResponse,
    generateStudentReport,
  };