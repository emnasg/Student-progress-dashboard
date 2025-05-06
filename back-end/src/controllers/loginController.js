const loginService = require('../services/loginService');
const { sendSuccessResponse, sendErrorResponse } = require('../helpers/responseHelper');
const messages = require('../helpers/messagesHelper');

const userLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    const response = await loginService.userLogin({ email, password });

    if (response.status === 401) {
      return sendErrorResponse(res, 'AUTH_FAILED', messages.AUTH.INVALID_CREDENTIALS, 401);
    }

    return sendSuccessResponse(res, response.user, messages.AUTH.LOGIN_SUCCESS, 200);
  } catch (error) {
    console.error('Login error:', error);
    sendErrorResponse(res, 'INTERNAL_SERVER_ERROR', messages.ERROR.INTERNAL_SERVER_ERROR, 500);
  }
};

///Hello

module.exports = {
  userLogin
};