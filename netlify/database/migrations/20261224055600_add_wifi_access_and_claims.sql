-- Additive migration: Wi-Fi access type + cafe owner claim requests.
-- Keeps existing applied migrations untouched and preserves zero fake data.

ALTER TABLE cafes
  ADD COLUMN IF NOT EXISTS wifi_access TEXT,
  ADD COLUMN IF NOT EXISTS is_verified_owner BOOLEAN NOT NULL DEFAULT FALSE;

CREATE TABLE IF NOT EXISTS cafe_claims (
  id TEXT PRIMARY KEY,
  cafe_id TEXT NOT NULL REFERENCES cafes(id) ON DELETE CASCADE,
  owner_name TEXT NOT NULL,
  owner_email_private TEXT NOT NULL,
  role TEXT,
  wifi_access TEXT,
  wifi_note TEXT,
  outlets TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_cafe_claims_cafe_id ON cafe_claims(cafe_id, created_at DESC);
