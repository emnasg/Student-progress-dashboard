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
      }
      // select: {
      //   text: true
      // }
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
    // console.error("🔥 Prisma create error:", error);
    throw new Error('Failed to create student note');
  }
};

const deleteNote = async (id) => {
  try {
    return await prisma.Student_Note.delete({
      where: {
        note_id: id,
      },
    });
  } catch (error) {
    console.error("🔥 Prisma create error:", error);

    throw new Error('Failed to delete student note');
  }
};

const updateNote = async (id, data) => {
  try {
    return await prisma.Student_Note.update({
      where: {
        note_id: id,
      },
      data, // fields to update (e.g., text, attachments, etc.)
    });
  } catch (error) {
    console.error("🔥 Prisma update error:", error);
    throw new Error('Failed to update student note');
  }
};

// This function retrieves all notes for a specific student by their ID
async function getStudentNotesByStudentId(studentId) {
  return await prisma.Student_Note.findMany({
    where: { student_id: studentId },
    orderBy: { date_added: 'desc' },
  });
}

module.exports = {
  getAllStudentNotes,
  getStudentNoteById,
  createNote,
  deleteNote,
  updateNote,
  getStudentNotesByStudentId
};