const authService = require('../services/authService');
const { sendSuccessResponse, sendErrorResponse } = require('../helpers/responseHelper');
const messages = require('../helpers/messagesHelper');

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const response = await authService.loginUser({ email, password });

    if (response.status === 401) {
      return sendErrorResponse(res, 'AUTH_FAILED', messages.auth.INVALID_CREDENTIALS, 401);
    }

    return sendSuccessResponse(res, { user: response.user }, messages.auth.LOGIN_SUCCESS, 200);
  } catch (error) {
    console.error('Login error:', error);
    sendErrorResponse(res, 'INTERNAL_SERVER_ERROR', messages.error.INTERNAL_SERVER_ERROR, 500);
  }
};

module.exports = {
  loginUser
};