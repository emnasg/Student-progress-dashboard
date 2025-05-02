const messages = require('./messagesHelper');

const sendSuccessResponse = (res, data = {}, message = messages.success, statusCode = 200) => {
  res.status(statusCode).json({
    success: true,
    statusCode,
    message,
    data
  });
};

const sendErrorResponse = (res, errorCode = 'ERROR', errorMessage = messages.error.INTERNAL_SERVER_ERROR, statusCode = 500, errorDetails = {}) => {
  res.status(statusCode).json({
    success: false,
    error: {
      code: errorCode,
      message: errorMessage,
      details: errorDetails
    }
  });
};

module.exports = {
  sendSuccessResponse,
  sendErrorResponse
};