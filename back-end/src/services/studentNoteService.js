const prisma = require('../prismaClient');

const getAllStudentNotes = async () => {
  try {
    return await prisma.student_note.findMany(); 
  } catch (error) {
    throw new Error('Failed to fetch student notes'); 
  }
};

const getStudentNoteById = async (id) => {
  try {
    return await prisma.student_note.findUnique({ 
      where: {
        note_id: id, 
      },
    });
  } catch (error) {
    throw new Error('Failed to fetch student note by ID'); 
  }
};

module.exports = {
  getAllStudentNotes,
  getStudentNoteById,
};