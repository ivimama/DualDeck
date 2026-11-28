// Статистика за началната страница – пример за групиране с SQL (GROUP BY).
import { query } from '../config/db.js';

export async function getStats() {
  const [totals, byGenre, byMood, topMixes] = await Promise.all([
    query(`
      SELECT
        (SELECT COUNT(*)::int FROM tracks)                          AS "totalTracks",
        (SELECT COUNT(*)::int FROM tracks WHERE is_favorite)        AS "favoriteTracks",
        (SELECT COALESCE(ROUND(AVG(bpm)), 0)::int FROM tracks)      AS "avgBpm",
        (SELECT COUNT(*)::int FROM mixes)                           AS "totalMixes",
        (SELECT COALESCE(SUM(play_count), 0)::int FROM mixes)       AS "totalPlays"
    `),
    query(`
      SELECT genre, COUNT(*)::int AS count, ROUND(AVG(bpm))::int AS "avgBpm"
      FROM tracks
      GROUP BY genre
      ORDER BY count DESC, genre
    `),
    query(`
      SELECT mood, COUNT(*)::int AS count
      FROM tracks
      GROUP BY mood
      ORDER BY count DESC, mood
    `),
    query(`
      SELECT m.id, m.name, m.rating, m.play_count AS "playCount",
             ta.title AS "trackATitle", tb.title AS "trackBTitle"
      FROM mixes m
      JOIN tracks ta ON ta.id = m.track_a_id
      JOIN tracks tb ON tb.id = m.track_b_id
      ORDER BY m.play_count DESC, m.created_at DESC
      LIMIT 5
    `),
  ]);

  return {
    ...totals.rows[0],
    byGenre: byGenre.rows,
    byMood: byMood.rows,
    topMixes: topMixes.rows,
  };
}
