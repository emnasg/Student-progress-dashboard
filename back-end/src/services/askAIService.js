const askGemini = require('../middleware/geminiMiddleware')

const getAIResponse = async (input) => {
    try {
      return await askGemini(input);
    } catch (error) {
      throw new Error('Failed to fetch course offerings');
    }
};

module.exports = {
    getAIResponse,
  };