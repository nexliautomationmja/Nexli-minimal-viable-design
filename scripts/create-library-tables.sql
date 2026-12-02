-- The educational library's activity tables (Marcel, 2026-12-01).
--
-- /educational-library records what a known lead (the signed nexli_demo_lead
-- cookie, set by the booking emails' resume link) does there:
-- lib/library-tracking.ts writes, app/api/library/track is the route.
-- nexli-portal reads both for the Pipeline's call-prep chips, the Library
-- sheet and the library alert texts.
--
-- OWNED BY THIS SITE. The portal mirrors them read-only in
-- src/db/external-schema.ts and leaves them out of drizzle-kit
-- (tablesFilter), so a push from the portal never drops them. Change a
-- column here and in lib/library-schema.ts, then hand the portal the change.
--
-- Run against Neon via the console, psql, or:
--   node scripts/demo/run-sql.mjs scripts/create-library-tables.sql --env .env.local
-- Idempotent. Creates only; nothing here writes a row.

-- One row per lead: where their call prep stands now.
CREATE TABLE IF NOT EXISTS library_progress (
  lead_id         UUID PRIMARY KEY REFERENCES leads(id) ON DELETE CASCADE,
  -- Call-prep %, 0–100: their checklist's questions whose essential post they've seen.
  progress        INTEGER NOT NULL CHECK (progress BETWEEN 0 AND 100),
  answered        INTEGER NOT NULL,
  total           INTEGER NOT NULL,
  -- The checklist questions still open: [{ "id": ..., "title": ... }].
  open_questions  JSONB NOT NULL,
  -- Ids of every post counted as watched or read, on any device.
  seen_posts      JSONB NOT NULL,
  -- The VSL they booked from ('agency' | 'acquisition' | 'better-clients' | 'systems'), or null.
  angle           TEXT,
  first_opened_at TIMESTAMPTZ NOT NULL,
  last_seen_at    TIMESTAMPTZ NOT NULL,
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Append-only: what happened, when.
CREATE TABLE IF NOT EXISTS library_events (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id    UUID NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
  type       TEXT NOT NULL CHECK (type IN ('opened', 'video_seen', 'question_answered', 'ready', 'click')),
  -- The post id, question id or link.
  ref        TEXT,
  -- Readable: the post's first line, the question, or the link's text.
  label      TEXT,
  -- The post's topic id. The price topic is 'price'.
  topic      TEXT,
  -- Call-prep % at that moment.
  value      INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS library_events_lead_created_idx ON library_events (lead_id, created_at);
CREATE INDEX IF NOT EXISTS library_events_created_idx ON library_events (created_at);

-- A video is seen, a question ticked and 100% reached once per lead. Two
-- syncs racing from two tabs then can't log either twice (the writes use
-- ON CONFLICT DO NOTHING). 'opened' and 'click' repeat.
CREATE UNIQUE INDEX IF NOT EXISTS library_events_once_idx
  ON library_events (lead_id, type, ref) WHERE type IN ('video_seen', 'question_answered');
CREATE UNIQUE INDEX IF NOT EXISTS library_events_ready_idx
  ON library_events (lead_id) WHERE type = 'ready';
