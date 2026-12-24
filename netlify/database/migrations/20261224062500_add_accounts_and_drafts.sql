-- Additive migration: user accounts linkage, location ping log, and autosaved check drafts.
-- Privacy: all emails and exact GPS coordinates stay strictly private to the owning user.

ALTER TABLE speed_checks
  ADD COLUMN IF NOT EXISTS user_id TEXT;

CREATE INDEX IF NOT EXISTS idx_speed_checks_user_id ON speed_checks(user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS user_profiles (
  user_id TEXT PRIMARY KEY,
  email_private TEXT,
  display_name TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS location_pings (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  session_key TEXT,
  lat DOUBLE PRECISION NOT NULL,
  lng DOUBLE PRECISION NOT NULL,
  accuracy_m DOUBLE PRECISION,
  matched_cafe_id TEXT REFERENCES cafes(id) ON DELETE SET NULL,
  distance_m DOUBLE PRECISION,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_location_pings_user_id ON location_pings(user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS check_drafts (
  draft_key TEXT PRIMARY KEY,
  user_id TEXT,
  session_key TEXT,
  cafe_id TEXT,
  step_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
