const prisma = require('../prismaClient');
const messages = require('../helpers/messagesHelper');

const loginUser = async ({ email, password }) => {
  try {
    const user = await prisma.user.findFirst({ where: { email } });

    if (!user || user.password !== password) {
      return { status: 401, message: messages.auth.INVALID_CREDENTIALS };
    }

    return {
      status: 200,
      message: messages.auth.LOGIN_SUCCESS,
      user: {
        user_id: user.user_id,
        first_name: user.first_name,
        last_name: user.last_name,
        email: user.email,
        admin: user.admin
      }
    };
  } catch (error) {
    console.error('Database error:', error);
    throw new Error(messages.error.INTERNAL_SERVER_ERROR + ': ' + error.message);
  }
};


module.exports = {
  loginUser
};