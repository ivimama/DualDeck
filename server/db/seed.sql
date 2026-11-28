-- ═══════════════════════════════════════════════════════════
--  DualDeck – примерни данни
--  BPM и тоналностите (Camelot) са приблизителни – за демо.
--  ON CONFLICT DO NOTHING → скриптът може да се пуска многократно.
-- ═══════════════════════════════════════════════════════════

INSERT INTO tracks (title, artist, youtube_id, genre, mood, bpm, camelot_key, energy, is_favorite) VALUES
  ('Never Gonna Give You Up', 'Rick Astley',                 'dQw4w9WgXcQ', 'pop',    'happy',     113, '4B',  7, TRUE),
  ('Despacito',               'Luis Fonsi ft. Daddy Yankee', 'kJQP7kiw5Fk', 'latin',  'romantic',   89, '10A', 6, FALSE),
  ('Shape of You',            'Ed Sheeran',                  'JGwWNGJdvx8', 'pop',    'romantic',   96, '12A', 6, FALSE),
  ('Uptown Funk',             'Mark Ronson ft. Bruno Mars',  'OPf0YbXqDm0', 'funk',   'energetic', 115, '7A',  9, TRUE),
  ('Gangnam Style',           'PSY',                         '9bZkp7q19f0', 'pop',    'energetic', 132, '10A', 9, FALSE),
  ('Take On Me',              'a-ha',                        'djV11Xbc914', 'pop',    'happy',     169, '11B', 8, FALSE),
  ('Get Lucky',               'Daft Punk ft. Pharrell',      '5NV6Rdv1a3I', 'funk',   'happy',     116, '11A', 7, TRUE),
  ('Wake Me Up',              'Avicii',                      'IcrbM1l_BoI', 'edm',    'happy',     124, '10A', 8, FALSE),
  ('Levels',                  'Avicii',                      '_ovdm2yX4MA', 'edm',    'energetic', 126, '12A', 9, TRUE),
  ('Billie Jean',             'Michael Jackson',             'Zi_XLOBDo_Y', 'funk',   'dark',      117, '11A', 7, FALSE),
  ('Blinding Lights',         'The Weeknd',                  '4NRXx6U8ABQ', 'pop',    'energetic', 171, '4A',  8, FALSE),
  ('Don''t Start Now',        'Dua Lipa',                    'oygrmJFKYZY', 'pop',    'energetic', 124, '10A', 8, FALSE),
  ('Lose Yourself',           'Eminem',                      '_Yhyp-_hX2s', 'hiphop', 'dark',       86, '7A',  9, FALSE),
  ('Viva La Vida',            'Coldplay',                    'dvgZkm1xWPE', 'rock',   'epic',      138, '4B',  7, FALSE),
  ('Believer',                'Imagine Dragons',             '7wtfhZwyrcc', 'rock',   'epic',      125, '3A',  9, FALSE),
  ('Africa',                  'Toto',                        'FTQbiNvZqaY', 'rock',   'chill',      93, '1B',  5, TRUE),
  ('Somebody That I Used to Know', 'Gotye ft. Kimbra',       '8UVNT4wvIGY', 'pop',    'chill',     129, '7A',  4, FALSE),
  ('Rolling in the Deep',     'Adele',                       'rYEDA3JcQqw', 'pop',    'dark',      105, '5A',  7, FALSE),
  ('Smells Like Teen Spirit', 'Nirvana',                     'hTWKbfoikeg', 'rock',   'dark',      117, '4A',  9, FALSE),
  ('Happy',                   'Pharrell Williams',           'ZbZSe6N_BXs', 'funk',   'happy',     160, '4A',  8, FALSE)
ON CONFLICT (youtube_id) DO NOTHING;

-- Примерни миксове. ID-тата на песните ги търсим по youtube_id,
-- за да не зависим от това какви числа е раздал SERIAL.
INSERT INTO mixes (name, description, track_a_id, track_b_id, crossfader, volume_a, volume_b, start_a, start_b, rating, play_count)
SELECT 'Funk в 11A', 'Billie Jean и Get Lucky са в една и съща тоналност и почти еднакво темпо.',
       (SELECT id FROM tracks WHERE youtube_id = 'Zi_XLOBDo_Y'),
       (SELECT id FROM tracks WHERE youtube_id = '5NV6Rdv1a3I'),
       45, 100, 90, 0, 0, 5, 12
WHERE NOT EXISTS (SELECT 1 FROM mixes WHERE name = 'Funk в 11A');

INSERT INTO mixes (name, description, track_a_id, track_b_id, crossfader, volume_a, volume_b, start_a, start_b, rating, play_count)
SELECT 'Шведско-британски клуб', 'Avicii срещу Dua Lipa – 124 BPM и 10A и при двете.',
       (SELECT id FROM tracks WHERE youtube_id = 'IcrbM1l_BoI'),
       (SELECT id FROM tracks WHERE youtube_id = 'oygrmJFKYZY'),
       50, 95, 100, 10, 0, 4, 7
WHERE NOT EXISTS (SELECT 1 FROM mixes WHERE name = 'Шведско-британски клуб');

INSERT INTO mixes (name, description, track_a_id, track_b_id, crossfader, volume_a, volume_b, start_a, start_b, rating, play_count)
SELECT 'Rickroll Grunge', 'Паралелни тоналности (4B ↔ 4A) и почти същото темпо. Звучи по-добре, отколкото очакваш.',
       (SELECT id FROM tracks WHERE youtube_id = 'dQw4w9WgXcQ'),
       (SELECT id FROM tracks WHERE youtube_id = 'hTWKbfoikeg'),
       60, 100, 80, 0, 5, 3, 3
WHERE NOT EXISTS (SELECT 1 FROM mixes WHERE name = 'Rickroll Grunge');
