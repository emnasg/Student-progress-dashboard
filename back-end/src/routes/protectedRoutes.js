const express = require('express');
const router = express.Router();
const verifyAndRefreshToken = require('../middleware/authMiddleware');

// Protected route with JWT refresh
router.get('/protected', verifyAndRefreshToken, (req, res) => {
  res.status(200).json({
    message: 'Protected content, token refreshed',
    user: req.user,
  });
});

module.exports = router;