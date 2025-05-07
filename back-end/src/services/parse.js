const fs = require("fs");
const Papa = require("papaparse");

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
          let orgDefinedId = row["Org Defined ID"];

          if (orgDefinedId) {
            orgDefinedId = orgDefinedId.toString().trim();

            // First replace any # characters with W if they exist
            if (orgDefinedId.includes('#')) {
              orgDefinedId = orgDefinedId.replace(/#/g, "W");
            }

            // Always add 'W' prefix if it doesn't already start with 'W'
            if (!orgDefinedId.startsWith('W')) {
              orgDefinedId = 'W' + orgDefinedId;
            }
          }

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
          let orgDefinedId = row["OrgDefinedId"];

          if (orgDefinedId) {
            orgDefinedId = orgDefinedId.toString().trim();

            // First replace any # characters with W if they exist
            if (orgDefinedId.includes('#')) {
              orgDefinedId = orgDefinedId.replace(/#/g, "W");
            }

            // Always add 'W' prefix if it doesn't already start with 'W'
            if (!orgDefinedId.startsWith('W')) {
              orgDefinedId = 'W' + orgDefinedId;
            }
          }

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

// Export the functions for use in other modules
module.exports = {
  parseFileName,
  parseAttendanceCsv,
  parseGradesCsv,
};
