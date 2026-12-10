// ---------------------------------------------------------------------------
// THE FIVE BOTTLENECKS (Marcel, 2026-12-07): the framework behind the
// Bottleneck Analysis. The five places a firm's growth gets stuck, what goes
// wrong at each, and how we fix it. It is the same five systems as "What you
// get", told as a diagnosis instead of a product list.
//
// Drawn by VslFunnel's TransformationSection, which is off the VSLs since
// the same day (they are the training and the calendar only). Marcel
// looked at it as a library carousel too and passed (2026-12-07). Plain
// data, so it imports on the server and in the browser alike.
// ---------------------------------------------------------------------------

import { AGENCY_ENGAGEMENT_LOW, usd } from './agency-offer';

export type BottleneckKey = 'attention' | 'impression' | 'response' | 'experience' | 'reputation';

export interface Bottleneck {
  key: BottleneckKey;
  /** Title case, for the VSL's cards. */
  title: string;
  /** Sentence case with the library's *emphasis*, for its cards. */
  cardTitle: string;
  stuck: string;
  fix: string;
}

export const BOTTLENECKS: Bottleneck[] = [
  {
    key: 'attention',
    title: 'Getting in Front of the Right People',
    cardTitle: 'Getting in front of *the right people.*',
    stuck: 'Referrals bring whoever they bring, and ads tuned for cheap leads bring people who can’t afford planning.',
    fix: 'Meta campaigns written for high earners and business owners, built and run for you, with the creative made for you, photo and video. The budget goes to Meta on your own card.',
  },
  {
    key: 'impression',
    title: 'The First Impression',
    cardTitle: 'The first *impression.*',
    stuck: 'A high earner checks your website before they reach out. If it looks like every other firm’s, you get priced like every other firm.',
    fix: 'A custom website on your own domain that presents your firm as the planning advisor, not the place that files returns.',
  },
  {
    key: 'response',
    title: 'How Fast They Hear Back',
    cardTitle: 'How fast *they hear back.*',
    stuck: 'Inquiries sit in an inbox until someone has time, and by then the prospect has booked with whoever answered first.',
    fix: 'AI automations that reply, qualify and follow up the moment someone reaches out, day or night.',
  },
  {
    key: 'experience',
    title: 'The Client Experience',
    cardTitle: 'The client *experience.*',
    stuck: `Engagement letters by email, documents by text, invoices chased by hand. It feels like a $500 return, even when the fee is ${usd(AGENCY_ENGAGEMENT_LOW)}.`,
    fix: 'One branded portal for invoicing, engagement letters, document collection and secure messaging.',
  },
  {
    key: 'reputation',
    title: 'Your Reputation on Google',
    cardTitle: 'Your reputation *on Google.*',
    stuck: 'Happy clients rarely leave a review unless they’re asked, so a thin Google profile loses prospects to the firm down the street.',
    fix: 'An automated review request that sends your happiest clients to Google at the right moment.',
  },
];
