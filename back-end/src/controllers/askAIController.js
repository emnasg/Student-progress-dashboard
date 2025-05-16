const askAIService = require('../services/askAIService');
const { sendSuccessResponse, sendErrorResponse } = require('../helpers/responseHelper');
const messages = require('../helpers/messagesHelper');

const getAIResponse = async (req, res) => {
    try {
      const input = req.params.input;
      const AIResponse = await askAIService.getAIResponse(input);
  
      sendSuccessResponse(res, AIResponse, messages.AI_RESPONSE.SUCCESS, 200);
    } catch (error) {
      console.error('Error fetching AI Response:', error);
      sendErrorResponse(res, 'FETCH_FAILED', messages.AI_RESPONSE.FAILED, 500, { error: error.message });
    }
  };

const getStudentReport = async (req, res) => {
    try {
      const org_defined_id = req.params.org_defined_id;
      const AIResponse = await askAIService.generateStudentReport(org_defined_id);

      sendSuccessResponse(res, AIResponse, messages.AI_RESPONSE.SUCCESS, 200);
    } catch (error) {
      console.error('Error fetching AI Response:', error);
      sendErrorResponse(res, 'FETCH_FAILED', messages.AI_RESPONSE.FAILED, 500, { error: error.message });
    }
  };

const getCourseReport = async (req, res) => {
    try {
      const input = req.params.input;
      const AIResponse = await askAIService.getAIResponse(input);
  
      sendSuccessResponse(res, AIResponse, messages.AI_RESPONSE.SUCCESS, 200);
    } catch (error) {
      console.error('Error fetching AI Response:', error);
      sendErrorResponse(res, 'FETCH_FAILED', messages.AI_RESPONSE.FAILED, 500, { error: error.message });
    }
  };

module.exports = {
  getAIResponse,
  getStudentReport,
  getCourseReport,
};