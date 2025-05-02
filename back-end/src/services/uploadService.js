const upload = require('../middleware/uploadMiddleware');

const uploadFile = (req, res) => {
    return new Promise((resolve, reject) => {
      upload.single('file')(req, res, (err) => {
        if (err) return reject(new Error(`Multer error: ${err.message}`));
  
        if (!req.file) return reject(new Error('No file uploaded'));
  
        const file = req.file;
        const fileInfo = {
          name: file.originalname,
          size: file.size,
          mimetype: file.mimetype,
          path: file.path,
        };
  
        resolve(fileInfo);
      });
    });
  };

module.exports = {
    uploadFile,
};