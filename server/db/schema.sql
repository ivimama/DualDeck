-- ═══════════════════════════════════════════════════════════
--  DualDeck – схема на базата данни (PostgreSQL)
--  Пуска се с:  npm run db:setup   (от папка server/)
--  или ръчно:   psql -U postgres -d dualdeck -f db/schema.sql
-- ═══════════════════════════════════════════════════════════

-- Песни в библиотеката
CREATE TABLE IF NOT EXISTS tracks (
  id           SERIAL PRIMARY KEY,
  title        VARCHAR(200) NOT NULL,
  artist       VARCHAR(200) NOT NULL,
  youtube_id   VARCHAR(20)  NOT NULL UNIQUE,              -- 11-символното ID от линка
  genre        VARCHAR(30)  NOT NULL,
  mood         VARCHAR(30)  NOT NULL,
  bpm          INTEGER      NOT NULL CHECK (bpm BETWEEN 40 AND 250),
  camelot_key  VARCHAR(3)   NOT NULL CHECK (camelot_key ~ '^(1[0-2]|[1-9])[AB]$'),  -- напр. 8A, 11B
  energy       SMALLINT     NOT NULL DEFAULT 5 CHECK (energy BETWEEN 1 AND 10),
  is_favorite  BOOLEAN      NOT NULL DEFAULT FALSE,
  created_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- Запазени миксове (две песни + настройките на миксера)
CREATE TABLE IF NOT EXISTS mixes (
  id           SERIAL PRIMARY KEY,
  name         VARCHAR(120) NOT NULL,
  description  TEXT,
  track_a_id   INTEGER  NOT NULL REFERENCES tracks(id) ON DELETE CASCADE,
  track_b_id   INTEGER  NOT NULL REFERENCES tracks(id) ON DELETE CASCADE,
  crossfader   SMALLINT NOT NULL DEFAULT 50  CHECK (crossfader BETWEEN 0 AND 100),
  volume_a     SMALLINT NOT NULL DEFAULT 100 CHECK (volume_a BETWEEN 0 AND 100),
  volume_b     SMALLINT NOT NULL DEFAULT 100 CHECK (volume_b BETWEEN 0 AND 100),
  start_a      INTEGER  NOT NULL DEFAULT 0   CHECK (start_a >= 0),   -- секунда, от която стартира дек A
  start_b      INTEGER  NOT NULL DEFAULT 0   CHECK (start_b >= 0),
  rating       SMALLINT CHECK (rating BETWEEN 1 AND 5),
  play_count   INTEGER  NOT NULL DEFAULT 0,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT mixes_different_tracks CHECK (track_a_id <> track_b_id)
);

-- Индекси за по-бързо филтриране/сортиране
CREATE INDEX IF NOT EXISTS idx_tracks_genre ON tracks (genre);
CREATE INDEX IF NOT EXISTS idx_tracks_mood  ON tracks (mood);
CREATE INDEX IF NOT EXISTS idx_mixes_track_a ON mixes (track_a_id);
CREATE INDEX IF NOT EXISTS idx_mixes_track_b ON mixes (track_b_id);
