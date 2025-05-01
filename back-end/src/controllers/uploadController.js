const uploadService = require('../services/uploadService');
const { sendSuccessResponse, sendErrorResponse } = require('../helpers/responseHelper');
const messages = require('../helpers/messagesHelper');

const uploadFile = async (req, res) => {
    try {
        const fileInfo = await uploadService.uploadFile(req, res);
  
        sendSuccessResponse(res, fileInfo, messages.upload.UPLOAD_COMPLETE, 200);
    } catch (error) {
        console.error('Upload Error:', error);
  
        sendErrorResponse(res, 'UPLOAD_FAILED', messages.upload.UPLOAD_FAILED, 400, { error: error.message });
    }
};

module.exports = {
  uploadFile,
};