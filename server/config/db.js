const { Pool } = require('pg');
require('dotenv').config();

const hasDatabaseUrl = Boolean(process.env.DATABASE_URL);

const pool = new Pool(
  hasDatabaseUrl
    ? {
        connectionString: process.env.DATABASE_URL,
        ssl: {
          rejectUnauthorized: false,
        },
      }
    : {
        user: process.env.DB_USER,
        host: process.env.DB_HOST,
        database: process.env.DB_NAME,
        password: process.env.DB_PASSWORD,
        port: Number(process.env.DB_PORT || 5432),
        ssl: {
          rejectUnauthorized: false,
        },
      },
);

pool.query('SELECT NOW()', (err, res) => {
  if (err) {
    console.error('❌ Erreur:', err.message);
  } else {
    console.log('✅ Connexion réussie à Supabase!');
  }
});

module.exports = {
  pool,
  query: (text, params) => pool.query(text, params),
};