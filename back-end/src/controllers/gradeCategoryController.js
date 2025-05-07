const gradeCategoryService = require('../services/gradeCategoryService');
const { sendSuccessResponse, sendErrorResponse } = require('../helpers/responseHelper');
const messages = require('../helpers/messagesHelper');


const getAllGradeCategory = async (req, res) => {
  try {
    // Fetch all grade categories from the service
    const gradeCategories = await gradeCategoryService.getAllGradeCategories();

    // Send a success response with the data
    sendSuccessResponse(res, gradeCategories, messages.GRADE_CATEGORY.FETCH_SUCCESS, 200);
  } catch (error) {
    console.error('Error fetching grade categories:', error);

    // Send an error response
    sendErrorResponse(res, messages.FETCH_FAILED, messages.GRADE_CATEGORY.FETCH_FAILED, 500, { error: error.message });
  }
};


const getGradeCategoryById = async (req, res) => {
  try {
    const id = req.params.gradeCategoryId;

    // Fetch the grade category by ID from the service
    const gradeCategory = await gradeCategoryService.getGradeCategoryById(Number(id));

    // Send a success response with the data
    sendSuccessResponse(res, gradeCategory, messages.GRADE_CATEGORY.FETCH_BY_ID_SUCCESS, 200);
  } catch (error) {
    console.error('Error fetching grade category by ID:', error);

    // Send an error response
    sendErrorResponse(res, messages.FETCH_FAILED, messages.GRADE_CATEGORY.FETCH_BY_ID_FAILED, 500, { error: error.message });
  }
};

module.exports = {
  getAllGradeCategory,
  getGradeCategoryById,
};