// Връзка с PostgreSQL чрез connection pool (библиотека "pg").
// Pool държи няколко отворени връзки и ги преизползва – по-бързо е
// от това да отваряме нова връзка за всяка заявка.
import pg from 'pg';
import { env } from './env.js';

const { Pool } = pg;

export const pool = new Pool(env.db);

pool.on('error', (err) => {
  console.error('Неочаквана грешка в PostgreSQL pool:', err.message);
});

/**
 * Помощна функция за заявки.
 * ВИНАГИ подаваме стойностите като масив (params), а не ги лепим в текста –
 * така "pg" ги екранира и сме защитени от SQL injection.
 *
 * @param {string} text   SQL заявка с $1, $2 ...
 * @param {unknown[]} params стойности за параметрите
 */
export function query(text, params = []) {
  return pool.query(text, params);
}
