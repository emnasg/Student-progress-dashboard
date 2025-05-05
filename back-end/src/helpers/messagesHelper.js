const messages = {
  auth: {
    LOGIN_SUCCESS: 'Login successful',
    INVALID_CREDENTIALS: 'Invalid email or password',
    AUTH_FAILED: 'Authentication failed. Please check your credentials.'
  },
  courseOffering: {
    FETCH_SUCCESS: 'Course offerings fetched successfully',
    FETCH_FAILED: 'Failed to fetch course offerings',
    ARCHIVE_SUCCESS: 'Course offering archived successfully',
    ARCHIVE_FAILED: 'Course offering archive failed',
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
  
  success: 'Operation successful',
};

module.exports = messages;