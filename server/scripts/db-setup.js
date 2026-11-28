// Създава таблиците (db/schema.sql) и зарежда примерни данни (db/seed.sql).
//
// Пускане:  npm run db:setup          – създава липсващото, не трие нищо
//           npm run db:reset          – ИЗТРИВА таблиците и ги прави наново
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { env } from '../src/config/env.js';
import { explainDbError } from './db-errors.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbDir = path.resolve(__dirname, '..', 'db');
const reset = process.argv.includes('--reset');

const client = new pg.Client(env.db);

try {
  await client.connect();
  console.log(`→ Свързан с "${env.db.database}" на ${env.db.host}:${env.db.port}`);

  if (reset) {
    await client.query('DROP TABLE IF EXISTS mixes, tracks CASCADE');
    console.log('✔ Старите таблици са изтрити');
  }

  const schema = await fs.readFile(path.join(dbDir, 'schema.sql'), 'utf8');
  await client.query(schema);
  console.log('✔ Таблиците са създадени (schema.sql)');

  const seed = await fs.readFile(path.join(dbDir, 'seed.sql'), 'utf8');
  await client.query(seed);

  const { rows } = await client.query(
    'SELECT (SELECT COUNT(*) FROM tracks)::int AS tracks, (SELECT COUNT(*) FROM mixes)::int AS mixes',
  );
  console.log(`✔ Примерни данни: ${rows[0].tracks} песни, ${rows[0].mixes} микса (seed.sql)`);
  console.log('Готово! Стартирай сървъра с: npm run dev');
} catch (err) {
  console.error('✖ Грешка при настройка на базата:\n' + explainDbError(err));
  process.exitCode = 1;
} finally {
  await client.end();
}
