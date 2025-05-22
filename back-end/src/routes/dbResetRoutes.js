const express = require('express');
const router = express.Router();
const { resetDb } = require('../controllers/dbResetController');

/**
 * @swagger
 * /api/reset-db:
 *   post:
 *     summary: Reset the database except for the User table (development only)
 *     tags:
 *       - Admin
 *     responses:
 *       200:
 *         description: Database reset successfully.
 *       500:
 *         description: Database reset failed.
 */
router.post('/reset-db', resetDb);

module.exports = router;