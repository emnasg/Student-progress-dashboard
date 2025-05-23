const fs = require("fs");
const Papa = require("papaparse");

const csvParserHelper = require('../helpers/csvParserHelper');
const {sendErrorResponse, sendSuccessResponse} = require('../helpers/responseHelper');
const prisma = require('../prismaClient');
const messages = require('../helpers/messagesHelper');
const attendanceService = require('../services/attendanceService');
const attendanceStatusService = require("../services/attendanceStatusService");
const courseStudentService = require("../services/courseStudentService");





// Returns an object with the following properties:
// {
//   courseCode: string,
//   section: string,
//   courseName: string,
//   teacherName: string,
//   type: string,
//   date: string
// }
function parseFileName(filePath) {

  // Find the last dot in the file path to remove the file extension
  const lastDotIndex = filePath.lastIndexOf(".");
  if (lastDotIndex !== -1) {
    filePath = filePath.slice(0, lastDotIndex);
  }

  // Extract the file components by splitting on underscores
  const parts = filePath.split("_");

  // The first part contains course code, course name, teacher name, and possibly section
  const mainPart = parts[0];

  // Extract course code using regex - looking for a pattern like XXXX#### at the beginning
  const courseCodeRegex = /^([A-Z]{4})(\d{4})/;
  const courseMatch = mainPart.match(courseCodeRegex);

  if (!courseMatch) {
    throw new Error(
      "Could not identify course code in the format XXXX#### at the beginning of the filename"
    );
  }

  const coursePrefix = courseMatch[1]; // e.g., "WEBD"
  const courseNumber = courseMatch[2]; // e.g., "5555"
  const courseCode = coursePrefix + courseNumber; // e.g., "WEBD5555"

  // Extract teacher name - typically in the format "LastName,FirstName"
  const teacherNameRegex = /([A-Z][a-z]+),([A-Z][a-z]+)/;
  const teacherMatch = mainPart.match(teacherNameRegex);

  if (!teacherMatch) {
    throw new Error(
      "Could not identify teacher name in the format 'LastName,FirstName'"
    );
  }

  const teacherName = teacherMatch[0];
  const teacherIndex = mainPart.indexOf(teacherName);

  // Look for section/offering code - it could be before or after the teacher name
  let section = "";
  let sectionBeforeTeacher = false;

  // First, check if there are exactly 4 digits right after the course code (old format)
  const sectionAfterCourseRegex = new RegExp(`^${courseCode}(\\d{4})`);
  const sectionAfterCourseMatch = mainPart.match(sectionAfterCourseRegex);

  if (sectionAfterCourseMatch) {
    section = sectionAfterCourseMatch[1];
    sectionBeforeTeacher = true;
  } else {
    // Check if there are 4 digits after the teacher name
    const afterTeacherPart = mainPart.substring(
      teacherIndex + teacherName.length
    );

    // Look for 4 consecutive digits
    const digitMatch = afterTeacherPart.match(/(\d{4})/);
    if (digitMatch) {
      section = digitMatch[1];
    } else {
      // If we still don't have a section, look for any 4-digit number in the main part
      // that is not the course number
      const allDigitMatches = [...mainPart.matchAll(/(\d{4})/g)];

      // Filter out the course number we already identified
      const potentialSections = allDigitMatches
        .map((match) => match[1])
        .filter((digits) => digits !== courseNumber);

      if (potentialSections.length > 0) {
        section = potentialSections[0]; // Take the first potential section code

        // Determine if this section is before or after the teacher name
        const sectionIndex = mainPart.indexOf(section);
        sectionBeforeTeacher = sectionIndex < teacherIndex;
      }
    }
  }

  // Extract course name
  let courseName = "";
  if (sectionBeforeTeacher) {
    // If section is before teacher, course name is between course code + section and teacher name
    const courseNameStartIndex = courseCode.length + section.length;
    courseName = mainPart.substring(courseNameStartIndex, teacherIndex).trim();
  } else {
    // If section is after teacher or not found, course name is between course code and teacher name
    const courseNameStartIndex = courseCode.length;
    courseName = mainPart.substring(courseNameStartIndex, teacherIndex).trim();
  }

  // Clean up course name - remove any parenthetical sections like (B)
  courseName = courseName.replace(/\([A-Z]\)/g, "").trim();

  // Extract type from the second part (if available)
  const type = parts.length > 1 ? parts[1] : "";

  // Extract date from the last part (if available)
  const date = parts.length > 2 ? parts[parts.length - 1] : "";

  // Check if the section is actually in the filename
  if (filePath.indexOf(section) === -1) {
    console.warn(
      `Warning: Extracted section code ${section} not found in original filename. This might be incorrect.`
    );

    // Try to find the actual section code in the filename by looking at all 4-digit sequences
    const allDigitsInFilename = [...filePath.matchAll(/(\d{4})/g)];

    // Filter out the course number and already extracted section
    const otherDigitSequences = allDigitsInFilename
      .map((match) => match[1])
      .filter((digits) => digits !== courseNumber && digits !== section);

    if (otherDigitSequences.length > 0) {
      section = otherDigitSequences[0];
    }
  }

  const result = {
    courseCode,
    section,
    courseName,
    teacherName,
    type,
    date,
  };

  return result;
}

