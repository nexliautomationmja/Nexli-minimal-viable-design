/**
 * The one function the funnel routes call to push a lead into GoHighLevel.
 *
 * It does three things, in order, and never throws:
 *   1. Upsert the contact by email, with the qualifier answers as custom
 *      fields and the right tags.
 *   2. Add the tags again explicitly, so they land even if the upsert
 *      ignored them (GHL has historically been inconsistent here).
 *   3. Append a note containing every answer in plain English. This is the
 *      belt-and-braces surface: even with no custom fields mapped in the
 *      account, a human opening the contact sees the whole picture.
 */
import {
  addContactNote,
  addContactTags,
  removeContactTags,
  buildCustomFields,
  isGhlConfigured,
  updateContactCustomFields,
  upsertContact,
} from './ghl';
import { and, eq, sql } from 'drizzle-orm';
import { candorLink } from './candor-transcript';
import { getDb } from './db';
import { leads } from './leads-schema';
import { resolvePartnerRef } from './partner-ref-server';
import { qualificationLabel, type QualificationAnswers } from './qualification-steps';
import type { FunnelPath } from './demo-config';

export interface SyncContactInput {
  /**
   * The site's lead row. Its ghl_contact_id is set to the contact this
   * sync lands on (saveGhlContactId), which is how nexli-portal matches the
   * row, and its library activity, to a Pipeline lead. Pass it whenever
   * the row is known.
   */
  leadId?: string | null;
  email: string;
  firstName?: string | null;
  lastName?: string | null;
  phone?: string | null;
  firmName?: string | null;
  websiteUrl?: string | null;
  source: string;
  tags: string[];
  /** Tags this stage supersedes — removed after the new ones are applied. */
  removeTags?: string[];
  attribution?: Record<string, string | null | undefined> | null;
  /** Present once the qualifier has run. */
  answers?: QualificationAnswers | null;
  leadScore?: string | null;
  funnelPath?: FunnelPath | null;
  /** One-click link back into the funnel, stored so ANY later workflow or
   *  email can use it — not just the one the webhook triggers. */
  resumeUrl?: string | null;
  /**
   * ISO start time of a booked call, written to the booking_start custom
   * field. Without it a reminder workflow can only wait a fixed period
   * from the booking itself, which is wrong for anyone who books three
   * weeks out — "48 hours before the call" needs the call's time on the
   * contact to count back from.
   */
  bookingStart?: string | null;
  /**
   * Write the contact's own Candor link to the candor_url custom field —
   * /candor?c=<this contact's id> — for the booking-flow email and SMS to
   * use as {{contact.candor_url}}. A contact field, not a webhook value, so
   * it works whatever starts the workflow (appointment status, tag or
   * webhook), the way {{contact.booking_start}} already does.
   */
  candorUrl?: boolean;
  /**
   * A partner's code for the Partner field, when the caller knows it. Left
   * out, it is read from the lead row (leadId), else from the visitor's
   * cookie or the attribution: partnerRefFor below.
   */
  partnerRef?: string | null;
  /** Extra lines appended to the note, e.g. "Booked the growth call". */
  noteHeading?: string;
  extraNoteLines?: string[];
}

/**
 * Every qualifier answer as a readable block. Unlike the older
 * formatAnswersAsNotes in QualificationProvider, this includes tax savings
 * and the funnel path.
 */
export function formatQualificationNote(input: SyncContactInput): string {
  const a = input.answers;
  const lines: string[] = [input.noteHeading || 'Nexli demo funnel'];

  if (input.firmName) lines.push(`Firm: ${input.firmName}`);
  if (input.websiteUrl) lines.push(`Website: ${input.websiteUrl}`);

  if (a) {
    lines.push('', '--- Qualification answers ---');
    lines.push(`US based: ${a.usBased === null ? 'N/A' : a.usBased ? 'Yes' : 'No'}`);
    lines.push(`Decision role: ${qualificationLabel('decisionRole', a.decisionRole) ?? 'N/A'}`);
    lines.push(`Primary goal: ${qualificationLabel('goal', a.goal) ?? 'N/A'}`);
    lines.push(`Problem duration: ${qualificationLabel('problemDuration', a.problemDuration) ?? 'N/A'}`);
    lines.push(`Annual revenue: ${qualificationLabel('annualRevenue', a.annualRevenue) ?? 'N/A'}`);
    lines.push(`Biggest tax saving: ${qualificationLabel('taxSavings', a.taxSavings) ?? 'N/A'}`);
    if (a.goalTag) lines.push(`Goal tag: ${a.goalTag}`);
    if (a.taxSavingsTag) lines.push(`Tax planning tier: ${a.taxSavingsTag}`);
  }

  if (input.leadScore) lines.push('', `Lead score: ${input.leadScore}`);
  if (input.funnelPath) {
    lines.push(
      `Routed to: ${
        input.funnelPath === 'agency'
          ? 'agency pitch (booking call)'
          : input.funnelPath === 'not-a-fit'
            ? 'not a fit for the engine (advisory buyer below the bar)'
            : 'web pitch (self-serve website + portal)'
      }`,
    );
  }
  if (input.extraNoteLines?.length) lines.push('', ...input.extraNoteLines);
  lines.push('', `Recorded ${new Date().toISOString()}`);
  return lines.join('\n');
}

