const userService = require('../services/userService');
const { sendSuccessResponse, sendErrorResponse } = require('../helpers/responseHelper');
const message = require('../helpers/messagesHelper');

// Get all Users
const getUsers = async (req, res) => {
  try {
    const users = await userService.getAllUsers();
    sendSuccessResponse(res, users, message.USER.FETCH_SUCCESS, 200);
  } catch (error) {
    console.error('Error fetching users:', error);
    sendErrorResponse(res, 'FETCH_FAILED', message.USER.FETCH_FAILED, 500);
  }
};

// Create User
const createUser = async (req, res) => {
  try {
    const { name, email } = req.body;
    const user = await userService.createUser(name, email);
    sendSuccessResponse(res, user, message.USER.CREATE_SUCCESS, 201);
  } catch (error) {
    console.error('Error creating user:', error);
    sendErrorResponse(res, 'CREATE_FAILED', message.USER.CREATE_FAILED, 400, { error: error.message});    
  }
};

// Get User by ID
const getUserById = async (req, res) => {
  try {
    const { user_id } = req.params;
    const user = await userService.getUserById(user_id);

    if(!user) {
      return sendErrorResponse(res, 'NOT_FOUND', message.USER.NOT_FOUND, 404);
    }

    sendSuccessResponse(res, user, message.USER.FETCH_SUCCESS, 200);
  } catch (error) {
    console.error('Error fetching user:', error);
    sendErrorResponse(res, 'FETCH_FAILED', message.USER.FETCH_FAILED, 500, { error: error.message });
  }
};

module.exports = {
  getUsers,
  createUser,
  getUserById,
  // Add other user-related controller functions here
};