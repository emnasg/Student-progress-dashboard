const messages = {
  AUTH: {
    LOGIN_SUCCESS: 'Login successful',
    INVALID_CREDENTIALS: 'Invalid email or password',
    AUTH_FAILED: 'Authentication failed. Please check your credentials.'
  },
  COURSE_OFFERING: {
    FETCH_SUCCESS: 'Course offerings fetched successfully',
    FETCH_FAILED: 'Failed to fetch course offerings',
    ARCHIVE_SUCCESS: 'Course offering archive toggled successfully',
    ARCHIVE_FAILED: 'Course offering archive toggle failed',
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
  ATTENDANCE_STATUS: {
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
  STUDENT_ATTENDANCE: {
    FETCH_SUCCESS: 'Student attendance fetched successfully',
    FETCH_FAILED: 'Failed to fetch student attendance',
    NOT_FOUND: 'Student attendance not found',
  },
  COURSE_STUDENT: {
    FETCH_SUCCESS: 'Course_Student record fetched successfully.',
    FETCH_FAILED: 'Failed to fetch Course_Student record.',
    NOT_FOUND: 'Course_Student record not found.',
  },
  ATTENDANCE: {
    FETCH_SUCCESS: 'Attendance record fetched successfully.',
    FETCH_FAILED: 'Failed to fetch attendance record.',
    NOT_FOUND: 'Attendance record not found.',
  },
  USER: {
    FETCH_SUCCESS: 'User fetched successfully.',
    FETCH_FAILED: 'Failed to fetch user.',
    NOT_FOUND: 'User not found.',
    CREATE_SUCCESS: 'User created successfully.',
    CREATE_FAILED: 'Failed to create user.',
  },
  GRADE_CATEGORY: {
    FETCH_SUCCESS: 'Grade categories fetched successfully',
    FETCH_FAILED: 'Failed to fetch grade categories',
    FETCH_BY_ID_SUCCESS: 'Grade category fetched successfully',
    FETCH_BY_ID_FAILED: 'Failed to fetch grade category by ID',
    NOT_FOUND: 'Grade category not found',
  },
  AI_RESPONSE: {
    SUCCESS: 'AI Response successful.',
    FAILED: 'Error in fetching AI Response.',
  },

  SUCCESS: 'Operation successful',
  NO_DATA_FOUND: 'No data found',
  ERROR: 'An error occurred',
  NOT_FOUND: 'NOT_FOUND',
  FETCH_FAILED: 'Failed to fetch data',

};

module.exports = messages;