const { GoogleGenAI } = require('@google/genai');
require('dotenv').config();

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const askGemini = async(input) => {
  console.log(`Input = ${input}`)
  const response = await ai.models.generateContent({
    model: "gemini-2.0-flash",
    contents: input,
  });
  console.log(response.text);
  return response.text;
}

module.exports = askGemini;

//