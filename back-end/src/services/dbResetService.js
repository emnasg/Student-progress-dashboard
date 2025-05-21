const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();

async function resetDatabase() {
  const resetPath = path.join(__dirname, '../../data/reset-db.sql');
  const sql = fs.readFileSync(resetPath, 'utf8');

  // Split and execute each statement
  const statements = sql
    .split(';')
    .map(stmt => stmt.trim())
    .filter(stmt => stmt.length && !stmt.startsWith('--'));

  for (const stmt of statements) {
    await prisma.$executeRawUnsafe(stmt);
  }
}

module.exports = { resetDatabase };