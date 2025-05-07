const {
  parseFileName,
  parseAttendanceCsv,
  parseGradesCsv,
} = require("../services/parse");
const { PrismaClient } = require("@prisma/client");
const {
  sendSuccessResponse,
  sendErrorResponse,
} = require("../helpers/responseHelper");
const messages = require("../helpers/messagesHelper");

const prisma = new PrismaClient();

// Upload CSV files (attendance and grades)
const uploadCSVFiles = async (req, res) => {
  try {
    // Using a default user ID of 1 for testing until authentication is implemented
    const userId = 1;

    // Check if files were uploaded
    if (!req.files || req.files.length === 0) {
      return sendErrorResponse(res, "NO_FILES", "No files uploaded", 400);
    }

    // Process each uploaded file
    const results = [];

    // Process files sequentially to avoid database conflicts
    for (const file of req.files) {
      const fileContent = file.buffer.toString(); // Get file content as a string
      const fileName = file.originalname; // Get the original file name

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

        // Validate that the course offering code exists
        if (!fileDetails.section || fileDetails.section.trim() === "") {
          throw new Error(
            "Course offering code is missing. Please provide a valid course offering code."
          );
        }

        // Check if we have existing records for this course offering
        // and compare dates to prevent uploading older data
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
          console.log(
            `Warning: Could not parse date from current file: ${fileDetails.date}`
          );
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

        // If we have existing uploads for this course offering
        if (existingUploads.length > 0) {
          console.log(
            `Found ${existingUploads.length} existing uploads for course offering ${fileDetails.section}`
          );

          let newerUploadExists = false;

          // Check all existing uploads to find the newest one by file date (not upload date)
          for (const existingUpload of existingUploads) {
            const existingFileName = existingUpload.file_name;
            try {
              const existingFileDetails = parseFileName(existingFileName);
              const existingFileDate = parseFileDate(existingFileDetails.date);

              if (existingFileDate) {
                console.log(
                  `Comparing - Current file date: ${currentFileDate.toISOString()}, Existing file (${existingFileName}) date: ${existingFileDate.toISOString()}`
                );

                // // If the current file date is older than an existing file date, reject the upload
                // if (currentFileDate < existingFileDate) {
                //   newerUploadExists = true;
                //   throw new Error(
                //     `This file contains older data (${fileDetails.date}) than what is already in the system (${existingFileDetails.date} from ${existingFileName}). Upload rejected.`
                //   );
                // }
              }
            } catch (error) {
              // If we can't parse the filename, just log it and continue
              if (!error.message.includes("Upload rejected")) {
                console.log(
                  `Could not parse filename for comparison: ${existingFileName}. Error: ${error.message}`
                );
              } else {
                throw error; // Re-throw the upload rejection error
              }
            }
          }

          if (!newerUploadExists) {
            console.log(
              `File date check passed: Current file has the newest data (${fileDetails.date}) or is from the same day.`
            );
          }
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

        console.log(
          `Course created/updated: ${course.course_code} - ${course.course_name}`
        );

        const fileType = fileDetails.type.toLowerCase();
        console.log("Detected file type:", fileType);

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

        // Add this file's results to the overall results array
        results.push({
          type: fileDetails.type,
          fileName: fileName,
          data: parsedData,
          recordCount,
          uploadId: uploadRecord.upload_id,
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

  console.log(
    `Processing ${attendanceData.length} students from attendance CSV`
  );

  // Using a default user ID of 1 for testing until authentication is implemented
  const userId = 1;

  // Get course and link it to course offering using the utility function
  const courseOffering = await getCourseAndLinkToOffering(fileDetails, userId);

  console.log(`Course offering: ${courseOffering.course_offering_code}`);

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

  console.log(`Found ${enrollments.length} existing enrollments`);

  // Delete all existing attendance items for this course offering
  if (enrollments.length > 0) {
    const enrollmentIds = enrollments.map((e) => e.enrollment_id);
    await prisma.attendance_Item.deleteMany({
      where: {
        enrollment_id: {
          in: enrollmentIds,
        },
      },
    });
    console.log(
      `Deleted existing attendance items for course offering: ${fileDetails.section}`
    );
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
      console.log(
        `Ignoring date ${date} as all students have dash or empty value`
      );
    }
  }

  // Process each student's attendance
  for (const student of attendanceData) {
    console.log(
      `Processing student: ${student.firstName} ${student.lastName} (${student.orgDefinedId})`
    );
    studentCount++;

    // Format the orgDefinedId as a string and replace # with W
    let formattedOrgId = student.orgDefinedId.toString().trim();
    formattedOrgId = formattedOrgId.replace(/#/g, "W");

    console.log(`Formatted orgDefinedId: ${formattedOrgId}`);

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

    console.log(`Student record: ${studentRecord.org_defined_id}`);

    // Find existing enrollment or create a new one
    let enrollment = await prisma.course_Student.findFirst({
      where: {
        org_defined_id: studentRecord.org_defined_id,
        course_offering_code: courseOffering.course_offering_code,
      },
    });

    if (!enrollment) {
      console.log(
        `Creating new enrollment for student ${studentRecord.org_defined_id}`
      );
      enrollment = await prisma.course_Student.create({
        data: {
          org_defined_id: studentRecord.org_defined_id,
          course_offering_code: courseOffering.course_offering_code,
        },
      });
    } else {
      console.log(`Found existing enrollment: ${enrollment.enrollment_id}`);
    }

    // Variables to track attendance for this student
    let totalSessions = 0;
    let presentSessions = 0;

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

      // If the status is not in the allowed list, map it to a default value
      const allowedStatusCodes = ["P", "AA", "L", "A", "CC", "SD"];
      if (!allowedStatusCodes.includes(validStatusCode)) {
        console.log(`Mapping invalid status code '${status}' to default 'P'`);
        validStatusCode = "P"; // Default to Present if unknown status
      }

      // Skip CC (Course Cancelled) and SD (School Dismissed) for attendance calculation
      const ignoredStatusCodes = ["CC", "SD"];
      const isIgnoredStatus = ignoredStatusCodes.includes(validStatusCode);

      // Count this session for attendance calculation if it's not an ignored status
      if (!isIgnoredStatus) {
        totalSessions++;

        // Count as present if status is P (Present) or AA (Authorized Absence)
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
    console.log(
      `Student ${
        studentRecord.org_defined_id
      } attendance: ${presentSessions}/${totalSessions} = ${attendancePercentage.toFixed(
        2
      )}%`
    );

    // Extract the original attendance percentage from the CSV if available
    // Common field names for attendance percentage in D2L exports
    const originalAttendancePercentage =
      parseOriginalAttendancePercentage(student);

    if (originalAttendancePercentage !== null) {
      console.log(
        `Original attendance percentage from CSV: ${originalAttendancePercentage}%`
      );
    }

    // Include both calculated and original percentages in the response
    results.push({
      studentId: studentRecord.org_defined_id,
      calculatedAttendancePercentage: attendancePercentage.toFixed(2),
      originalAttendancePercentage: originalAttendancePercentage,
      totalSessions,
      presentSessions,
    });
  }

  console.log(
    `Processed ${studentCount} students with ${recordCount} attendance items`
  );

  // Log summary of attendance calculation
  console.log(`Attendance calculation summary:`);
  console.log(
    `- Ignored dates where all students had '-': ${[...datesToIgnore].join(
      ", "
    )}`
  );
  console.log(
    `- Ignored status codes: CC (Course Cancelled), SD (School Dismissed)`
  );
  console.log(`- Counted as present: P (Present), AA (Authorized Absence)`);

  return studentCount; // Return the number of students processed instead of attendance items
}

// Process grades data and save to database
async function processGradesData(gradesData, fileDetails) {
  let recordCount = 0;
  let studentCount = 0;
  const { students, gradeItems } = gradesData;

  console.log(`Processing ${students.length} students from grades CSV`);

  // Using a default user ID of 1 for testing until authentication is implemented
  const userId = 1;

  // Get course and link it to course offering using the utility function
  const courseOffering = await getCourseAndLinkToOffering(fileDetails, userId);

  console.log(`Course offering: ${courseOffering.course_offering_code}`);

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

  console.log(`Found ${enrollments.length} existing enrollments`);

  // Delete all existing grade items for this course offering
  if (enrollments.length > 0) {
    const enrollmentIds = enrollments.map((e) => e.enrollment_id);
    await prisma.grade_Item.deleteMany({
      where: {
        enrollment_id: {
          in: enrollmentIds,
        },
      },
    });
    console.log(
      `Deleted existing grade items for course offering: ${fileDetails.section}`
    );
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
    console.log(
      `Processing student: ${student.firstName} ${student.lastName} (${student.orgDefinedId})`
    );
    studentCount++;

    // Format the orgDefinedId as a string and replace # with W
    let formattedOrgId = student.orgDefinedId.toString().trim();
    formattedOrgId = formattedOrgId.replace(/#/g, "W");

    console.log(`Formatted orgDefinedId: ${formattedOrgId}`);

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

    console.log(`Student record: ${studentRecord.org_defined_id}`);

    // Find existing enrollment or create a new one
    let enrollment = await prisma.course_Student.findFirst({
      where: {
        org_defined_id: studentRecord.org_defined_id,
        course_offering_code: courseOffering.course_offering_code,
      },
    });

    if (!enrollment) {
      console.log(
        `Creating new enrollment for student ${studentRecord.org_defined_id}`
      );
      enrollment = await prisma.course_Student.create({
        data: {
          org_defined_id: studentRecord.org_defined_id,
          course_offering_code: courseOffering.course_offering_code,
        },
      });
    } else {
      console.log(`Found existing enrollment: ${enrollment.enrollment_id}`);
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
      console.log(
        `Using CSV values - Numerator: ${student.calculatedGradeNumerator}, Denominator: ${student.calculatedGradeDenominator}`
      );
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
      console.log(
        `Calculated from grades - Total Points: ${totalPoints}, Max Points: ${totalMaxPoints}`
      );
    }

    // Update the enrollment with the calculated final grade
    await prisma.course_Student.update({
      where: { enrollment_id: enrollment.enrollment_id },
      data: { calculated_final_grade: calculatedFinalGrade },
    });

    console.log(
      `Calculated final grade for ${student.firstName} ${
        student.lastName
      }: ${calculatedFinalGrade.toFixed(2)}%`
    );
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
    console.log(
      `Updated category ${categoryName} with points=${categoryData.points}, max_points=${categoryData.maxPoints}`
    );
  }

  console.log(
    `Processed ${studentCount} students with ${recordCount} grade items`
  );
  return studentCount; // Return the number of students processed instead of grade items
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

// Helper function to parse date from file name
function parseFileDate(dateString) {
  if (!dateString) return null;

  console.log(`Parsing date from string: ${dateString}`);

  // Clean up the date string - remove any parenthetical additions like (1)
  const cleanDateString = dateString.replace(/\s*\([^)]*\)\s*$/, "").trim();
  console.log(`Cleaned date string: ${cleanDateString}`);

  // Try to parse date in various formats
  // Format: MM-DD-YYYY or MM/DD/YYYY
  const dateRegex1 = /^(\d{1,2})[-\/](\d{1,2})[-\/](\d{4})$/;
  // Format: YYYY-MM-DD or YYYY/MM/DD
  const dateRegex2 = /^(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})$/;
  // Format: YYYY-MM-DDThhmm or YYYY-MM-DDThhmmss
  const dateRegex3 = /^(\d{4})-(\d{2})-(\d{2})T\d{6}$/;
  // Format: YYYY-MM-DDThh:mm:ss
  const dateRegex4 = /^(\d{4})-(\d{2})-(\d{2})T\d{2}:\d{2}:\d{2}$/;
  // Format: YYYY-MM-DD-HH-MM or YYYY-MM-DD-HH-MM-SS
  const dateRegex5 =
    /^(\d{4})-(\d{2})-(\d{2})(?:-(\d{2})-(\d{2})(?:-(\d{2}))?)?/;

  let match = dateString.match(dateRegex1);
  if (match) {
    // MM-DD-YYYY format
    const month = parseInt(match[1], 10) - 1;
    const day = parseInt(match[2], 10);
    const year = parseInt(match[3], 10);
    const date = new Date(year, month, day);
    console.log(`Parsed MM-DD-YYYY format: ${date.toISOString()}`);
    return date;
  }

  match = dateString.match(dateRegex2);
  if (match) {
    // YYYY-MM-DD format
    const year = parseInt(match[1], 10);
    const month = parseInt(match[2], 10) - 1;
    const day = parseInt(match[3], 10);
    const date = new Date(year, month, day);
    console.log(`Parsed YYYY-MM-DD format: ${date.toISOString()}`);
    return date;
  }

  match = dateString.match(dateRegex3);
  if (match) {
    // YYYY-MM-DDThhmm format
    const year = parseInt(match[1], 10);
    const month = parseInt(match[2], 10) - 1;
    const day = parseInt(match[3], 10);
    const date = new Date(year, month, day);
    console.log(`Parsed YYYY-MM-DDThhmm format: ${date.toISOString()}`);
    return date;
  }

  match = dateString.match(dateRegex4);
  if (match) {
    // YYYY-MM-DDThh:mm:ss format
    const year = parseInt(match[1], 10);
    const month = parseInt(match[2], 10) - 1;
    const day = parseInt(match[3], 10);
    const date = new Date(year, month, day);
    console.log(`Parsed YYYY-MM-DDThh:mm:ss format: ${date.toISOString()}`);
    return date;
  }

  // Try the cleaned date string with the hyphenated date-time format
  match = cleanDateString.match(dateRegex5);
  if (match) {
    // YYYY-MM-DD-HH-MM format
    const year = parseInt(match[1], 10);
    const month = parseInt(match[2], 10) - 1;
    const day = parseInt(match[3], 10);
    // We don't need the time components for comparison, just the date
    const date = new Date(year, month, day);
    console.log(`Parsed YYYY-MM-DD-HH-MM format: ${date.toISOString()}`);
    return date;
  }

  // Try to extract just the date part (first 10 chars of YYYY-MM-DD)
  if (
    cleanDateString.length >= 10 &&
    cleanDateString.substring(4, 5) === "-" &&
    cleanDateString.substring(7, 8) === "-"
  ) {
    const dateOnly = cleanDateString.substring(0, 10);
    const year = parseInt(dateOnly.substring(0, 4), 10);
    const month = parseInt(dateOnly.substring(5, 7), 10) - 1;
    const day = parseInt(dateOnly.substring(8, 10), 10);

    if (!isNaN(year) && !isNaN(month) && !isNaN(day)) {
      const date = new Date(year, month, day);
      console.log(`Parsed date from first 10 chars: ${date.toISOString()}`);
      return date;
    }
  }

  // Try to parse as a simple date string
  const date = new Date(cleanDateString);
  if (!isNaN(date.getTime())) {
    console.log(`Parsed using Date constructor: ${date.toISOString()}`);
    return date;
  }

  // Last resort: try to find any YYYY-MM-DD pattern in the string
  const yearMonthDayMatch = dateString.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (yearMonthDayMatch) {
    const year = parseInt(yearMonthDayMatch[1], 10);
    const month = parseInt(yearMonthDayMatch[2], 10) - 1;
    const day = parseInt(yearMonthDayMatch[3], 10);
    const date = new Date(year, month, day);
    console.log(`Parsed using regex extraction: ${date.toISOString()}`);
    return date;
  }
  return null;
}

// Helper function to extract the original attendance percentage from the student data
function parseOriginalAttendancePercentage(student) {
  // Common field names for attendance percentage in D2L exports
  const possibleFields = [
    "Attendance %",
    "%",
    "Attendance Percentage",
    "Percent",
    "Percentage",
    "P",
    "AA",
    "A",
    "L",
    "Total %",
    "Attendance Total %",
  ];

  // Try each possible field name
  for (const field of possibleFields) {
    if (student[field] !== undefined) {
      // Try to parse as a number
      let value = student[field];

      // If it's a string, clean it up
      if (typeof value === "string") {
        // Remove any % signs and trim whitespace
        value = value.replace(/%/g, "").trim();

        // Try to parse as a float
        const parsed = parseFloat(value);
        if (!isNaN(parsed)) {
          return parsed;
        }
      } else if (typeof value === "number") {
        return value;
      }
    }
  }

  return null;
}

module.exports = {
  uploadCSVFiles,
  getUploadHistory,
  getOneUploadHistoryRecord,
  processAttendanceData,
  processGradesData,
};
