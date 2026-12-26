CREATE TABLE IF NOT EXISTS surveys (owner_id TEXT NOT NULL, id TEXT NOT NULL, visit_date TEXT NOT NULL, visit_time TEXT NOT NULL, details TEXT NOT NULL CHECK(json_valid(details)), sketch_key TEXT, version INTEGER NOT NULL DEFAULT 1, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, deleted INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(owner_id,id));
CREATE INDEX IF NOT EXISTS surveys_day ON surveys(owner_id,visit_date,visit_time);
CREATE TABLE IF NOT EXISTS diary_access (key_hash TEXT PRIMARY KEY, owner_id TEXT NOT NULL, enabled INTEGER NOT NULL DEFAULT 1);
CREATE TABLE IF NOT EXISTS sketch_parts(owner TEXT, survey TEXT, upload TEXT, revision INTEGER, part INTEGER, payload TEXT NOT NULL, created INTEGER DEFAULT (unixepoch()), PRIMARY KEY(owner,survey,upload,part));
CREATE TABLE IF NOT EXISTS book_users(login TEXT PRIMARY KEY,access_id TEXT NOT NULL,salt TEXT NOT NULL,verifier TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS book_sessions(digest TEXT PRIMARY KEY,login TEXT NOT NULL,expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS book_attempts(bucket TEXT PRIMARY KEY,hits INTEGER NOT NULL,expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS book_invites(login TEXT PRIMARY KEY,invite TEXT NOT NULL,access TEXT NOT NULL);
