const jwt = require('jsonwebtoken');
require('dotenv').config();

function verifyAndRefreshToken(req, res, next) {
  const token = req.headers['authorization'];

  if (!token) {
    return res.status(403).json({ error: 'No token provided' });
  }

  // Remove 'Bearer ' prefix if present
  const tokenWithoutBearer = token.startsWith('Bearer ') ? token.slice(7) : token;

  jwt.verify(tokenWithoutBearer, process.env.JWT_SECRET_KEY, (err, decoded) => {
    if (err) {
      return res.status(401).json({ error: 'Failed to authenticate token' });
    }

    // Issue a new token with a fresh expiration time
    const newToken = jwt.sign({ email: decoded.email }, process.env.JWT_SECRET_KEY, {
      expiresIn: '5m', // Renew expiration time
    });

    res.setHeader('Authorization', newToken);

    // Attach the user data to the request object
    req.user = decoded;
    next();
  });
}

function generateToken(userData) {
  return jwt.sign(userData, process.env.JWT_SECRET_KEY, {
    expiresIn: '24h', // Token expiration time
  });
}

module.exports = {
  verifyAndRefreshToken,
  generateToken,
};