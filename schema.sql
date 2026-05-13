-- Medieval Literature Database — D1 Schema
-- 中世纪文学数据库 — D1 架构

PRAGMA foreign_keys = ON;

DROP TABLE IF EXISTS submissions;
DROP TABLE IF EXISTS works;
DROP TABLE IF EXISTS authors;
DROP TABLE IF EXISTS periods;
DROP TABLE IF EXISTS regions;
DROP TABLE IF EXISTS languages;

CREATE TABLE periods (
  id      INTEGER PRIMARY KEY AUTOINCREMENT,
  code    TEXT UNIQUE NOT NULL,         -- 'early' | 'high' | 'late'
  name_en TEXT NOT NULL,
  name_zh TEXT NOT NULL,
  year_from INTEGER NOT NULL,
  year_to   INTEGER NOT NULL
);

CREATE TABLE regions (
  id      INTEGER PRIMARY KEY AUTOINCREMENT,
  code    TEXT UNIQUE NOT NULL,
  name_en TEXT NOT NULL,
  name_zh TEXT NOT NULL
);

CREATE TABLE languages (
  id      INTEGER PRIMARY KEY AUTOINCREMENT,
  code    TEXT UNIQUE NOT NULL,
  name_en TEXT NOT NULL,
  name_zh TEXT NOT NULL
);

CREATE TABLE authors (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  name_en     TEXT NOT NULL,
  name_zh     TEXT NOT NULL,
  birth_year  INTEGER,
  death_year  INTEGER,
  bio_en      TEXT,
  bio_zh      TEXT,
  region_id   INTEGER REFERENCES regions(id)
);

CREATE TABLE works (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  title_en      TEXT NOT NULL,
  title_zh      TEXT NOT NULL,
  title_orig    TEXT,                   -- title in original language
  author_id     INTEGER REFERENCES authors(id),
  period_id     INTEGER REFERENCES periods(id),
  region_id     INTEGER REFERENCES regions(id),
  language_id   INTEGER REFERENCES languages(id),
  year_written  INTEGER,                -- approximate year (CE)
  genre_en      TEXT,
  genre_zh      TEXT,
  summary_en    TEXT,
  summary_zh    TEXT,
  themes_en     TEXT,                   -- comma-separated
  themes_zh     TEXT,
  notes_en      TEXT,
  notes_zh      TEXT,
  created_at    TEXT DEFAULT CURRENT_TIMESTAMP
);

-- User-submitted works (require approval before promotion to `works`)
CREATE TABLE submissions (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  title_en      TEXT NOT NULL,
  title_zh      TEXT,
  author_name   TEXT,
  year_written  INTEGER,
  region        TEXT,
  language      TEXT,
  summary       TEXT,
  submitter     TEXT,
  status        TEXT DEFAULT 'pending', -- pending | approved | rejected
  created_at    TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_works_period   ON works(period_id);
CREATE INDEX idx_works_region   ON works(region_id);
CREATE INDEX idx_works_language ON works(language_id);
CREATE INDEX idx_works_author   ON works(author_id);
CREATE INDEX idx_works_year     ON works(year_written);
