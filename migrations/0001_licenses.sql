CREATE TABLE IF NOT EXISTS licenses (
  id            TEXT PRIMARY KEY,
  email         TEXT NOT NULL,
  tier          TEXT NOT NULL,
  order_id      TEXT NOT NULL UNIQUE,
  issued_at     INTEGER NOT NULL,
  license_key   TEXT NOT NULL,
  email_sent_at INTEGER
);

CREATE INDEX IF NOT EXISTS idx_licenses_email ON licenses(email);
