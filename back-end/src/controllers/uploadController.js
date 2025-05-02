const { parseFileName, parseAttendanceCsv, parseGradesCsv } = require('../services/parse');
const { PrismaClient } = require('@prisma/client');
const { sendSuccessResponse, sendErrorResponse } = require('../helpers/responseHelper');
const messages = require('../helpers/messagesHelper');

const prisma = new PrismaClient();

// Upload CSV files (attendance and grades)
const uploadCSVFiles = async (req, res) => {
  try {
    // Using a default user ID of 1 for testing until authentication is implemented
    const userId = 1;
    
    // Check if files were uploaded
    if (!req.files || req.files.length === 0) {
      return sendErrorResponse(res, 'NO_FILES', 'No files uploaded', 400);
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
          status: 'Pending',
          date_added: new Date()
        },
      });

      try {
        // Use parseFileName to determine the type of file
        const fileDetails = parseFileName(fileName);
        let parsedData;
        let recordCount = 0;

        const fileType = fileDetails.type.toLowerCase();
        console.log('Detected file type:', fileType);
        
        if (fileType === 'attendance') {
          // Process as attendance CSV
          parsedData = await parseAttendanceCsv(fileContent);
          recordCount = await processAttendanceData(parsedData, fileDetails);
        } else if (fileType === 'grades' || fileType === 'gradesexport' || fileType.includes('grades')) {
          // Process as grades CSV
          parsedData = await parseGradesCsv(fileContent);
          recordCount = await processGradesData(parsedData, fileDetails);
        } else {
          throw new Error('Unknown file type. Please upload a valid attendance or grades CSV.');
        }

        // Update the upload record with success status
        await prisma.upload_CSV_History.update({
          where: { upload_id: uploadRecord.upload_id },
          data: {
            status: 'Completed',
            record_count: recordCount,
          },
        });

        // Add this file's results to the overall results array
        results.push({ 
          type: fileDetails.type, 
          fileName: fileName,
          data: parsedData,
          recordCount,
          uploadId: uploadRecord.upload_id
        });
      }
      catch (error) {
        // Update the upload record with error status
        await prisma.upload_CSV_History.update({
          where: { upload_id: uploadRecord.upload_id },
          data: {
            status: 'Failed',
            error_log: error.message,
          },
        });
        
        // Add error information to results
        results.push({
          fileName: fileName,
          error: error.message,
          uploadId: uploadRecord.upload_id
        });
      }
    }
    
    // Send all results back to the frontend
    sendSuccessResponse(res, {
      totalFiles: req.files.length,
      successfulUploads: results.filter(r => !r.error).length,
      failedUploads: results.filter(r => r.error).length,
      results: results
    }, messages.upload.UPLOAD_COMPLETE, 200);
  } catch (error) {
    console.error('CSV upload error:', error);
    sendErrorResponse(res, 'UPLOAD_FAILED', messages.upload.UPLOAD_FAILED, 500, { error: error.message });
  }
};

// Get upload history
const getUploadHistory = async (req, res) => {
  try {
    const history = await prisma.upload_CSV_History.findMany({
      orderBy: { upload_date: 'desc' },
      include: { User: true },
    });
    sendSuccessResponse(res, history, 'Upload history retrieved successfully', 200);
  } catch (error) {
    sendErrorResponse(res, 'HISTORY_FAILED', 'Failed to retrieve upload history', 500, { error: error.message });
  }
};

