const { parseFileName, parseAttendanceCsv, parseGradesCsv, parseFileDate, parseOriginalAttendancePercentage } = require("../services/parse");
const { PrismaClient } = require("@prisma/client");
const { sendSuccessResponse, sendErrorResponse, } = require("../helpers/responseHelper");
const { uploadCSVFiles, getAllUploadHistory, getUploadHistoryById } = require("../services/csvParserService");


const prisma = new PrismaClient();

// Upload CSV files
const uploadCSVFile = async (req, res) => {
  try {
    return await uploadCSVFiles(req, res)
  } catch (error) {
  }
};


// Get upload history
const getUploadHistory = async (req, res) => {
  try {
    // Fetch all upload history from the service
    const uploadHistory = await getAllUploadHistory();
    sendSuccessResponse(res, uploadHistory, "Upload history retrieved successfully", 200);
  } catch (error) {
    console.error('Error fetching student notes:', error);

    // Send an error response
    sendErrorResponse(res, "HISTORY_FAILED", "Failed to retrieve upload history", 500, { error: error.message });
  }
};


// Get 1 upload history record
const getOneUploadHistoryRecord = async (req, res) => {
  try {
    const uploadId = Number(req.params.uploadId);
    const record = await getUploadHistoryById(uploadId);

    // Send a success response with the data
    sendSuccessResponse(res, record, "Upload record retrieved successfully", 200);
  } catch (error) {
    console.error('Error fetching student note by ID:', error);

    // Send an error response
    sendErrorResponse(res, "HISTORY_FAILED", "Failed to retrieve upload history record", 500, { error: error.message });
  }
};



module.exports = {
  uploadCSVFile,
  getUploadHistory,
  getOneUploadHistoryRecord,
};
