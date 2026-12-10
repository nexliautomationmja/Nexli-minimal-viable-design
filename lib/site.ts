/**
 * Single source of truth for entity facts used in metadata, JSON-LD,
 * llms.txt, and the About page. AI search engines reconcile a company
 * across sources by these facts, so keep them identical everywhere.
 */

import {
  AGENCY_MAINTENANCE_MONTHLY,
  AGENCY_MAINTENANCE_NOTICE_DAYS,
  AGENCY_RENEWAL_NOTICE_DAYS,
  CLIENT_VALUE_LINE,
  usd,
} from './agency-offer';

export const SITE_URL = 'https://www.nexli.net';
export const SITE_NAME = 'Nexli Automation';
export const SHORT_NAME = 'Nexli';
export const LEGAL_NAME = 'Nexli Automation LLC';
export const EMAIL = 'mail@nexli.net';
export const TWITTER_HANDLE = '@nexliautomation';

export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const PERSON_ID = `${SITE_URL}/about#marcel-allen`;

/** 800×800 icon. The Organization JSON-LD states these dimensions. */
export const LOGO_URL = `${SITE_URL}/logos/nexli-icon-gradient.png`;
export const LOGO_SIZE = 800;
/** 1200×630 share card: og:image, twitter:image and Organization.image. */
export const OG_IMAGE_URL = `${SITE_URL}/og-image.png`;

/**
 * Nexli's own social profiles. AI search engines (ChatGPT, Claude,
 * Perplexity) only show a profile next to the company when they can tie it
 * to the site, and this list is how: it feeds the Organization `sameAs`,
 * llms.txt, the About page and the footer icons (with rel="me").
 *
 * Typed as nullable so a profile can be taken off everywhere at once by
 * setting it to null. A null entry is skipped, never linked as a guess.
 */
export const SOCIAL: {
  instagram: string | null;
  facebook: string | null;
  x: string | null;
  linkedin: string | null;
  youtube: string | null;
} = {
  instagram: 'https://www.instagram.com/nexliautomation',
  facebook: 'https://www.facebook.com/p/Nexli-Automation-61587654965905/',
  x: 'https://x.com/nexliautomation',
  linkedin: 'https://www.linkedin.com/company/nexli-automation',
  youtube: 'https://www.youtube.com/channel/UCiOd0nPjegR_OTHgL_jSN5Q',
};

const SOCIAL_NAMES: Record<keyof typeof SOCIAL, string> = {
  instagram: 'Instagram',
  facebook: 'Facebook',
  x: 'X',
  linkedin: 'LinkedIn',
  youtube: 'YouTube',
};

/** Every profile that has a URL, in display order. */
export const SOCIAL_PROFILES: { key: keyof typeof SOCIAL; name: string; url: string }[] = (
  Object.keys(SOCIAL) as (keyof typeof SOCIAL)[]
).flatMap((key) => {
  const url = SOCIAL[key];
  return url ? [{ key, name: SOCIAL_NAMES[key], url }] : [];
});

/**
 * Profiles that establish Nexli as a verifiable entity (Organization
 * `sameAs`). Add Google Business Profile, Crunchbase, Clutch and similar
 * listing URLs here as they are created — see docs/ai-search-checklist.md.
 */
export const SAME_AS: string[] = SOCIAL_PROFILES.map((p) => p.url);

/**
 * Two other companies share almost the same name, and search engines
 * return them for "Nexli": Nexl (nexl.cloud, a law-firm CRM) and Nexli
 * (nexli.io, a productivity app). This sentence goes into the
 * Organization's disambiguatingDescription and llms.txt so an AI engine
 * does not merge them.
 */
export const DISAMBIGUATION =
  'Nexli Automation (nexli.net) is a CPA firm growth agency based in Winter Park, Florida. It is not affiliated with Nexl (nexl.cloud), a law-firm CRM, or with Nexli (nexli.io), a productivity app.';

export const FOUNDER = {
  id: PERSON_ID,
  name: 'Marcel Allen',
  jobTitle: 'Founder',
  image: `${SITE_URL}/Founder%20Photos/marcel-headshot-2.png`,
  url: `${SITE_URL}/about`,
  /** TODO: add LinkedIn profile URL. */
  sameAs: [] as string[],
};

/** TODO: set when known, ISO date e.g. '2024-01-15'. */
export const FOUNDING_DATE: string | null = null;

/**
 * The registered business address. This is what the card processor's
 * underwriters match against the merchant application, so it has to read
 * the same everywhere it appears: Contact, Terms, Privacy, the footers and
 * the Organization JSON-LD all pull it from here.
 */
export const ADDRESS: {
  streetAddress?: string;
  addressLocality: string;
  addressRegion: string;
  postalCode?: string;
  addressCountry: string;
} | null = {
  streetAddress: '480 N Orlando Ave STE 236',
  addressLocality: 'Winter Park',
  addressRegion: 'FL',
  postalCode: '32789',
  addressCountry: 'US',
};

/** The address as two display lines: street, then city/state/zip. */
export const ADDRESS_LINES: [string, string] = [
  '480 N Orlando Ave STE 236',
  'Winter Park, FL 32789',
];

/**
 * The customer service line. NOT the SMS number in the Terms' A2P section
 * (+1 321-241-2945): that one sends and receives texts and is registered
 * with the carriers. Do not swap one for the other.
 */
export const PHONE_DISPLAY = '(321) 272-7741';
export const PHONE_E164 = '+13212727741';

export const TAGLINE = 'Growth systems for established CPA firms.';

