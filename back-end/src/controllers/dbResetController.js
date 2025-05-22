const { resetDatabase } = require('../services/dbResetService');

const resetDb = async (req, res) => {
  try {
    await resetDatabase();
    res.status(200).json({ message: 'Database reset successfully (User table untouched).' });
  } catch (error) {
    console.error('Database reset failed:', error);
    res.status(500).json({ error: 'Database reset failed.', details: error.message });
  }
};

module.exports = { resetDb };