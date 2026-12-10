-- Run on PRODUCTION (Neon endpoint ep-orange-boat, the database in
-- Vercel's DATABASE_URL) BEFORE the 2026-12-10 release is merged to main.
--
-- Safe to run more than once: every statement is IF NOT EXISTS, and
-- nothing is dropped, renamed or rewritten.
--
-- Paste the whole file into the Neon SQL Editor for the production
-- project, or run:
--   node scripts/demo/run-sql.mjs scripts/production-2026-12-10.sql --env <production env file>


-- 1. REQUIRED. The Partner Program's referral code on every lead
--    (lib/leads-schema.ts partnerRef). Drizzle names every column in
--    its inserts and selects, so without this column EVERY lead write
--    fails (forms, bookings, checkout) once the release deploys.
ALTER TABLE leads ADD COLUMN IF NOT EXISTS partner_ref TEXT;


-- 2. SAFETY NET. The VSL watch log that HighIntentLead reads (lib/vsl-schema.ts).
--    It most likely exists already (/api/vsl/track has written to it for
--    months), in which case these statements do nothing.
CREATE TABLE IF NOT EXISTS "vsl_tracking" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "session_id" text NOT NULL,
  "email" text,
  "event_type" text NOT NULL,
  "video_position" real DEFAULT 0 NOT NULL,
  "video_duration" real DEFAULT 0 NOT NULL,
  "completion_percentage" real DEFAULT 0 NOT NULL,
  "milestone" integer,
  "user_agent" text,
  "ip_address" text,
  "created_at" timestamp DEFAULT now() NOT NULL,
  CONSTRAINT "vsl_tracking_pkey" PRIMARY KEY (id)
);
CREATE INDEX IF NOT EXISTS vsl_tracking_session_idx ON public.vsl_tracking USING btree (session_id);
CREATE INDEX IF NOT EXISTS vsl_tracking_email_idx ON public.vsl_tracking USING btree (email);
CREATE INDEX IF NOT EXISTS vsl_tracking_created_idx ON public.vsl_tracking USING btree (created_at);


-- 3. CHECK. Should return two rows: leads.partner_ref and
--    vsl_tracking.session_id.
SELECT table_name, column_name
FROM information_schema.columns
WHERE (table_name = 'leads' AND column_name = 'partner_ref')
   OR (table_name = 'vsl_tracking' AND column_name = 'session_id')
ORDER BY table_name;
