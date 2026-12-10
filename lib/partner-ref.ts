// ---------------------------------------------------------------------------
// THE PARTNER PROGRAM'S REFERRAL CODE (Marcel, 2026-12-09).
//
// A partner shares portal.nexli.net/p/<code>. The portal counts the click and
// lands the visitor here with ?ref=<code> (plus partner UTMs). The code is
// kept in its OWN cookie for 90 days, separate from _nexli_attr, because
// _nexli_attr is rewritten by every new Facebook ad click (lib/attribution):
// a partner's referral must survive the visitor later clicking one of our
// ads. Set by middleware.ts, so it works before any script runs.
//
// First partner wins, as in the portal (nexli-portal src/lib/partners/
// attribution.ts): a different ?ref= never replaces a code already held;
// the same code again restarts the 90 days.
//
// Every lead the site records saves it in leads.partner_ref (the portal
// reads that column), and GoHighLevel gets it as the contact's Partner field
// (lib/ghl-sync). No 'use client' and no server imports: middleware, the
// browser and the API routes all use this file.
// ---------------------------------------------------------------------------

export const PARTNER_REF_COOKIE = 'nexli_ref';
export const PARTNER_REF_PARAM = 'ref';
export const PARTNER_REF_DAYS = 90;
export const PARTNER_REF_MAX_AGE = PARTNER_REF_DAYS * 24 * 60 * 60;

/** Codes the portal never issues (its shared.ts RESERVED). */
const RESERVED = new Set([
  'nexli', 'admin', 'partner', 'partners', 'portal', 'login', 'api', 'www', 'support', 'billing', 'help', 'team', 'staff',
]);

/**
 * A partner code as the portal writes it (its cleanCode): lower case,
 * letters, digits and dashes, 3 to 24 long, not a reserved word. Anything
 * else is null, so a junk ?ref= is never stored.
 */
export function cleanPartnerCode(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const code = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 24);
  if (code.length < 3 || RESERVED.has(code)) return null;
  return code;
}
