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

  // Extract the first 8 characters as the course code
  const courseCode = filePath.slice(0, 8);

  let courseDetails = filePath.slice(8); // Extract the remaining part of the file name

  // Check if the next 4 characters represent a section (offering code)
  const possibleSection = courseDetails.slice(0, 4);
  if (!/^\d{4}$/.test(possibleSection)) {
    throw new Error("Missing or invalid course offering code. Expected format: 4 digits");
  }
  
  const section = possibleSection; // Assign the section (now required)
  courseDetails = courseDetails.slice(4); // Remove the section from course details

  // Find the first underscore to separate course and teacher names
  const firstUnderscorePos = courseDetails.indexOf("_");
  const courseAndTeacherNames = courseDetails.slice(0, firstUnderscorePos);

  // Extract the teacher's name using a regex pattern
  const teacherNameMatch = courseAndTeacherNames.match(
    /([A-Z][a-z]+),[A-Z][a-z]+$/
  );
  if (!teacherNameMatch) {
    throw new Error("Could not find teacher name."); // Throw an error if teacher name is not found
  }

  // Separate the course name and teacher name
  const teacherStartIndex = courseAndTeacherNames.indexOf(teacherNameMatch[0]);
  const courseName = courseAndTeacherNames.slice(0, teacherStartIndex).trim();
  const teacherName = courseAndTeacherNames.slice(teacherStartIndex).trim();

  // Extract type and date from the remaining part of the file name
  const typeAndDatePart = courseDetails.slice(firstUnderscorePos + 1);
  const secondUnderscorePos = typeAndDatePart.indexOf("_");
  const lastUnderscorePos = typeAndDatePart.lastIndexOf("_");

  const type = typeAndDatePart.slice(0, secondUnderscorePos).trim(); // Extract type
  const dateRaw = typeAndDatePart.slice(lastUnderscorePos + 1).trim(); // Extract date

  // Return the parsed details as an object
  return {
    courseCode,
    section,
    courseName,
    teacherName,
    type,
    date: dateRaw,
  };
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
          const studentData = {
            firstName: row["First Name"],
            lastName: row["Last Name"],
            username: row["Username"],
            orgDefinedId: row["Org Defined ID"],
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
          const match = header.match(
            /^(.*) Points Grade <Numeric MaxPoints:(\d+)? Weight:(\d+)? Category:(.*?) CategoryWeight:(\d+)>$/
          );
          if (match) {
            gradeItems.push({
              name: match[1].trim(),
              maxPoints: match[2] ? parseFloat(match[2]) : null,
              weight: match[3] ? parseFloat(match[3]) : null,
              category: match[4].trim(),
              categoryWeight: match[5] ? parseFloat(match[5]) : null,
            });
          }
        });

        // Process each row of the CSV
        parsedData.data.forEach((row) => {
          const student = {
            orgDefinedId: row["OrgDefinedId"],
            lastName: row["Last Name"],
            firstName: row["First Name"],
            grades: [], // Array to store grades for the student
          };

          // Populate grades for each grade item
          gradeItems.forEach((item) => {
            const grade =
              row[
                `${item.name} Points Grade <Numeric MaxPoints:${item.maxPoints} Weight:${item.weight} Category:${item.category} CategoryWeight:${item.categoryWeight}>`
              ];
            if (grade) {
              student.grades.push({
                itemName: item.name,
                score: parseFloat(grade),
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
