const prisma = require('../prismaClient');

const getAllStudentNotes = async () => {
  try {
    return await prisma.Student_Note.findMany({
      // select:{
      //   note_id: true,
      //   text: true,
      //   student_id: true,
      //   // date_added: true,
      //   course_offering_code: true,
      //   attachments: true,
      //   private:true
      // }
    });
  } catch (error) {
    console.error("🔥 Prisma error:", error);
    throw new Error('Failed to fetch student notes'); 
  }
};

const getStudentNoteById = async (id) => {
  try {
    return await prisma.Student_Note.findUnique({ 
      where: {
        note_id: id, 
      },
      select:{
        text: true
      }
    });
  } catch (error) {
    throw new Error('Failed to fetch student note by ID'); 
  }
};

const createNote = async (data) => {
  try {
    return await prisma.Student_Note.create({
      data,
    });
  } catch (error) {
    throw new Error('Failed to create student note');
  }
};

const deleteNote = async (noteId) => {
  try {
    return await prisma.Student_Note.delete({
      where: {
        note_id: noteId,
      },
    });
  } catch (error) {
    throw new Error('Failed to delete student note');
  }
};

module.exports = {
  getAllStudentNotes,
  getStudentNoteById,
  createNote,
  deleteNote
};