// Returns a Promise that resolves to an array of student objects with the following structure:
// [{
//    firstName: string,
//    lastName: string,
//    username: string,
//    orgDefinedId: string,
//    attendance: object,
//    ...summaryFields
// }]
function parseAttendanceCsv(fileContent) {
  return new Promise((resolve, reject) => {
    const results = []; // Array to store parsed student data
    let headers = []; // Array to store CSV headers

    Papa.parse(fileContent, {
      header: true, // Treat the first row as headers
      skipEmptyLines: true, // Skip empty lines in the CSV
      transformHeader: (header) => header.trim().replace(/^"|"$/g, ""), // Clean up headers
      complete: (parsedData) => {
        headers = parsedData.meta.fields; // Extract headers from the parsed data

        // Determine the range of attendance and summary headers
        const attendanceEndIndex = headers.indexOf("P");
        const attendanceHeaders = headers.slice(4, attendanceEndIndex);
        const summaryHeaders = headers.slice(attendanceEndIndex);

        // Process each row of the CSV
        parsedData.data.forEach((row) => {
          // Get the org defined ID and always add a 'W' prefix

          //LEGASOV START
          //CHANGE THIS TO USE THE HELPER FUNCTION

          let orgDefinedId = csvParserHelper.processOrgDefinedId(row["Org Defined ID"]);

          //LEGASOV END

          const studentData = {
            firstName: row["First Name"],
            lastName: row["Last Name"],
            username: row["Username"],
            orgDefinedId: orgDefinedId,
            attendance: {}, // Object to store attendance data
          };

          // Populate attendance data
          attendanceHeaders.forEach((header) => {
            studentData.attendance[header] = row[header];
          });

          // Populate summary data
          summaryHeaders.forEach((header) => {
            studentData[header] = row[header];
          });

          results.push(studentData); // Add the student data to the results array
        });

        resolve(results); // Resolve the promise with the parsed results
      },
      error: (error) => {
        reject(error); // Reject the promise if an error occurs
      },
    });
  });
}

