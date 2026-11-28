// ════════════════════════════════════════════════════════════════
//  Services = единственото място, където пишем SQL.
//  Controllers викат тези функции и не знаят нищо за базата.
// ════════════════════════════════════════════════════════════════
import { query } from '../config/db.js';
import { notFound } from '../utils/HttpError.js';
import { compareTracks } from '../utils/camelot.js';

// Преименуваме колоните от snake_case към camelCase още в SQL-а,
// за да получи фронтендът директно { youtubeId, camelotKey, ... }.
const TRACK_COLUMNS = `
  id, title, artist,
  youtube_id  AS "youtubeId",
  genre, mood, bpm,
  camelot_key AS "camelotKey",
  energy,
  is_favorite AS "isFavorite",
  created_at  AS "createdAt",
  updated_at  AS "updatedAt"
`;

// Позволените колони за сортиране (whitelist → няма SQL injection през ?sort=)
const SORT_COLUMNS = {
  title: 'title',
  artist: 'artist',
  bpm: 'bpm',
  energy: 'energy',
  createdAt: 'created_at',
};

/** Списък с търсене, филтри и сортиране. */
export async function listTracks({ q, genre, mood, favorite, sort, order }) {
  const where = [];
  const params = [];

  if (q) {
    params.push(`%${q}%`);
    where.push(`(title ILIKE $${params.length} OR artist ILIKE $${params.length})`);
  }
  if (genre) {
    params.push(genre);
    where.push(`genre = $${params.length}`);
  }
  if (mood) {
    params.push(mood);
    where.push(`mood = $${params.length}`);
  }
  if (favorite) {
    where.push('is_favorite = TRUE');
  }

  const sql = `
    SELECT ${TRACK_COLUMNS}
    FROM tracks
    ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
    ORDER BY ${SORT_COLUMNS[sort]} ${order === 'asc' ? 'ASC' : 'DESC'}, id ASC
  `;
  const { rows } = await query(sql, params);
  return rows;
}

export async function getTrackById(id) {
  const { rows } = await query(`SELECT ${TRACK_COLUMNS} FROM tracks WHERE id = $1`, [id]);
  if (rows.length === 0) throw notFound('Песента не е намерена');
  return rows[0];
}

export async function createTrack(t) {
  const { rows } = await query(
    `INSERT INTO tracks (title, artist, youtube_id, genre, mood, bpm, camelot_key, energy, is_favorite)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING ${TRACK_COLUMNS}`,
    [t.title, t.artist, t.youtubeId, t.genre, t.mood, t.bpm, t.camelotKey, t.energy, t.isFavorite],
  );
  return rows[0];
}

export async function updateTrack(id, t) {
  const { rows } = await query(
    `UPDATE tracks
     SET title = $1, artist = $2, youtube_id = $3, genre = $4, mood = $5,
         bpm = $6, camelot_key = $7, energy = $8, is_favorite = $9, updated_at = NOW()
     WHERE id = $10
     RETURNING ${TRACK_COLUMNS}`,
    [t.title, t.artist, t.youtubeId, t.genre, t.mood, t.bpm, t.camelotKey, t.energy, t.isFavorite, id],
  );
  if (rows.length === 0) throw notFound('Песента не е намерена');
  return rows[0];
}

export async function toggleFavorite(id) {
  const { rows } = await query(
    `UPDATE tracks SET is_favorite = NOT is_favorite, updated_at = NOW()
     WHERE id = $1
     RETURNING ${TRACK_COLUMNS}`,
    [id],
  );
  if (rows.length === 0) throw notFound('Песента не е намерена');
  return rows[0];
}

export async function deleteTrack(id) {
  const { rowCount } = await query('DELETE FROM tracks WHERE id = $1', [id]);
  if (rowCount === 0) throw notFound('Песента не е намерена');
}

/** Най-подходящите песни за миксиране с дадена песен (по Camelot + BPM + енергия). */
export async function getTrackMatches(id, limit = 6) {
  const track = await getTrackById(id);
  const { rows: others } = await query(`SELECT ${TRACK_COLUMNS} FROM tracks WHERE id <> $1`, [id]);

  return others
    .map((other) => ({ track: other, compatibility: compareTracks(track, other) }))
    .sort((a, b) => b.compatibility.total - a.compatibility.total)
    .slice(0, limit);
}

/** Използва се от match.service – всички песни (по избор само от един жанр). */
export async function getAllTracks(genre) {
  const { rows } = genre
    ? await query(`SELECT ${TRACK_COLUMNS} FROM tracks WHERE genre = $1`, [genre])
    : await query(`SELECT ${TRACK_COLUMNS} FROM tracks`);
  return rows;
}
