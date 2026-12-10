-- The Partner Program's referral code on each lead (Marcel, 2026-12-09).
--
-- A visitor who arrives with ?ref=<code> keeps the code for 90 days in the
-- nexli_ref cookie (middleware.ts, lib/partner-ref.ts); every lead the site
-- records saves it here. Written when the row is created, never replaced:
-- the first partner wins, as in the portal. nexli-portal reads this column
-- (src/lib/partners/attribution.ts, through to_jsonb, so it never broke
-- while the column was missing).
--
-- RUN IT BEFORE THE SITE CODE THAT WRITES IT IS DEPLOYED: Drizzle names
-- every schema column in its inserts and selects, so the site's lead writes
-- fail until this column exists.
--
-- Run against the branch Vercel's production DATABASE_URL points at
-- (endpoint ep-orange-boat-ahqbz6yx), and against your local dev branch.
-- Idempotent.
--
--   node scripts/demo/run-sql.mjs scripts/add-lead-partner-ref-column.sql --env <env file>

ALTER TABLE leads ADD COLUMN IF NOT EXISTS partner_ref TEXT;