// Returns a Promise that resolves to an object with the following structure:
// {
//   students: array of student objects,
//   gradeItems: array of grade item metadata
// }
// Each student object has the following structure:
// {
//   orgDefinedId: string,
//   lastName: string,
//   firstName: string,
//   grades: array of grade objects
//   ...summaryFields
// }
// Each grade object has the following structure:
// {
//   itemName: string,
//   score: number,
//   maxPoints: number,
//   weight: number,
//   category: string,
//   categoryWeight: number
// }
function parseGradesCsv(fileContent) {
  return new Promise((resolve, reject) => {
    let headers = []; // Array to store CSV headers
    const gradeItems = []; // Array to store grade item metadata
    const results = []; // Array to store parsed student data

    Papa.parse(fileContent, {
      header: true, // Treat the first row as headers
      skipEmptyLines: true, // Skip empty lines in the CSV
      transformHeader: (header) => header.trim().replace(/^"|"$/g, ""), // Clean up headers
      complete: (parsedData) => {
        headers = parsedData.meta.fields; // Extract headers from the parsed data

        // Extract grade item metadata from headers
        headers.forEach((header) => {
          // Try to match different possible grade header formats
          // First, try the standard D2L format
          let match = header.match(
            /^(.*?)\s+Points\s+Grade\s+<Numeric\s+MaxPoints:(\d+(?:\.\d+)?)\s+Weight:(\d+(?:\.\d+)?)\s+Category:([^>]+?)\s+CategoryWeight:(\d+(?:\.\d+)?)>/i
          );

          // If that doesn't match, try a more relaxed pattern
          if (!match) {
            match = header.match(/^(.*?)\s+Points\s+Grade/i);
            if (match) {
              // Use default values for missing attributes
              gradeItems.push({
                name: match[1].trim(),
                maxPoints: 100, // Default max points
                weight: 100, // Default weight
                category: "Uncategorized",
                categoryWeight: 100,
              });
              return; // Skip to next header
            }
          }

          if (match) {
            const gradeItem = {
              name: match[1].trim(),
              maxPoints: match[2] ? parseFloat(match[2]) : 100,
              weight: match[3] ? parseFloat(match[3]) : 100,
              category: match[4] ? match[4].trim() : "Uncategorized",
              categoryWeight: match[5] ? parseFloat(match[5]) : 100,
            };
            gradeItems.push(gradeItem);
          }
        });

        // Process each row of the CSV
        parsedData.data.forEach((row) => {
          // Get the org defined ID and always add a 'W' prefix

          //CHANGE THIS TO USE THE HELPER FUNCTION
          //Legasov
          let orgDefinedId = csvParserHelper.processOrgDefinedId(row["OrgDefinedId"]);

          const student = {
            orgDefinedId: orgDefinedId,
            lastName: row["Last Name"],
            firstName: row["First Name"],
            grades: [], // Array to store grades for the student
            // Extract calculated final grade numerator and denominator if available
            calculatedGradeNumerator: row["Calculated Final Grade Numerator"]
              ? parseFloat(row["Calculated Final Grade Numerator"])
              : null,
            calculatedGradeDenominator: row[
              "Calculated Final Grade Denominator"
            ]
              ? parseFloat(row["Calculated Final Grade Denominator"])
              : null,
          };

          // Populate grades for each grade item
          gradeItems.forEach((item) => {
            // Try different possible formats for the grade column
            let grade = null;

            // First try the standard D2L format
            const standardHeader = `${item.name} Points Grade <Numeric MaxPoints:${item.maxPoints} Weight:${item.weight} Category:${item.category} CategoryWeight:${item.categoryWeight}>`;
            if (row[standardHeader] !== undefined) {
              grade = row[standardHeader];
            }

            // If that doesn't work, try a simpler format
            if (grade === null) {
              // Look for any header that contains the item name and "Points Grade"
              for (const header of headers) {
                if (
                  header.includes(item.name) &&
                  header.includes("Points Grade")
                ) {
                  grade = row[header];
                  if (grade !== undefined) {
                    break;
                  }
                }
              }
            }

            // If we found a grade value, add it to the student's grades
            if (grade !== null && grade !== undefined) {
              // Convert to number and handle empty strings
              const scoreValue = grade.trim() === "" ? 0 : parseFloat(grade);

              student.grades.push({
                itemName: item.name,
                score: isNaN(scoreValue) ? 0 : scoreValue,
                maxPoints: item.maxPoints,
                weight: item.weight,
                category: item.category,
                categoryWeight: item.categoryWeight,
              });
            }
          });

          results.push(student); // Add the student data to the results array
        });

        resolve({ students: results, gradeItems }); // Resolve the promise with the parsed results and grade items
      },
      error: (error) => {
        reject(error); // Reject the promise if an error occurs
      },
    });
  });
}

// Helper function to parse date from file name
function parseFileDate(dateString) {
  if (!dateString) return null;

  
  // Clean up the date string - remove any parenthetical additions like (1)
  const cleanDateString = dateString.replace(/\s*\([^)]*\)\s*$/, "").trim();
  
  //LEGASOV START
  
  let dateMatch = csvParserHelper.dateExtractor(cleanDateString, csvParserHelper.dateRegexObject.dateRegex1.dateRegex1);
  if (dateMatch != null) { return dateMatch; }
  
  dateMatch = csvParserHelper.dateExtractor(cleanDateString, csvParserHelper.dateRegexObject.dateRegex2.dateRegex1);
  if (dateMatch != null) { return dateMatch; }
  
  dateMatch = csvParserHelper.dateExtractor(cleanDateString, csvParserHelper.dateRegexObject.dateRegex3.dateRegex1);
  if (dateMatch != null) { return dateMatch; }
  
  dateMatch = csvParserHelper.dateExtractor(cleanDateString, csvParserHelper.dateRegexObject.dateRegex4.dateRegex1);
  if (dateMatch != null) { return dateMatch; }
  
  dateMatch = csvParserHelper.dateExtractor(cleanDateString, csvParserHelper.dateRegexObject.dateRegex5.dateRegex1);
  if (dateMatch != null) { return dateMatch; }
  
  console.log("🚀 ~ Code reached here!!!!");
  //LEGASOV END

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
      return date;
    }
  }

  // Try to parse as a simple date string
  const date = new Date(cleanDateString);
  if (!isNaN(date.getTime())) {
    return date;
  }

  // Last resort: try to find any YYYY-MM-DD pattern in the string

  //LEGASOV START

  const yearMonthDayMatch = csvParserHelper.dateExtractor(cleanDateString, csvParserHelper.dateRegexObject.dateRegex5.regex);
  if (yearMonthDayMatch != null) { return yearMonthDayMatch; }

  //LEGASOV END
  return null;
}

