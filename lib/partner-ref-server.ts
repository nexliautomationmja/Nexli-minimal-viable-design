import { cookies } from 'next/headers';
import { cleanPartnerCode, PARTNER_REF_COOKIE } from './partner-ref';

/**
 * The partner code for the lead a route is recording (lib/partner-ref).
 *
 * The visitor's own nexli_ref cookie first: it rides on every same-origin
 * request, so no form has to remember to send it. Else the `partner_ref` the
 * browser put in the body's attribution, which is how it reaches a request
 * that isn't the visitor's: Cal's booking webhook gets it from the booking's
 * metadata (components/funnel/VslBooking). Null when there is neither, or
 * outside a request. Never throws.
 */
export async function resolvePartnerRef(attribution?: unknown): Promise<string | null> {
  let fromCookie: string | null = null;
  try {
    fromCookie = cleanPartnerCode((await cookies()).get(PARTNER_REF_COOKIE)?.value);
  } catch {
    // Not in a request (a script, a test): only the body can say.
  }
  if (fromCookie) return fromCookie;
  if (attribution && typeof attribution === 'object') {
    return cleanPartnerCode((attribution as { partner_ref?: unknown }).partner_ref);
  }
  return null;
}
