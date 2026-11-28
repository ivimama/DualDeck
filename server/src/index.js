// Входна точка: стартира HTTP сървъра.
import { app } from './app.js';
import { env } from './config/env.js';
import { pool } from './config/db.js';

const server = app.listen(env.port, async () => {
  console.log(`🎧 DualDeck API слуша на http://localhost:${env.port}/api`);
  try {
    await pool.query('SELECT 1');
    console.log(`✔ Свързан с PostgreSQL база "${env.db.database}"`);
  } catch (err) {
    console.error(`✖ Няма връзка с PostgreSQL: ${err.message}`);
    console.error('  Провери server/.env и дали си пуснал npm run db:create и npm run db:setup');
  }
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`✖ Порт ${env.port} е зает. Смени PORT в server/.env (и прокси адреса в client/vite.config.ts).`);
    process.exit(1);
  }
  throw err;
});