// Process attendance data and save to database
async function processAttendanceData(attendanceData, fileDetails) {
  let recordCount = 0;

  // First, ensure the course offering exists
  const courseOffering = await prisma.course_offering.upsert({
    where: { course_offering_code: fileDetails.courseCode + fileDetails.section },
    update: {},
    create: {
      course_offering_code: fileDetails.courseCode + fileDetails.section,
      course_code: fileDetails.courseCode,
      course_name: fileDetails.courseName,
    },
  });
  
  // Find all enrollments for this course offering
  const enrollments = await prisma.course_Student.findMany({
    where: {
      course_offering_code: courseOffering.course_offering_code,
    },
    select: {
      enrollment_id: true,
    },
  });
  
  // Delete all existing attendance items for this course offering
  if (enrollments.length > 0) {
    const enrollmentIds = enrollments.map(e => e.enrollment_id);
    await prisma.attendance_Item.deleteMany({
      where: {
        enrollment_id: {
          in: enrollmentIds,
        },
      },
    });
    console.log(`Deleted existing attendance items for course offering: ${fileDetails.courseCode}${fileDetails.section}`);
  }

  // Process each student's attendance
  for (const student of attendanceData) {
    // Ensure student exists
    const studentRecord = await prisma.student.upsert({
      where: { org_defined_id: parseInt(student.orgDefinedId) || 0 },
      update: {
        first_name: student.firstName,
        last_name: student.lastName,
      },
      create: {
        org_defined_id: parseInt(student.orgDefinedId) || 0,
        first_name: student.firstName,
        last_name: student.lastName,
      },
    });

    // Find existing enrollment or create a new one
    let enrollment = await prisma.course_Student.findFirst({
      where: {
        org_defined_id: studentRecord.org_defined_id,
        course_offering_code: courseOffering.course_offering_code,
      },
    });
    
    if (!enrollment) {
      enrollment = await prisma.course_Student.create({
        data: {
          org_defined_id: studentRecord.org_defined_id,
          course_offering_code: courseOffering.course_offering_code,
        },
      });
    }

    // Process attendance records
    for (const [date, status] of Object.entries(student.attendance)) {
      // Skip empty or dash status values
      if (!status || status === '-' || status.trim() === '') {
        continue;
      }
      
      // Map the status to a valid status code if needed
      // Valid status codes: 'P', 'AA', 'L', 'A', 'CC', 'SD'
      let validStatusCode = status;
      
      // If the status is not in the allowed list, map it to a default value
      const allowedStatusCodes = ['P', 'AA', 'L', 'A', 'CC', 'SD'];
      if (!allowedStatusCodes.includes(validStatusCode)) {
        console.log(`Mapping invalid status code '${status}' to default 'P'`);
        validStatusCode = 'P'; // Default to Present if unknown status
      }
      
      // Find or create attendance status
      let attendanceStatus = await prisma.attendance_Status.findFirst({
        where: { status_code: validStatusCode }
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
  }

  return recordCount;
}


// Process grades data and save to database
async function processGradesData(gradesData, fileDetails) {
  let recordCount = 0;
  const { students, gradeItems } = gradesData;

  // First, ensure the course offering exists
  const courseOffering = await prisma.course_offering.upsert({
    where: { course_offering_code: fileDetails.courseCode + fileDetails.section },
    update: {},
    create: {
      course_offering_code: fileDetails.courseCode + fileDetails.section,
      course_code: fileDetails.courseCode,
      course_name: fileDetails.courseName,
    },
  });
  
  // Find all enrollments for this course offering
  const enrollments = await prisma.course_Student.findMany({
    where: {
      course_offering_code: courseOffering.course_offering_code,
    },
    select: {
      enrollment_id: true,
    },
  });
  
  // Delete all existing grade items for this course offering
  if (enrollments.length > 0) {
    const enrollmentIds = enrollments.map(e => e.enrollment_id);
    await prisma.grade_Item.deleteMany({
      where: {
        enrollment_id: {
          in: enrollmentIds,
        },
      },
    });
    console.log(`Deleted existing grade items for course offering: ${fileDetails.courseCode}${fileDetails.section}`);
  }

  // Process each grade category
  const categoryMap = new Map();
  for (const item of gradeItems) {
    if (!categoryMap.has(item.category)) {
      // Find category by name
      let category = await prisma.grade_Category.findFirst({
        where: { category_name: item.category }
      });
      
      // If category doesn't exist, create it
      if (!category) {
        category = await prisma.grade_Category.create({
          data: {
            category_name: item.category,
            category_weight: item.categoryWeight,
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
    }
  }

  // Process each student's grades
  for (const student of students) {
    // Ensure student exists
    const studentRecord = await prisma.student.upsert({
      where: { org_defined_id: parseInt(student.orgDefinedId) || 0 },
      update: {
        first_name: student.firstName,
        last_name: student.lastName,
      },
      create: {
        org_defined_id: parseInt(student.orgDefinedId) || 0,
        first_name: student.firstName,
        last_name: student.lastName,
      },
    });

    // Find existing enrollment or create a new one
    let enrollment = await prisma.course_Student.findFirst({
      where: {
        org_defined_id: studentRecord.org_defined_id,
        course_offering_code: courseOffering.course_offering_code,
      },
    });
    
    if (!enrollment) {
      enrollment = await prisma.course_Student.create({
        data: {
          org_defined_id: studentRecord.org_defined_id,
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

      recordCount++;
    }
  }

  return recordCount;
}

module.exports = {
  uploadCSVFiles,
  getUploadHistory
};