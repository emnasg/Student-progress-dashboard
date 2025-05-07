const prisma = require('../prismaClient');
const messages = require('../helpers/messagesHelper');
const { generateToken } = require('../middleware/authMiddleware'); // Import generateToken

const userLogin = async ({ email, password }) => {
  try {
    const user = await prisma.user.findFirst({ where: { email } });

    if (!user || user.password !== password) {
      return { status: 401, message: messages.auth.INVALID_CREDENTIALS };
    }

    // Generate a JWT token using the generateToken function
    const token = generateToken({
      user_id: user.user_id,
      email: user.email,
      admin: user.admin,
    });

    return {
      status: 200,
      message: messages.AUTH.LOGIN_SUCCESS,
      // Include the token in the response
      user: {
        token,
        user_id: user.user_id, 
      },
    };
  } catch (error) {
    console.error('Database error:', error);
    throw new Error(messages.error.INTERNAL_SERVER_ERROR + ': ' + error.message);
  }
};

module.exports = {
  userLogin,
};