const messages = {
  AUTH: {
    LOGIN_SUCCESS: 'Login successful',
    INVALID_CREDENTIALS: 'Invalid email or password',
    AUTH_FAILED: 'Authentication failed. Please check your credentials.'
  },
  COURSE_OFFERING: {
    FETCH_SUCCESS: 'Course offerings fetched successfully',
    FETCH_FAILED: 'Failed to fetch course offerings',
    ARCHIVE_SUCCESS: 'Course offering archived successfully',
    ARCHIVE_FAILED: 'Course offering archive failed',
  },
  ERROR: {
    INTERNAL_SERVER_ERROR: 'An unexpected server error occurred',
    NOT_FOUND: 'Resource not found',
    INVALID_REQUEST: 'Invalid request parameters'
  },
  UPLOAD: {
    UPLOAD_COMPLETE: 'File upload complete',
    UPLOAD_FAILED: 'File upload failed',
  },
  attendanceStatuses: {
    FETCH_SUCCESS: 'Attendance status(es) fetched successfully',
    FETCH_FAILED: 'Failed to fetch attendance status record(s)',
  },
  STUDENT: {
    FETCH_SUCCESS: 'Student fetched successfully',
    FETCH_FAILED: 'Failed to fetch student',
    NOT_FOUND: 'Student not found',
  },
  STUDENT_NOTE: {
    FETCH_SUCCESS: 'Student note fetched successfully',
    FETCH_FAILED: 'Failed to fetch student note',
    NOT_FOUND: 'Student note not found',
  },

  SUCCESS: 'Operation successful',
  NO_DATA_FOUND: 'No data found',
  ERROR: 'An error occurred',
  NOT_FOUND: 'NOT_FOUND',
  FETCH_FAILED: 'Failed to fetch data',

};

module.exports = messages;