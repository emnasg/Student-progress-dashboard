const upload = require('../middleware/uploadMiddleware');

const uploadFile = (req, res) => {
    upload.single('file')(req, res, async (err) => {
        if (err) {
            throw new Error('Multer error:', err);
        }

        if (!req.file) {
            throw new Error('No file uploaded');
        }

        try {
            const file = req.file;

            const fileInfo = {
                name: file.originalname,
                size: file.size,
                mimetype: file.mimetype,
                path: file.path,
            };

            return fileInfo;
        } catch (error) {
            throw new Error('Unexpected error during upload:', error);
        }
    });
};

module.exports = {
    uploadFile,
};