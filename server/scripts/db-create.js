// Създава базата данни (DB_NAME от .env), ако още не съществува.
// Свързва се към служебната база "postgres", която винаги я има.
//
// Пускане:  npm run db:create
import pg from 'pg';
import { env } from '../src/config/env.js';
import { explainDbError } from './db-errors.js';

const dbName = env.db.database;

if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(dbName)) {
  console.error(`Невалидно име на база: "${dbName}". Ползвай само латински букви, цифри и _.`);
  process.exit(1);
}

const client = new pg.Client({ ...env.db, database: 'postgres' });

try {
  await client.connect();
  const { rowCount } = await client.query('SELECT 1 FROM pg_database WHERE datname = $1', [dbName]);

  if (rowCount > 0) {
    console.log(`✔ Базата "${dbName}" вече съществува – нищо не е променено.`);
  } else {
    // CREATE DATABASE не приема $1 параметри, затова името е валидирано по-горе.
    await client.query(`CREATE DATABASE "${dbName}"`);
    console.log(`✔ Създадена е база "${dbName}".`);
  }
  console.log('Следваща стъпка: npm run db:setup');
} catch (err) {
  console.error('✖ Неуспешно създаване на базата:\n' + explainDbError(err));
  process.exitCode = 1;
} finally {
  await client.end();
}
