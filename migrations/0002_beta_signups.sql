CREATE TABLE IF NOT EXISTS beta_signups (
  id          TEXT PRIMARY KEY,
  email       TEXT NOT NULL UNIQUE,
  role        TEXT,
  wants_beta  INTEGER NOT NULL DEFAULT 0,
  created_at  INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_beta_signups_created_at ON beta_signups(created_at);