/**
 * The Partner field's value (lib/partner-ref). The lead row's partner_ref
 * when the row is known: it is what the portal credits, written once when
 * the row was created, so the contact never says otherwise. Without a row,
 * the visitor's cookie or the attribution. Never throws.
 */
async function partnerRefFor(input: SyncContactInput): Promise<string | null> {
  if (input.partnerRef !== undefined) return input.partnerRef;
  if (!input.leadId) return resolvePartnerRef(input.attribution);
  const db = getDb();
  if (!db) return null;
  try {
    const [row] = await db
      .select({ partnerRef: leads.partnerRef })
      .from(leads)
      .where(eq(leads.id, input.leadId))
      .limit(1);
    return row?.partnerRef ?? null;
  } catch (err) {
    console.error(`[GHL] partner_ref not read for lead ${input.leadId}:`, err instanceof Error ? err.message : err);
    return null;
  }
}

export interface SyncResult {
  ok: boolean;
  contactId?: string;
  skipped?: boolean;
  error?: string;
}

/**
 * Stamp a lead row with its GHL contact id. GHL upserts by email, so the
 * contact a sync returns is the current one for the row's email: a
 * different id on the row (a merged or re-created contact) is replaced.
 * Never throws.
 */
export async function saveGhlContactId(leadId: string, contactId: string): Promise<void> {
  const db = getDb();
  if (!db) return;
  try {
    await db
      .update(leads)
      .set({ ghlContactId: contactId })
      .where(and(eq(leads.id, leadId), sql`${leads.ghlContactId} IS DISTINCT FROM ${contactId}`));
  } catch (err) {
    console.error(`[GHL] ghl_contact_id not saved on lead ${leadId}:`, err instanceof Error ? err.message : err);
  }
}

/**
 * Push a lead and its qualifier answers onto the GoHighLevel contact.
 * Safe to call from any route: it never throws and logs its own failures.
 */
export async function syncContactToGhl(input: SyncContactInput): Promise<SyncResult> {
  if (!isGhlConfigured()) {
    console.warn('[GHL] GHL_API_KEY / GHL_LOCATION_ID not set — skipping contact sync');
    return { ok: false, skipped: true, error: 'not configured' };
  }
  if (!input.email) return { ok: false, error: 'no email' };

  const a = input.answers;
  const customFields = buildCustomFields({
    nexli_us_based: a?.usBased === null || a?.usBased === undefined ? null : a.usBased ? 'Yes' : 'No',
    nexli_decision_role: qualificationLabel('decisionRole', a?.decisionRole ?? null),
    nexli_primary_goal: qualificationLabel('goal', a?.goal ?? null),
    nexli_problem_duration: qualificationLabel('problemDuration', a?.problemDuration ?? null),
    nexli_annual_revenue: qualificationLabel('annualRevenue', a?.annualRevenue ?? null),
    nexli_tax_savings: qualificationLabel('taxSavings', a?.taxSavings ?? null),
    nexli_lead_score: input.leadScore ?? null,
    nexli_funnel_path: input.funnelPath ?? null,
    resume_url: input.resumeUrl ?? null,
    booking_start: input.bookingStart ?? null,
    // The Partner Program (2026-12-09): the GHL field named "Partner", key
    // contact.partner. Blank is left out, so it never clears one.
    partner: await partnerRefFor(input),
  });

  const upserted = await upsertContact({
    email: input.email,
    phone: input.phone,
    firstName: input.firstName,
    lastName: input.lastName,
    companyName: input.firmName,
    website: input.websiteUrl,
    tags: input.tags,
    customFields,
    source: input.source,
    attribution: input.attribution,
  });

  if (!upserted.ok || !upserted.data) {
    return { ok: false, error: upserted.error };
  }
  const contactId = upserted.data.id;
  if (input.leadId) await saveGhlContactId(input.leadId, contactId);

  // Needs the id, so it cannot ride on the upsert. Before the tags below,
  // so it is on the contact as early as possible for a tag-started flow.
  if (input.candorUrl) {
    const set = await updateContactCustomFields(
      contactId,
      buildCustomFields({ candor_url: candorLink(contactId) }),
    );
    if (!set.ok) console.error(`[GHL] candor_url not written for ${contactId}: ${set.error}`);
  }

  // Tags and the note are independent of the upsert succeeding at field level.
  await addContactTags(contactId, input.tags);
  // After adding, so the contact is never momentarily untagged.
  if (input.removeTags?.length) await removeContactTags(contactId, input.removeTags);
  const note = await addContactNote(contactId, formatQualificationNote(input));

  return { ok: note.ok, contactId, error: note.ok ? undefined : note.error };
}
