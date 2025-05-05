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

  // Extract course code and section using regex
  // Format is expected to be: WEBD5555 (course code) followed by 7788 (offering code)
  const courseCodeRegex = /^([A-Z]{4})(\d{4})(\d{4})/;
  const match = filePath.match(courseCodeRegex);
  
  if (!match) {
    throw new Error("Invalid file name format. Expected format: XXXX######## (e.g., WEBD55557788)");
  }
  
  const coursePrefix = match[1]; // e.g., "WEBD"
  const courseNumber = match[2]; // e.g., "5555"
  const section = match[3]; // e.g., "7788"
  
  const courseCode = coursePrefix + courseNumber; // e.g., "WEBD5555"
  
  let courseDetails = filePath.slice(coursePrefix.length + courseNumber.length + section.length); // Extract the remaining part of the file name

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

        // Print all headers for debugging
        console.log('CSV Headers:', headers);
        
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
              console.log(`Found grade item with simplified pattern: ${match[1]}`);
              // Use default values for missing attributes
              gradeItems.push({
                name: match[1].trim(),
                maxPoints: 100, // Default max points
                weight: 100,    // Default weight
                category: 'Uncategorized',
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
              category: match[4] ? match[4].trim() : 'Uncategorized',
              categoryWeight: match[5] ? parseFloat(match[5]) : 100,
            };
            
            console.log(`Found grade item: ${gradeItem.name} (${gradeItem.category})`);
            gradeItems.push(gradeItem);
          }
        });

        // Process each row of the CSV
        parsedData.data.forEach((row) => {
          const student = {
            orgDefinedId: row["OrgDefinedId"],
            lastName: row["Last Name"],
            firstName: row["First Name"],
            grades: [], // Array to store grades for the student
            // Extract calculated final grade numerator and denominator if available
            calculatedGradeNumerator: row["Calculated Final Grade Numerator"] ? parseFloat(row["Calculated Final Grade Numerator"]) : null,
            calculatedGradeDenominator: row["Calculated Final Grade Denominator"] ? parseFloat(row["Calculated Final Grade Denominator"]) : null,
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
                if (header.includes(item.name) && header.includes('Points Grade')) {
                  grade = row[header];
                  if (grade !== undefined) {
                    console.log(`Found grade for ${item.name} using header: ${header}`);
                    break;
                  }
                }
              }
            }
            
            // If we found a grade value, add it to the student's grades
            if (grade !== null && grade !== undefined) {
              // Convert to number and handle empty strings
              const scoreValue = grade.trim() === '' ? 0 : parseFloat(grade);
              
              student.grades.push({
                itemName: item.name,
                score: isNaN(scoreValue) ? 0 : scoreValue,
                maxPoints: item.maxPoints,
                weight: item.weight,
                category: item.category,
                categoryWeight: item.categoryWeight,
              });
              
              console.log(`Added grade for ${student.firstName}: ${item.name} = ${scoreValue}/${item.maxPoints}`);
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