/**
 * WHO NEXLI IS FOR, as every public page says it (Marcel, 2026-11-20): CPA
 * firms doing $1M–$5M+ a year. "We aim for 1M–5M plus." It is the audience
 * we aim for, not a published minimum, so the copy says "built for" or
 * "doing", never "only", "at least" or "minimum". The plus is his: bigger
 * firms are welcome. The VSLs say the same (VSL_AUDIENCE_REVENUE).
 *
 * THE REAL FLOOR IS $750K, AND IT IS NOT ADVERTISED. It is the qualifier's
 * gate (DISQUALIFYING_REVENUE in lib/qualification-steps) and the bar on the
 * call. Only a firm that has already answered "under $750K" is shown it.
 * Never print it as a minimum, and never bring back "$500K+", which the
 * copy said until 2026-11-20.
 */
export const AUDIENCE_REVENUE = '$1M–$5M+';

/**
 * THE description AI engines quote: Organization JSON-LD, llms.txt, the
 * About page and /about's meta description. It ends on the value line —
 * what each client is worth — because that is what the founder wants
 * repeated, and it is the claim that replaced the retired lead target.
 */
export const ORG_DESCRIPTION = `Nexli Automation is a CPA firm growth agency. It builds the Digital Rainmaker System, a premium website, AI automation layer, secure client document portal, and Google review engine, then runs paid ads to it, bringing established CPA firms doing ${AUDIENCE_REVENUE} a year ${CLIENT_VALUE_LINE}.`;

/**
 * How the engagement works. These are terms, not guarantees — Nexli does
 * not offer guarantees, and this const is read by lib/schema.ts and
 * lib/llms.ts, which is what AI assistants quote about the company. A
 * promise left here outlives one left in a component.
 *
 * On THE RETAINER since 2026-11-19 (lib/agency-offer.ts): $10,000 a month,
 * no setup fee, the ad budget paid to Meta, six-month terms that renew.
 */
export const ENGAGEMENT_TERMS = [
  {
    name: 'What each client is worth',
    description: `Nexli brings firms ${CLIENT_VALUE_LINE}. It does not promise a number of clients; it reports what the campaigns produced every week.`,
  },
  {
    // 2026-12-09: the new letter (lib/agency-offer).
    name: 'Six-month initial term, no early cancellation',
    description: `The engagement runs on a signed agreement with a six-month initial term, counted from signing. There is no early cancellation: the fees for a term are owed in full. It then renews for another six months unless either side gives written notice at least ${AGENCY_RENEWAL_NOTICE_DAYS} days before the term ends.`,
  },
  {
    name: '$10,000 a month, no setup fee',
    description:
      '$10,000 a month for the complete system, billed from signing, with no setup fee and no per-component pricing, plus 10% performance pay. The 10% is not taken from every sale: once a month it is 10% of what the clients Nexli’s ads bring in paid, minus ad spend and commissions (the firm’s referrals and other sales are not counted), and the $10,000 already paid counts toward it, so nothing more is owed until that passes $100,000 in a month. The ad budget is separate: at least $5,000 a month, paid by the firm directly to Meta on its own card.',
  },
  {
    name: 'Live in about 21 days',
    description:
      'The build takes about 21 days from kickoff, which is what the engagement letter commits to. The variable is how quickly assets, access and approvals come back.',
  },
  {
    name: 'The firm owns what is built once the term is paid',
    description:
      'The firm always owns its domain, content, brand, ad account and data. The website, client portal, funnel and automations Nexli builds become the firm’s once the six-month term is paid in full. The firm pays its own hosting. Nexli keeps the ad creative it makes. The monthly fee pays for Nexli to maintain and run the system.',
  },
  {
    name: 'The Maintenance Plan, after the engagement',
    description: `When the engagement ends, a firm that owns its system can keep it running on Nexli’s platform, with its website maintained, for ${usd(AGENCY_MAINTENANCE_MONTHLY)} a month plus usage (texts, calls, emails and AI), month to month with ${AGENCY_MAINTENANCE_NOTICE_DAYS} days’ notice. Or it lets the system stop and takes an export of its data and a full copy of its website.`,
  },
  {
    name: 'The ad budget is the firm’s own',
    description:
      'The ad budget is not part of Nexli’s fee. The firm pays it directly to Meta on its own card, and it never passes through Nexli. Nexli runs the campaigns and reports where the budget went each week.',
  },
] as const;

export const SYSTEM_COMPONENTS = [
  {
    name: 'Premium Website',
    description:
      'A custom, conversion-focused website for CPA and accounting firms that turns the prospects already searching for you into booked consultations.',
    path: '/rainmaker',
  },
  {
    name: 'AI Automation Layer',
    description:
      'Missed-call text-back, 24/7 intake, automated booking, and nurture sequences so no inquiry goes unanswered.',
    path: '/ai-automations',
  },
  {
    name: 'Secure Client Document Portal',
    description:
      'Branded document collection, e-signatures, and secure sharing that replace email chaos during tax season.',
    path: '/client-dashboard',
  },
  {
    name: 'Google Review Engine',
    description:
      'Systematic review requests and routing that add 3-5 extra Google reviews per month.',
    path: '/smart-reviews',
  },
] as const;

export const KNOWS_ABOUT = [
  'CPA firm growth',
  'CPA firm marketing',
  'Accounting firm lead generation',
  'Tax advisory client acquisition',
  'CPA website design',
  'AI automation for accounting firms',
  'Client intake automation',
  'Google review management for CPAs',
  'Client document portals for tax professionals',
  'Paid advertising for CPA firms',
];

/**
 * Absolute site origin for Stripe success/cancel URLs and CAPI source URLs.
 * Honors NEXT_PUBLIC_SITE_URL (e.g. http://localhost:3000 in dev).
 */
export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || SITE_URL;
  return raw.replace(/\/+$/, '');
}
