// ---------------------------------------------------------------------------
// The short link to a prospect's library (Marcel, 2026-12-02: the old one
// read /api/advisory-pricing/resume?t=…&to=… and ran ~218 characters, too
// long for a text and naming a page they never see).
//
//   https://www.nexli.net/library?t=<43 characters>
//
// app/library/route.ts reads it: it signs them in (the lead cookie, which is
// what lets the library record their visit for the portal), looks up their
// first name, and sends them on to /educational-library with their VSL's
// questions, the ROAS card if their booking promised it, and any ?s=
// progress (Save) or &play=<post> (the objection emails append it to
// {{contact.resume_url}}, so the link has to carry a "?" already, as it does).
//
// THE TOKEN is 32 bytes, base64url:
//   [0]       version (1)
//   [1..16]   lead id, the UUID's 16 bytes
//   [17..18]  the day it was issued (days since 1970), big-endian
//   [19]      their VSL: its place in VSL_ANGLES + 1 (0 = none) in the low
//             bits; the high bit = show the ROAS calculator card
//   [20..31]  HMAC-SHA256 of bytes 0..19 (domain-separated), first 12 bytes
// It expires after 30 days, the cookie's clock, like the long token. It's a
// bearer credential in a URL like that one too: it opens the library as
// them, which is ungated anyway, and nothing else.
//
// The old route stays: resume_url values already on contacts, and the
// emails already sent, still point at it.
// ---------------------------------------------------------------------------
import { hmacBytes } from './demo-session';
import { SITE_URL } from './site';
import { VSL_ANGLES, isVslAngle, type VslAngle } from './advisory-config';

export const LIBRARY_LINK_PATH = '/library';

const VERSION = 1;
const DOMAIN = new TextEncoder().encode('nexli-library-link:');
const PAYLOAD_BYTES = 20;
const SIG_BYTES = 12;
const ROAS_BIT = 0x80;
const MAX_AGE_DAYS = 30;

const today = () => Math.floor(Date.now() / 86_400_000);

function uuidToBytes(id: string): Uint8Array | null {
  const hex = id.replace(/-/g, '');
  if (!/^[0-9a-f]{32}$/i.test(hex)) return null;
  const out = new Uint8Array(16);
  for (let i = 0; i < 16; i++) out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return out;
}

function bytesToUuid(b: Uint8Array): string {
  const h = Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

function toBase64url(b: Uint8Array): string {
  return btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64url(s: string): Uint8Array | null {
  if (!/^[A-Za-z0-9_-]+$/.test(s)) return null;
  try {
    const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (s.length % 4)) % 4));
    return Uint8Array.from(bin, (c) => c.charCodeAt(0));
  } catch {
    return null;
  }
}

async function signature(payload: Uint8Array): Promise<Uint8Array> {
  const data = new Uint8Array(DOMAIN.length + payload.length);
  data.set(DOMAIN);
  data.set(payload, DOMAIN.length);
  return (await hmacBytes(data)).slice(0, SIG_BYTES);
}

export interface LibraryLinkOptions {
  /** Their VSL, so the library opens on its questions. */
  angle?: string | null;
  /** Show the ROAS calculator card (the Agency VSL's booking promises it). */
  roas?: boolean;
}

export async function createLibraryToken(leadId: string, opts: LibraryLinkOptions = {}): Promise<string> {
  const id = uuidToBytes(leadId);
  if (!id) throw new Error(`createLibraryToken: not a UUID: ${leadId}`);
  const payload = new Uint8Array(PAYLOAD_BYTES);
  payload[0] = VERSION;
  payload.set(id, 1);
  const day = today();
  payload[17] = (day >> 8) & 0xff;
  payload[18] = day & 0xff;
  const angle = isVslAngle(opts.angle) ? VSL_ANGLES.indexOf(opts.angle) + 1 : 0;
  payload[19] = angle | (opts.roas ? ROAS_BIT : 0);
  const out = new Uint8Array(PAYLOAD_BYTES + SIG_BYTES);
  out.set(payload);
  out.set(await signature(payload), PAYLOAD_BYTES);
  return toBase64url(out);
}

export interface LibraryToken {
  leadId: string;
  angle: VslAngle | null;
  roas: boolean;
}

/** The token's contents, or null when it is malformed, forged or older than 30 days. */
export async function readLibraryToken(token: string | null | undefined): Promise<LibraryToken | null> {
  if (!token) return null;
  const b = fromBase64url(token);
  if (!b || b.length !== PAYLOAD_BYTES + SIG_BYTES || b[0] !== VERSION) return null;
  const payload = b.slice(0, PAYLOAD_BYTES);
  const expected = await signature(payload);
  let diff = 0;
  for (let i = 0; i < SIG_BYTES; i++) diff |= expected[i] ^ b[PAYLOAD_BYTES + i];
  if (diff !== 0) return null;
  const day = (payload[17] << 8) | payload[18];
  const age = today() - day;
  if (age < 0 || age > MAX_AGE_DAYS) return null;
  const angleIndex = (payload[19] & ~ROAS_BIT) - 1;
  return {
    leadId: bytesToUuid(payload.slice(1, 17)),
    angle: VSL_ANGLES[angleIndex] ?? null,
    roas: (payload[19] & ROAS_BIT) !== 0,
  };
}

/** The whole link, e.g. for a contact's resume_url. `seen` is the library's ?s= progress. */
export async function libraryLink(leadId: string, opts: LibraryLinkOptions & { seen?: string | null } = {}): Promise<string> {
  const t = await createLibraryToken(leadId, opts);
  return `${SITE_URL}${LIBRARY_LINK_PATH}?t=${t}${opts.seen ? `&s=${opts.seen}` : ''}`;
}