// Helper function to extract the original attendance percentage from the student data
function parseOriginalAttendancePercentage(student) {
  // Check if the student object has the % Attendance field (most common in D2L exports)
  if (student["% Attendance"] !== undefined) {
    // Try to parse as a number
    let value = student["% Attendance"];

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

  // If we couldn't find the attendance percentage directly,
  // calculate it from the P, A, AA, and L counts if available
  if (student["P"] !== undefined) {
    const present = parseInt(student["P"]) || 0;
    const absent = parseInt(student["A"]) || 0;
    const approvedAbsent = parseInt(student["AA"]) || 0;
    const late = parseInt(student["L"]) || 0;

    const totalSessions = present + absent + approvedAbsent + late;
    if (totalSessions > 0) {
      // Count P, AA, and L as present for attendance calculation
      const presentEquivalent = present + approvedAbsent + late;
      return (presentEquivalent / totalSessions) * 100;
    }
  }

  // For debugging
  console.log(
    "Could not find attendance percentage for student:",
    student.orgDefinedId
  );
  console.log("Available fields:", Object.keys(student));

  return null;
}

////////////////////////////////////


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
        attendanceStatus = await attendanceStatusService.addAttendanceStatus(validStatusCode);
      }

      // Create attendance item
      let attendanceItem = {
        session_name: date,
        attendance_status_id: attendanceStatus.attendance_status_id,
        enrollment_id: enrollment.enrollment_id,
      }
      await attendanceService.addAttendanceItem(attendanceItem);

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



///////////////////////////////////
// SERVICES ARE HERE

const addCSVHistory = async (csvHistory) => {
  try {
    return await prisma.upload_CSV_History.create({
      data: {
        file_name: csvHistory.fileName,
        faculty_user_id: csvHistory.userId,
        upload_date: new Date(),
        status: "Pending",
        date_added: new Date(),
      },
    });
  } catch (error) {
    throw new Error('Failed to create CSV History');
  }
};

const getTableCounts = async (userId) => {
  try {
    const tableCountsPromise = Promise.all([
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

    return await tableCountsPromise;
  } catch (error) {
    throw new Error('Failed to table count');
  }
};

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

      csvHistoryObject = {
        fileName: fileName,
        userId: userId,
      }

      const uploadRecord = await addCSVHistory(csvHistoryObject);
      
      try {
        // Use parseFileName to determine the type of file
        const fileDetails = parseFileName(fileName);
        
        if (!fileDetails.section || fileDetails.section.trim() === "") {
          throw new Error(
            "Course offering code is missing. Please provide a valid course offering code."
          );
        }
        
        //LEGASOV START
        //BEFORE INSERTS, TABLE ROWS COUNT
        const before = await getTableCounts();
        
        console.log("🚀 ~ uploadCSVFiles ~ before:", before)
        
        //LEGASOV END
        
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

        //LEGASOV START
        //  AFTER ALL INSERTS, TABLE ROWS COUNT

        const after = await getTableCounts();
        console.log('After:', after);

        var addedCounts = {
          course: Number(after.course) - Number(before.course),
          courseStudent: Number(after.courseStudent) - Number(before.courseStudent),
          attendanceStatus: Number(after.attendanceStatus) - Number(before.attendanceStatus),
          gradeCategory: Number(after.gradeCategory) - Number(before.gradeCategory),
          student: Number(after.student) - Number(before.student)
        };
        console.log("🚀 ~ uploadCSVFiles ~ addedCounts:", addedCounts)

        //LEGASOV END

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
}

const getAllUploadHistory = async () => {
    try {
        return await prisma.upload_CSV_History.findMany({
      orderBy: { upload_date: "desc" },
      include: { User: true },
    });
    } catch (error) {
        throw new Error('Failed to retrieve upload history');
    }
};


const getUploadHistoryById = async (uploadId) => {
  try {
    return await prisma.upload_CSV_History.findUnique({
      where: { upload_id: uploadId },
    });
  } catch (error) {
    throw new Error('Failed to fetch Upload History by ID');
  }
};

// Export the functions for use in other modules
module.exports = {
  parseFileName,
  parseAttendanceCsv,
  parseGradesCsv,
  parseOriginalAttendancePercentage,
  parseFileDate,
  addCSVHistory,
  getTableCounts,
  uploadCSVFiles,
  getAllUploadHistory,
  getUploadHistoryById
};
