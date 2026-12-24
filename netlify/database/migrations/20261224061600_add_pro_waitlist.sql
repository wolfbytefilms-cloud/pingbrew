-- Additive migration: CafeSpeed Pro ($5/mo) remote worker waitlist & city voting.
-- Emails are stored strictly privately and never exposed by any public endpoint.

CREATE TABLE IF NOT EXISTS pro_waitlist (
  id TEXT PRIMARY KEY,
  email_private TEXT NOT NULL,
  requested_city TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pro_waitlist_created_at ON pro_waitlist(created_at DESC);
