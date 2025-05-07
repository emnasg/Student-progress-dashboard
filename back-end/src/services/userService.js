const prisma = require('../prismaClient');

const getUserById = async (user_id) => {
    try {
        return await prisma.user.findUnique({
            where: { user_id: parseInt(user_id) }
        });
    } catch (error) {
        throw new Error('Failed to fetch user');
    }
};

const getAllUsers = async () => {
    try {
        return await prisma.user.findMany();
    } catch (error) {   
        throw new Error('Failed to fetch users');
    }
};

const createUser = async (name, email) => {
    try {
        return await prisma.user.create({
            data: { name, email },
        });
    } catch (error) {
        throw new Error('Failed to create user');
    }
};

module.exports = {
    getUserById,
    getAllUsers,
    createUser,
    // Add other user-related functions here
}