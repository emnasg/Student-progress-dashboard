const courseOfferingService = require('../services/courseOfferingService');
const { sendSuccessResponse, sendErrorResponse } = require('../helpers/responseHelper');
const messages = require('../helpers/messagesHelper');

const getAllCourseOfferings = async (req, res) => {
  try {
    // Fetch all course offerings from the service
    const courseOfferings = await courseOfferingService.getAllCourseOfferings();

    // Send a success response with the data
    sendSuccessResponse(res, courseOfferings, messages.courseOffering.FETCH_SUCCESS, 200);
  } catch (error) {
    console.error('Error fetching course offerings:', error);

    // Send an error response
    sendErrorResponse(res, 'FETCH_FAILED', messages.courseOffering.FETCH_FAILED, 500, { error: error.message });
  }
};


const getCourseOfferingById = async (req, res) => {
  try {
    const id = req.params.courseCode;
    
    // Fetch all course offerings from the service
    const courseOfferings = await courseOfferingService.getCourseOfferingById(id);
    console.log("🚀 ~ getCourseOfferingById ~ courseOfferings:", courseOfferings)

    // Send a success response with the data
    sendSuccessResponse(res, courseOfferings, messages.courseOffering.FETCH_SUCCESS, 200);
  } catch (error) {
    console.error('Error fetching course offerings:', error);

    // Send an error response
    sendErrorResponse(res, 'FETCH_FAILED', messages.courseOffering.FETCH_FAILED, 500, { error: error.message });
  }
};

const archiveCourseOffering = async (req, res) => {
  const courseOfferingCode = req.params.courseOfferingCode
  try {
    const response = await courseOfferingService.archiveCourseOffering(courseOfferingCode);
    sendSuccessResponse(res, response, messages.courseOffering.ARCHIVE_SUCCESS,200);
  } catch (error) {
    if(error.message.includes('Record to update not found')) {
      sendErrorResponse(res, 'ARCHIVE_FAILED', messages.courseOffering.ARCHIVE_FAILED, 404, messages.error.NOT_FOUND);
    } else {
      sendErrorResponse(res, 'ARCHIVE_FAILED', messages.courseOffering.ARCHIVE_FAILED, 500, { error: error.message }); 
    }
  }
};

module.exports = {
  getAllCourseOfferings,
  getCourseOfferingById,
  archiveCourseOffering,
};