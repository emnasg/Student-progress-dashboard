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

const prisma = new PrismaClient();

// Upload CSV files
const uploadCSVFiles = async (req, res) => {
  try {
    const userId = 1;
    if (!req.files || req.files.length === 0) {
      return sendErrorResponse(res, "NO_FILES", "No files uploaded", 400);
    }

    const results = [];

    // Process files sequentially to avoid database conflicts
    for (const file of req.files) {
      const fileContent = file.buffer.toString();
      const fileName = file.originalname;

      // Create a record in Upload_CSV_History
      const uploadRecord = await prisma.upload_CSV_History.create({
        data: {
          file_name: fileName,
          faculty_user_id: userId,
          upload_date: new Date(),
          status: "Pending",
          date_added: new Date(),
        },
      });

      try {
        // Use parseFileName to determine the type of file
        const fileDetails = parseFileName(fileName);

        if (!fileDetails.section || fileDetails.section.trim() === "") {
          throw new Error(
            "Course offering code is missing. Please provide a valid course offering code."
          );
        }

        //BFORE INSERTS, TABLE ROWS COUNT

        const beforeCountsPromise = Promise.all([
          prisma.course.count(),
          prisma.course_Student.count(),
          prisma.attendance_Status.count(),
          prisma.grade_Category.count(),
          prisma.student.count()
        ]).then(([course, courseStudent, attendanceStatus, gradeCategory, student]) => ({
          course,
          courseStudent,
          attendanceStatus,
          gradeCategory,
          student
        }));

        const before = await beforeCountsPromise;
        console.log("🚀 ~ uploadCSVFiles ~ before:", before)

        // Check if we have existing records for this course offering
        const existingUploads = await prisma.upload_CSV_History.findMany({
          where: {
            file_name: {
              contains: fileDetails.section,
            },
            status: "Completed",
          },
          orderBy: {
            upload_date: "desc",
          },
        });

        // Get the current date for validating against future dates
        const currentDate = new Date();

        // Parse the date from the current file
        const currentFileDate = parseFileDate(fileDetails.date);
        if (!currentFileDate) {
          throw new Error(
            `Could not parse date from file name: ${fileDetails.date}. Please ensure the file follows the correct naming convention.`
          );
        }

        // // Check if the file date is in the future
        // if (currentFileDate > currentDate) {
        //   throw new Error(
        //     `This file contains a future date (${fileDetails.date}). Files with future dates are not allowed.`
        //   );
        // }

        let newerUploadExists = false;

        // Check all existing uploads to find the newest one by file date (not upload date)
        for (const existingUpload of existingUploads) {
          const existingFileName = existingUpload.file_name;
          try {
            const existingFileDetails = parseFileName(existingFileName);
            const existingFileDate = parseFileDate(existingFileDetails.date);

            if (existingFileDate) {
              // // If the current file date is older than an existing file date, reject the upload
              // if (currentFileDate < existingFileDate) {
              //   newerUploadExists = true;
              //   throw new Error(
              //     `This file contains older data (${fileDetails.date}) than what is already in the system (${existingFileDetails.date} from ${existingFileName}). Upload rejected.`
              //   );
              // }
            }
          } catch (error) {
            if (!error.message.includes("Upload rejected")) {
              console.log(
                `Could not parse filename for comparison: ${existingFileName}. Error: ${error.message}`
              );
            } else {
              throw error;
            }
          }
        }

        if (!newerUploadExists) {
          console.log(
            `File date check passed: Current file has the newest data (${fileDetails.date}) or is from the same day.`
          );
        }

        let parsedData;
        let recordCount = 0;

        // Create or update the course record
        const course = await prisma.course.upsert({
          where: { course_code: fileDetails.courseCode },
          update: {
            course_name: fileDetails.courseName,
            date_added: new Date(),
          },
          create: {
            course_code: fileDetails.courseCode,
            course_name: fileDetails.courseName,
            date_added: new Date(),
          },
        });

        const fileType = fileDetails.type.toLowerCase();

        if (fileType === "attendance") {
          // Process as attendance CSV
          parsedData = await parseAttendanceCsv(fileContent);
          recordCount = await processAttendanceData(
            parsedData,
            fileDetails,
            results
          );
        } else if (
          fileType === "grades" ||
          fileType === "gradesexport" ||
          fileType.includes("grades")
        ) {
          // Process as grades CSV
          parsedData = await parseGradesCsv(fileContent);
          recordCount = await processGradesData(parsedData, fileDetails);
        } else {
          throw new Error(
            "Unknown file type. Please upload a valid attendance or grades CSV."
          );
        }

        // Update the upload record with success status
        await prisma.upload_CSV_History.update({
          where: { upload_id: uploadRecord.upload_id },
          data: {
            status: "Completed",
            record_count: recordCount,
          },
        });

        //  //AFTER ALL INSERTS, TABLE ROWS COUNT

        const afterCountsPromise = Promise.all([
          prisma.course.count(),
          prisma.course_Student.count(),
          prisma.attendance_Status.count(),
          prisma.grade_Category.count(),
          prisma.student.count()
        ]).then(([course, courseStudent, attendanceStatus, gradeCategory, student]) => ({
          course,
          courseStudent,
          attendanceStatus,
          gradeCategory,
          student
        }));

        const after = await afterCountsPromise;
        console.log('After:', after);
        
        var addedCounts = {
          course: Number(after.course) - Number(before.course),
          courseStudent: Number(after.courseStudent) - Number(before.courseStudent),
          attendanceStatus: Number(after.attendanceStatus) - Number(before.attendanceStatus),
          gradeCategory: Number(after.gradeCategory) - Number(before.gradeCategory),
          student: Number(after.student) - Number(before.student)
        };
        console.log("🚀 ~ uploadCSVFiles ~ addedCounts:", addedCounts)

        // Add this file's results to the overall results array
        results.push({
          type: fileDetails.type,
          fileName: fileName,
          data: parsedData,
          recordCount,
          uploadId: uploadRecord.upload_id,
          uploadReport: addedCounts,
        });

      } catch (error) {
        // Update the upload record with error status
        await prisma.upload_CSV_History.update({
          where: { upload_id: uploadRecord.upload_id },
          data: {
            status: "Failed",
            error_log: error.message,
          },
        });

        // Add error information to results
        results.push({
          fileName: fileName,
          error: error.message,
          uploadId: uploadRecord.upload_id,
        });
      }
    }

   
   

    // Send all results back to the frontend
    sendSuccessResponse(
      res,
      {
        totalFiles: req.files.length,
        successfulUploads: results.filter((r) => !r.error).length,
        failedUploads: results.filter((r) => r.error).length,
        results: results,
      },
      messages.UPLOAD.UPLOAD_COMPLETE,
      200
    );
  } catch (error) {
    console.error("CSV upload error:", error);
    sendErrorResponse(
      res,
      "UPLOAD_FAILED",
      messages.UPLOAD.UPLOAD_FAILED,
      500,
      { error: error.message }
    );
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

// Process attendance data and save to database
async function processAttendanceData(attendanceData, fileDetails, results) {
  let recordCount = 0;
  let studentCount = 0;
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
    attendanceData.map((student) => student.orgDefinedId)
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

  // Delete all existing attendance items for the remaining students
  if (enrollments.length > 0) {
    const remainingEnrollmentIds = enrollments
      .filter((e) => uploadedStudentIds.has(e.org_defined_id))
      .map((e) => e.enrollment_id);

    if (remainingEnrollmentIds.length > 0) {
      await prisma.attendance_Item.deleteMany({
        where: {
          enrollment_id: {
            in: remainingEnrollmentIds,
          },
        },
      });
    }
  }

  // Identify dates where all students have a dash or empty value
  // We'll ignore these dates in our attendance calculation
  const datesToIgnore = new Set();
  const allDates = new Set();

  // First, collect all dates from all students
  for (const student of attendanceData) {
    for (const date in student.attendance) {
      allDates.add(date);
    }
  }

  // Check each date to see if all students have a dash or empty value
  for (const date of allDates) {
    let allDash = true;
    for (const student of attendanceData) {
      const status = student.attendance[date];
      if (status && status !== "-" && status.trim() !== "") {
        allDash = false;
        break;
      }
    }
    if (allDash) {
      datesToIgnore.add(date);
    }
  }

  // Process each student's attendance
  for (const student of attendanceData) {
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
        org_defined_id: formattedOrgId, // Use formattedOrgId here
        course_offering_code: courseOffering.course_offering_code,
      },
    });

    if (!enrollment) {
      enrollment = await prisma.course_Student.create({
        data: {
          org_defined_id: formattedOrgId, // Use formattedOrgId here
          course_offering_code: courseOffering.course_offering_code,
        },
      });
    }

    // Variables to track attendance for this student
    let totalSessions = 0;
    let presentSessions = 0;
    let absenceCount = 0;
    let approvedAbsenceCount = 0;
    let cancelledCount = 0;
    let stormDayCount = 0;

    // Process attendance records
    for (const [date, status] of Object.entries(student.attendance)) {
      // Skip empty or dash status values
      if (!status || status === "-" || status.trim() === "") {
        continue;
      }

      // Skip dates that we're ignoring (all students had dash)
      if (datesToIgnore.has(date)) {
        continue;
      }

      // Map the status to a valid status code if needed
      // Valid status codes: 'P', 'AA', 'L', 'A', 'CC', 'SD'
      let validStatusCode = status;

      // Check if the status is in the allowed list
      const allowedStatusCodes = ["P", "AA", "L", "A", "CC", "SD"];
      const isValidStatus = allowedStatusCodes.includes(validStatusCode);

      // If not a valid status code, we'll track it but ignore it in calculations

      // Track specific status counts (only for valid status codes)
      if (isValidStatus) {
        if (validStatusCode === "CC") {
          cancelledCount++;
        } else if (validStatusCode === "SD") {
          stormDayCount++;
        } else if (validStatusCode === "A") {
          absenceCount++;
        } else if (validStatusCode === "AA") {
          approvedAbsenceCount++;
        }
      }

      // Skip CC (Course Cancelled), SD (School Dismissed), and any unidentified status codes for attendance calculation
      const ignoredStatusCodes = ["CC", "SD"];
      const isIgnoredStatus = ignoredStatusCodes.includes(validStatusCode) || !isValidStatus;

      // Count this session for attendance calculation if it's not an ignored status
      if (!isIgnoredStatus) {
        totalSessions++;

        // Count as present if status is P or AA or L
        if (
          validStatusCode === "P" ||
          validStatusCode === "AA" ||
          validStatusCode === "L"
        ) {
          presentSessions++;
        }
      }

      // Find or create attendance status
      let attendanceStatus = await prisma.attendance_Status.findFirst({
        where: { status_code: validStatusCode },
      });

      // If status doesn't exist, create it
      if (!attendanceStatus) {
        attendanceStatus = await prisma.attendance_Status.create({
          data: {
            status_code: validStatusCode,
          },
        });
      }

      // Create attendance item
      await prisma.attendance_Item.create({
        data: {
          session_name: date,
          attendance_status_id: attendanceStatus.attendance_status_id,
          enrollment_id: enrollment.enrollment_id,
        },
      });

      recordCount++;
    }

    // Calculate attendance percentage based on our custom logic
    const attendancePercentage =
      totalSessions > 0 ? (presentSessions / totalSessions) * 100 : 100;

    // Extract the original attendance percentage from the CSV
    const originalAttendancePercentage =
      parseOriginalAttendancePercentage(student);

    // Update the Course_Student record with attendance data
    await prisma.course_Student.update({
      where: { enrollment_id: enrollment.enrollment_id },
      data: {
        present_count: presentSessions,
        absence_count: absenceCount,
        approved_absence_count: approvedAbsenceCount,
        cancelled_count: cancelledCount,
        storm_day_count: stormDayCount,
        percentage_attendance: attendancePercentage,
        original_percentage_attendance: originalAttendancePercentage,
      },
    });

    // Include both calculated and original percentages in the response
    results.push({
      studentId: studentRecord.org_defined_id,
      calculatedAttendancePercentage: attendancePercentage.toFixed(2),
      originalAttendancePercentage: originalAttendancePercentage,
      totalSessions,
      presentSessions,
      absenceCount,
      approvedAbsenceCount,
      cancelledCount,
      stormDayCount,
    });
  }
  return studentCount; // Return the number of students processed instead of attendance items
}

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
      enrollment = await prisma.course_Student.create({
        data: {
          org_defined_id: formattedOrgId,
          course_offering_code: courseOffering.course_offering_code,
        },
      });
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
  uploadCSVFiles,
  getUploadHistory,
  getOneUploadHistoryRecord,
  processAttendanceData,
  processGradesData,
};
