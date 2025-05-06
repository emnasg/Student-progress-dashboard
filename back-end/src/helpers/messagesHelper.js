const messages = {
  auth: {
    LOGIN_SUCCESS: 'Login successful',
    INVALID_CREDENTIALS: 'Invalid email or password',
    AUTH_FAILED: 'Authentication failed. Please check your credentials.'
  },
  courseOffering: {
    FETCH_SUCCESS: 'Course offerings fetched successfully',
    FETCH_FAILED: 'Failed to fetch course offerings',
    ARCHIVE_SUCCESS: 'Course offering archive toggled successfully',
    ARCHIVE_FAILED: 'Course offering archive toggle failed',
  },
  error: {
    INTERNAL_SERVER_ERROR: 'An unexpected server error occurred',
    NOT_FOUND: 'Resource not found',
    INVALID_REQUEST: 'Invalid request parameters'
  },
  upload: {
    UPLOAD_COMPLETE: 'File upload complete',
    UPLOAD_FAILED: 'File upload failed',
  },
  attendanceStatuses: {
    FETCH_SUCCESS: 'Attendance status(es) fetched successfully',
    FETCH_FAILED: 'Failed to fetch attendance status record(s)',
  },
  student: {
    FETCH_SUCCESS: 'Student fetched successfully',
    FETCH_FAILED: 'Failed to fetch student',
    NOT_FOUND: 'Student not found',
  },
  courseStudent: {
    FETCH_SUCCESS: 'Course_Student record fetched successfully.',
    FETCH_FAILED: 'Failed to fetch Course_Student record.',
    NOT_FOUND: 'Course_Student record not found.',
  },

  SUCCESS: 'Operation successful',
  NO_DATA_FOUND: 'No data found',
  ERROR: 'An error occurred',
  NOT_FOUND: 'NOT_FOUND',
  FETCH_FAILED: 'Failed to fetch data',

};

module.exports = messages;