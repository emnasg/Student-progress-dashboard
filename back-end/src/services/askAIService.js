const askGemini = require('../middleware/geminiMiddleware')
const courseStudentService = require('../services/courseStudentService');
const prisma = require('../prismaClient');
const striptags = require('striptags');
const sanitizeHtml = require('sanitize-html');

const SUMMARY_PROMPTS = [
  "Create a report titled 'Student Report' based on the following student's information.",
  "Create a section in the report for each course_offering_code, include 'course_code : course_name' in its heading but not the course_offering_code.",
  "For each course section, provide Final Grade points including percent of highest grade. Format it like this example: 'Final Grade: 39.96 (74.6% of Highest Grade)'.",
  "For each course section, provide Attendance, Format it like this example: 'Attendance: 81.25% Present (13 Present, 1 Late, 2 Absent)'.",
  "For each course section, create Concerns section, include concerns based on the following instructions:",
  "If there are attendance warnings, include only the warning as a detail under the relevant course section.",
  "If there are grade warnings, include only the warning as a detail under the relevant course section.",
  "If assignment information is provided, include a detail titled 'Student has not submitted or has received a 0 in the following deliverables:' make a sub-list that includes all assignment names provided.",
  "If notes are provided, list them in a Notes section after the Concerns section. Make sure they are in the relevant course section. If no course is provided with the note, include the note in a General Notes section after the course sections.",
  "If there are no other concerns, include the Concerns section but put a point for 'No Concerns'.",
  "Provide no other concerns, details or explanations, only the report.",
  "Present it in an html div element.",
  "If no data exists, do not create data, simply say NO DATA.",
];

const ABSENT_COUNT_THRESHOLD = 2;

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
      ai_prompt += (prompt + " ");
    }

    let student_courses = await prisma.course_Student.findMany({
      where: { org_defined_id: org_defined_id },
      select: { 
        enrollment_id: true,
        course_offering_code: true,
        calculated_final_grade: true,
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

    for (const course_code of student_courses) {
      const course_record = await courseStudentService.getHighestFinalGrade(course_code.course_offering_code);
      course_record.warning = '';

      const grade_percentage = (course_code.calculated_final_grade / course_record.highest_calculated_final_grade) * 100;
    
      if(grade_percentage < 60) {
        course_record.warning = "Student's calculated final grade is less than 60% of the highest calculated final grade."
      } else if (grade_percentage < 75) {
        course_record.warning = "Student's calculated final grade is less than 75% of the highest calculated final grade."
      }

      ai_prompt += JSON.stringify(course_record, null, 1);
    }

    const attendance_data = await getAttendanceData(student_courses)
    ai_prompt += JSON.stringify(attendance_data, null, 1);

    const student_note_data = await getStudentNotesData(org_defined_id)
    ai_prompt += JSON.stringify(student_note_data, null, 1);

    const grades_data = await getGradesData(student_courses)
    ai_prompt += JSON.stringify(grades_data, null, 1);

    const ai_report = await askGemini(ai_prompt)

    // console.log(ai_prompt)
    
    let cleaned_report = sanitizeHtml(ai_report)
    
    cleaned_report = cleaned_report.replace("```html", "")
    cleaned_report = cleaned_report.replace("```", "")
    
    console.log(cleaned_report)

    return cleaned_report;

  } catch (error) {
    throw new Error(`Failed to fetch AI response: ${error}`);
  }
};

const getStudentNotesData = async (org_defined_id) => {
    const student_notes = await prisma.Student_Note.findMany({
    where: { student_id: org_defined_id },
    select: {
      text: true,
      course_offering_code: true,
    },
  });

  for (const notes of student_notes) {
    notes.text = striptags(notes.text)
  }

  return student_notes;
}

const getGradesData = async (student_courses) => {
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

  const filtered_records = {};

  for (const [offering_code, grade_items] of Object.entries(course_offering_grades)) {
    for (const [item_name, item_record] of Object.entries(grade_items)) {
      const { student_grade, classmates_grades } = item_record;

      let highest_classmate_grade = 0;

      if (Array.isArray(classmates_grades)) {
        for (const grade of classmates_grades) {
          if (grade > highest_classmate_grade) highest_classmate_grade = grade;
        }
      }

      if (student_grade === 0 && highest_classmate_grade > 0) {
        if (!filtered_records[offering_code]) {
          filtered_records[offering_code] = { missing_assignments: [] };
        }

        filtered_records[offering_code].missing_assignments.push(item_name);
      }
    }
  }
 
  return filtered_records;
};

const getAttendanceData = async (student_courses) => {
  const student_records = {};

  for (const student_course_record of student_courses) {
    const student_enrollment_id = student_course_record.enrollment_id;
    const offering_code = student_course_record.course_offering_code;

    const attendance_records = await prisma.attendance_Item.findMany({
      where: { enrollment_id: student_enrollment_id },
      select: {
        Attendance_Status: {
          select: {
            status_code: true,
          }
        },
      },
      orderBy: {
        session_name: 'asc',
      }
    });

    const parsed_attendance = { 
      Present: 0,
      Late: 0,
      Absent: 0,
      Warning: ''
    }

    let attendance_codes = [];

    for (const record of attendance_records) {
      switch (record.Attendance_Status.status_code) {
        case 'P':
          parsed_attendance.Present += 1;
          break;
        case 'L':
          parsed_attendance.Late += 1;
          break;
        case 'A':
          parsed_attendance.Absent += 1;
          break;
      }
      attendance_codes.push(record.Attendance_Status.status_code)
    }

    let absent_checker = attendance_codes[attendance_codes.length -1];
    let recent_absent_count = 0;

    for(let i = 1; (absent_checker == 'A' && i <= attendance_codes.length); i++){
      recent_absent_count += 1;
      absent_checker = attendance_codes[attendance_codes.length - i]
    }

    if(recent_absent_count > ABSENT_COUNT_THRESHOLD) parsed_attendance.Warning = `Student was absent from the most recent ${recent_absent_count} classes.`

    student_records['attendance_data_for_course_offering_code_' + offering_code] = parsed_attendance;
  }

  return student_records;
};

module.exports = {
    getAIResponse,
    generateStudentReport,
  };