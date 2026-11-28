import { query } from '../config/db.js';
import { notFound } from '../utils/HttpError.js';
import { compareTracks } from '../utils/camelot.js';

// json_build_object "вгражда" двете песни като обекти trackA и trackB,
// за да не правим допълнителни заявки от фронтенда.
const trackJson = (alias) => `json_build_object(
  'id', ${alias}.id,
  'title', ${alias}.title,
  'artist', ${alias}.artist,
  'youtubeId', ${alias}.youtube_id,
  'genre', ${alias}.genre,
  'mood', ${alias}.mood,
  'bpm', ${alias}.bpm,
  'camelotKey', ${alias}.camelot_key,
  'energy', ${alias}.energy
)`;

const MIX_SELECT = `
  SELECT m.id, m.name, m.description,
         m.track_a_id AS "trackAId", m.track_b_id AS "trackBId",
         m.crossfader, m.volume_a AS "volumeA", m.volume_b AS "volumeB",
         m.start_a AS "startA", m.start_b AS "startB",
         m.rating, m.play_count AS "playCount",
         m.created_at AS "createdAt", m.updated_at AS "updatedAt",
         ${trackJson('ta')} AS "trackA",
         ${trackJson('tb')} AS "trackB"
  FROM mixes m
  JOIN tracks ta ON ta.id = m.track_a_id
  JOIN tracks tb ON tb.id = m.track_b_id
`;

const SORT_COLUMNS = {
  createdAt: 'm.created_at',
  name: 'm.name',
  rating: 'm.rating',
  playCount: 'm.play_count',
};

/** Добавя изчислената хармонична съвместимост към всеки микс. */
const withCompatibility = (mix) => ({ ...mix, compatibility: compareTracks(mix.trackA, mix.trackB) });

export async function listMixes({ q, minRating, sort, order, trackId }) {
  const where = [];
  const params = [];

  if (q) {
    params.push(`%${q}%`);
    const p = `$${params.length}`;
    where.push(`(m.name ILIKE ${p} OR ta.title ILIKE ${p} OR tb.title ILIKE ${p} OR ta.artist ILIKE ${p} OR tb.artist ILIKE ${p})`);
  }
  if (minRating) {
    params.push(minRating);
    where.push(`m.rating >= $${params.length}`);
  }
  if (trackId) {
    params.push(trackId);
    where.push(`(m.track_a_id = $${params.length} OR m.track_b_id = $${params.length})`);
  }

  const dir = order === 'asc' ? 'ASC' : 'DESC';
  // "compatibility" не е колона в базата – сортираме го в JavaScript след заявката
  const orderBy = SORT_COLUMNS[sort] ? `${SORT_COLUMNS[sort]} ${dir} NULLS LAST, m.id DESC` : 'm.created_at DESC';

  const { rows } = await query(
    `${MIX_SELECT} ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY ${orderBy}`,
    params,
  );

  const mixes = rows.map(withCompatibility);
  if (sort === 'compatibility') {
    mixes.sort((a, b) => (dir === 'ASC' ? 1 : -1) * (a.compatibility.total - b.compatibility.total));
  }
  return mixes;
}

export async function getMixById(id) {
  const { rows } = await query(`${MIX_SELECT} WHERE m.id = $1`, [id]);
  if (rows.length === 0) throw notFound('Миксът не е намерен');
  return withCompatibility(rows[0]);
}

export async function createMix(m) {
  const { rows } = await query(
    `INSERT INTO mixes (name, description, track_a_id, track_b_id, crossfader, volume_a, volume_b, start_a, start_b, rating)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
     RETURNING id`,
    [m.name, m.description, m.trackAId, m.trackBId, m.crossfader, m.volumeA, m.volumeB, m.startA, m.startB, m.rating],
  );
  return getMixById(rows[0].id);
}

export async function updateMix(id, m) {
  const { rowCount } = await query(
    `UPDATE mixes
     SET name = $1, description = $2, track_a_id = $3, track_b_id = $4, crossfader = $5,
         volume_a = $6, volume_b = $7, start_a = $8, start_b = $9, rating = $10, updated_at = NOW()
     WHERE id = $11`,
    [m.name, m.description, m.trackAId, m.trackBId, m.crossfader, m.volumeA, m.volumeB, m.startA, m.startB, m.rating, id],
  );
  if (rowCount === 0) throw notFound('Миксът не е намерен');
  return getMixById(id);
}

export async function deleteMix(id) {
  const { rowCount } = await query('DELETE FROM mixes WHERE id = $1', [id]);
  if (rowCount === 0) throw notFound('Миксът не е намерен');
}

/** +1 към броя пускания на микса. */
export async function registerPlay(id) {
  const { rows } = await query(
    'UPDATE mixes SET play_count = play_count + 1 WHERE id = $1 RETURNING id, play_count AS "playCount"',
    [id],
  );
  if (rows.length === 0) throw notFound('Миксът не е намерен');
  return rows[0];
}
