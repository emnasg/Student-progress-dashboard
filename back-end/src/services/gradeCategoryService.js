const prisma = require('../prismaClient');


const getAllGradeCategories = async () => {
    try {
        return await prisma.grade_Category.findMany();
    } catch (error) {
        throw new Error('Failed to fetch grade categories');
    }
};


const getGradeCategoryById = async (gradeCategoryId) => {
    try {
        return await prisma.grade_Category.findUnique({
            where: {
                category_id: gradeCategoryId,
            }
        });
    } catch (error) {
        throw new Error('Failed to fetch grade category by ID');
    }
};


module.exports = {
    getAllGradeCategories,
    getGradeCategoryById,
};

