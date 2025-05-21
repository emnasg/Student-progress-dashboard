const {
  parseFileName,
  parseAttendanceCsv,
  parseGradesCsv,
  parseFileDate,
  parseOriginalAttendancePercentage
} = require("../services/parse");
const { PrismaClient } = require("@prisma/client");
const {
  sendSuccessResponse,
  sendErrorResponse,
} = require("../helpers/responseHelper");
const messages = require("../helpers/messagesHelper");
const {uploadCSVFiles} = require("../services/csvParserService");
const attendanceStatusService = require("../services/attendanceStatusService");
const courseStudentService = require("../services/courseStudentService");
const attendanceService = require("../services/attendanceService");

const prisma = new PrismaClient();

// Upload CSV files
const uploadCSVFile = async (req, res) => {
  try {
    return await uploadCSVFiles(req, res)
  } catch (error) {
  }
};

// Get upload history
const getUploadHistory = async (req, res) => {
  try {
    const history = await prisma.upload_CSV_History.findMany({
      orderBy: { upload_date: "desc" },
      include: { User: true },
    });
    sendSuccessResponse(
      res,
      history,
      "Upload history retrieved successfully",
      200
    );
  } catch (error) {
    sendErrorResponse(
      res,
      "HISTORY_FAILED",
      "Failed to retrieve upload history",
      500,
      { error: error.message }
    );
  }
};

// Get 1 upload history record
const getOneUploadHistoryRecord = async (req, res) => {
  const uploadId = Number(req.params.uploadId);
  try {
    const record = await prisma.upload_CSV_History.findUnique({
      where: { upload_id: uploadId },
    });
    sendSuccessResponse(
      res,
      record,
      "Upload record retrieved successfully",
      200
    );
  } catch (error) {
    sendErrorResponse(
      res,
      "HISTORY_FAILED",
      "Failed to retrieve upload history record",
      500,
      { error: error.message }
    );
  }
};


