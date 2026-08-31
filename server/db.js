const { Pool } = require('pg');

// Render's managed Postgres (and most hosts) require SSL in production but
// reject a locally-signed cert check, so we relax verification only when
// DATABASE_URL is present and we're not explicitly running on localhost.
const isLocal = /localhost|127\.0\.0\.1/.test(process.env.DATABASE_URL || '');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL && !isLocal ? { rejectUnauthorized: false } : false
});

pool.on('error', (err) => {
  console.error('Unexpected Postgres error on idle client', err);
});

module.exports = pool;