// Process grades data and save to database
async function processGradesData(gradesData, fileDetails) {
  let recordCount = 0;
  let studentCount = 0;
  const { students, gradeItems } = gradesData;
  const userId = 1;

  // Get course and link it to course offering using the utility function
  const courseOffering = await getCourseAndLinkToOffering(fileDetails, userId);

  // Find all enrollments for this course offering
  const enrollments = await prisma.course_Student.findMany({
    where: {
      course_offering_code: courseOffering.course_offering_code,
    },
    select: {
      enrollment_id: true,
      org_defined_id: true,
    },
  });

  // Collect all student IDs from the uploaded CSV
  const uploadedStudentIds = new Set(
    students.map((student) => student.orgDefinedId)
  );

  // Identify students that are in the database but not in the uploaded CSV
  const missingStudents = enrollments.filter(
    (enrollment) => !uploadedStudentIds.has(enrollment.org_defined_id)
  );

  // Remove missing students and their associated records
  for (const student of missingStudents) {
    // Delete attendance items for the student
    await prisma.attendance_Item.deleteMany({
      where: {
        enrollment_id: student.enrollment_id,
      },
    });

    // Delete grade items for the student
    await prisma.grade_Item.deleteMany({
      where: {
        enrollment_id: student.enrollment_id,
      },
    });

    // Remove the student from the course_student table
    await prisma.course_Student.delete({
      where: {
        enrollment_id: student.enrollment_id,
      },
    });

    console.log(
      `Removed student ${student.org_defined_id} from course offering ${courseOffering.course_offering_code} as they are no longer enrolled.`
    );
  }

  // Delete all existing grade items for the remaining students
  if (enrollments.length > 0) {
    const remainingEnrollmentIds = enrollments
      .filter((e) => uploadedStudentIds.has(e.org_defined_id))
      .map((e) => e.enrollment_id);

    if (remainingEnrollmentIds.length > 0) {
      await prisma.grade_Item.deleteMany({
        where: {
          enrollment_id: {
            in: remainingEnrollmentIds,
          },
        },
      });
    }
  }

  // Process each grade category
  const categoryMap = new Map();
  // Map to store category points and max points
  const categoryPointsMap = new Map();

  for (const item of gradeItems) {
    if (!categoryMap.has(item.category)) {
      // Find category by name
      let category = await prisma.grade_Category.findFirst({
        where: { category_name: item.category },
      });

      // If category doesn't exist, create it
      if (!category) {
        category = await prisma.grade_Category.create({
          data: {
            category_name: item.category,
            category_weight: item.categoryWeight,
            points: 0,
            max_points: 0,
          },
        });
      } else {
        // Update category weight if it exists
        category = await prisma.grade_Category.update({
          where: { category_id: category.category_id },
          data: { category_weight: item.categoryWeight },
        });
      }
      categoryMap.set(item.category, category.category_id);

      // Initialize category points and max points
      categoryPointsMap.set(item.category, {
        points: 0,
        maxPoints: 0,
        categoryId: category.category_id,
      });
    }
  }

  // Process each student's grades
  for (const student of students) {
    studentCount++;
    let formattedOrgId = student.orgDefinedId;

    // Ensure student exists
    const studentRecord = await prisma.student.upsert({
      where: { org_defined_id: formattedOrgId },
      update: {
        first_name: student.firstName,
        last_name: student.lastName,
      },
      create: {
        org_defined_id: formattedOrgId,
        first_name: student.firstName,
        last_name: student.lastName,
      },
    });

    // Find existing enrollment or create a new one
    let enrollment = await prisma.course_Student.findFirst({
      where: {
        org_defined_id: formattedOrgId,
        course_offering_code: courseOffering.course_offering_code,
      },
    });

    if (!enrollment) {
      let courseStudentObj = {
        formattedOrgId: formattedOrgId,
        course_offering_code: courseOffering.course_offering_code,
      }
      enrollment = await courseStudentService.addCourseStudent(courseStudentObj);
    }

    // Process grade items
    for (const grade of student.grades) {
      const categoryId = categoryMap.get(grade.category);

      // Create grade item
      await prisma.grade_Item.create({
        data: {
          item_name: grade.itemName,
          points: grade.score,
          max_points: grade.maxPoints,
          item_weight: grade.weight,
          category_id: categoryId,
          enrollment_id: enrollment.enrollment_id,
        },
      });

      // Update category points and max points
      const categoryData = categoryPointsMap.get(grade.category);
      if (categoryData) {
        categoryData.points += grade.score;
        categoryData.maxPoints += grade.maxPoints;
      }

      recordCount++;
    }

    // Calculate final grade using the numerator and denominator from the CSV if available
    let calculatedFinalGrade = 0;

    if (
      student.calculatedGradeNumerator !== null &&
      student.calculatedGradeDenominator !== null &&
      student.calculatedGradeDenominator > 0
    ) {
      // Use the pre-calculated values from the CSV
      calculatedFinalGrade =
        (student.calculatedGradeNumerator /
          student.calculatedGradeDenominator) *
        100;
    } else {
      // Fall back to calculating from individual grades if the CSV values aren't available
      let totalPoints = 0;
      let totalMaxPoints = 0;

      for (const grade of student.grades) {
        totalPoints += grade.score;
        totalMaxPoints += grade.maxPoints;
      }

      if (totalMaxPoints > 0) {
        calculatedFinalGrade = (totalPoints / totalMaxPoints) * 100;
      }
    }

    // Update the enrollment with the calculated final grade
    await prisma.course_Student.update({
      where: { enrollment_id: enrollment.enrollment_id },
      data: { calculated_final_grade: calculatedFinalGrade },
    });
  }

  // Update all categories with their calculated points and max points
  for (const [categoryName, categoryData] of categoryPointsMap.entries()) {
    await prisma.grade_Category.update({
      where: { category_id: categoryData.categoryId },
      data: {
        points: categoryData.points,
        max_points: categoryData.maxPoints,
      },
    });
  }
  return studentCount;
}

// Utility function to get course and create/update course offering
async function getCourseAndLinkToOffering(fileDetails, userId) {
  // Get the course record
  const course = await prisma.course.findUnique({
    where: { course_code: fileDetails.courseCode },
  });

  if (!course) {
    throw new Error(
      `Course with code ${fileDetails.courseCode} not found. This should have been created earlier.`
    );
  }

  // Create or update the course offering and link it to the course
  const courseOffering = await prisma.course_offering.upsert({
    where: { course_offering_code: fileDetails.section },
    update: {
      user_id: userId,
      course_id: course.course_id,
      course_code: fileDetails.courseCode,
    },
    create: {
      course_offering_code: fileDetails.section,
      course_id: course.course_id,
      course_code: fileDetails.courseCode,
      user_id: userId,
      date_added: new Date(),
    },
  });

  return courseOffering;
}

module.exports = {
  uploadCSVFile,
  getUploadHistory,
  getOneUploadHistoryRecord,
  processGradesData,
};
