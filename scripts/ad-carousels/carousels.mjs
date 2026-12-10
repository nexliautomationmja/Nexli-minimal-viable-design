// ---------------------------------------------------------------------------
// Insecurity-style carousel ads for CPA firm owners (Marcel, 2026-12-02):
// pain first, in the educational library's card style, driving to the VSL
// that makes the same argument, where they book in place.
//
//   Angle A, "the firm runs on you"   -> /systems
//   Angle B, "priced like a commodity" -> /better-clients
//
// Rendered by render.mjs to 1080x1350 PNGs (4:5, the library's card shape
// and Meta's feed carousel size).
//
// Copy rules this follows (memory + lib/agency-offer):
//   - no lead counts, no guarantees, no price;
//   - $15,000 to $55,000 is per planning ENGAGEMENT, never a promise;
//   - what we build is only what's sold: ads with an AI avatar (nobody at
//     the firm films), website and funnel, follow-up for everyone who
//     doesn't book, client portal (sign, upload, pay), weekly report;
//   - the firm's end: show up to the calls, deliver the planning, pay Meta;
//   - business pain only, never the reader's personal finances or health
//     (Meta's personal-attributes policy).
//
// Slide kinds: text { tone: warm | blue | green, kicker, title, body?, list?,
// cta? }, showcase { kicker, title, device: phone | browser, image, ratio }.
// *Stars* in a title are the gradient words.
// ---------------------------------------------------------------------------

const utm = (content, path) =>
  `https://www.nexli.net${path}?utm_source=facebook&utm_medium=paid_social&utm_campaign=cpa_insecurity_carousels&utm_content=${content}`;

const CTA_BODY = 'Watch the short breakdown, then pick a time for your call. No forms to fill in.';

export const CAROUSELS = [
  // ── Angle A: the firm runs on you ─────────────────────────────────────────
  {
    id: 'A1',
    folder: 'A1 - SYSTEMS - You built a job',
    angle: 'The firm runs on you',
    url: utm('A1_built_a_job', '/systems'),
    display: 'nexli.net/systems',
    slides: [
      { kind: 'text', tone: 'warm', kicker: 'For CPA firm owners', title: 'You didn’t build a firm. *You built a job you can’t quit.*', body: 'Swipe if the firm stops when you do.', swipe: true },
      { kind: 'text', tone: 'warm', kicker: 'Be honest', title: 'Every client wants *you.* Every decision waits for *you.*', body: 'New work, hard questions, the first conversation with a prospect. None of it happens unless you’re in the room.' },
      { kind: 'text', tone: 'warm', kicker: 'The part nobody says out loud', title: 'More clients just means *more of you.*', body: 'So the firm can only grow as fast as you can work. That isn’t a limit on demand. It’s a limit on you.' },
      { kind: 'text', tone: 'blue', kicker: 'What the firms pulling ahead do', title: 'They stopped *being the system.*', body: 'Finding clients, following up and warming them up for the first call runs without the owner. The owner shows up for the work only they can do.' },
      { kind: 'showcase', kicker: 'What we build for you', title: 'A system that *sells while you work.*', device: 'phone', image: 'public/library/website-phone.jpg', ratio: 780 / 1688 },
      { kind: 'text', tone: 'green', kicker: 'What runs without you', title: 'Your part is *the planning.*', list: ['Ads with an AI avatar, so nobody at your firm films', 'A website that explains your planning before the call', 'Follow-up for everyone who doesn’t book', 'A client portal to sign, upload and pay', 'A report every week, so you see it working'] },
      { kind: 'text', tone: 'green', kicker: 'Built for established CPA firms', title: 'See how it runs *without you.*', body: CTA_BODY, cta: 'Watch & book your call' },
    ],
    cardHeadlines: ['You built a job, not a firm', 'Everything waits for you', 'Growth capped at your hours', 'Stop being the system', 'A system that sells for you', 'Your part: the planning', 'Watch & book your call'],
    primaryText: `You didn’t build a firm. You built a job you can’t quit.

Every new client wants you. Every hard question waits for you. Every prospect needs a first conversation with you.

So the firm grows exactly as fast as you can work. And you’re already working as hard as you can.

The firms pulling ahead stopped being the system:
→ Ads bring in owners who want planning, with an AI avatar as the face, so nobody at the firm films
→ A website and video library explain the planning before the first call
→ Follow-up runs for everyone who doesn’t book
→ Clients sign, upload and pay in one portal

You show up for the calls and the planning. The rest runs without you.

Built for established CPA firms. Watch the short breakdown, then book your call.`,
    headline: 'Build a firm that runs without you',
    description: 'Watch the breakdown, then book a call.',
    button: 'Learn More',
  },
  {
    id: 'A2',
    folder: 'A2 - SYSTEMS - The two-week test',
    angle: 'The firm runs on you',
    url: utm('A2_two_week_test', '/systems'),
    display: 'nexli.net/systems',
    slides: [
      { kind: 'text', tone: 'warm', kicker: 'The two-week test', title: 'Take two weeks off. *What happens to your firm?*', body: 'If your stomach just dropped, keep swiping.', swipe: true },
      { kind: 'text', tone: 'warm', kicker: 'Here’s what stops', title: 'Everything that *needs you.*', list: ['New inquiries wait', 'Proposals wait', 'Clients who want advice wait', 'Growth waits'] },
      { kind: 'text', tone: 'warm', kicker: 'Call it what it is', title: 'You’re not the owner. *You’re the bottleneck.*', body: 'Twelve-hour days feel like progress. All they do is move the ceiling to wherever your hours run out.' },
      { kind: 'text', tone: 'blue', kicker: 'Systems beat effort', title: 'McDonald’s doesn’t sell the best burger. *It sells the best system.*', body: 'Your firm already has the expertise. What it’s missing is a system that brings clients in without you.' },
      { kind: 'showcase', kicker: 'What we build for you', title: 'Where clients *sign, upload and pay.*', device: 'browser', image: 'public/email/system/portal.jpg', ratio: 1200 / 722 },
      { kind: 'text', tone: 'green', kicker: 'How the work splits', title: 'We run the growth. *You do the planning.*', list: ['The ads, with an AI avatar so nobody films', 'The website and the funnel', 'Follow-up for everyone who doesn’t book', 'The client portal and a weekly report'] },
      { kind: 'text', tone: 'green', kicker: 'Built for established CPA firms', title: 'Pass the *two-week test.*', body: CTA_BODY, cta: 'Watch & book your call' },
    ],
    cardHeadlines: ['Take two weeks off?', 'Everything waits for you', 'You’re the bottleneck', 'Systems beat effort', 'Sign, upload and pay', 'We run the growth', 'Watch & book your call'],
    primaryText: `Take two weeks off. What happens to your firm?

New inquiries wait. Proposals wait. Clients who want advice wait. Growth waits.

That isn’t ownership. That’s being the bottleneck of your own business.

McDonald’s doesn’t sell the best burger. It sells the best system. Your firm already has the expertise. What it’s missing is the system:
→ Ads with an AI avatar, so nobody at your firm films
→ A website and funnel that warm owners up before they call
→ Follow-up for everyone who doesn’t book
→ A client portal and a report every week

We run the growth. You show up to the calls and deliver the planning.

Built for established CPA firms. Watch the short breakdown, then book your call.`,
    headline: 'Could your firm survive two weeks without you?',
    description: 'Watch the breakdown, then book a call.',
    button: 'Learn More',
  },

  // ── Angle B: priced like a commodity ──────────────────────────────────────
  {
    id: 'B1',
    folder: 'B1 - BETTER CLIENTS - Smartest and cheapest',
    angle: 'Priced like a commodity',
    url: utm('B1_smartest_cheapest', '/better-clients'),
    display: 'nexli.net/better-clients',
    slides: [
      { kind: 'text', tone: 'warm', kicker: 'For CPA firm owners', title: 'The smartest person in the room. *The cheapest one too.*', body: 'Swipe if your best advice comes free with a tax return.', swipe: true },
      { kind: 'text', tone: 'warm', kicker: 'Sound familiar?', title: 'They argue about *an $800 invoice.*', body: 'They send a shoebox in April and want it back by Friday. Then they leave for someone fifty dollars cheaper.' },
      { kind: 'text', tone: 'warm', kicker: 'Why it keeps happening', title: 'Compliance pays once a year *and competes on price.*', body: 'You can’t win a price war against someone who will always charge fifty dollars less.' },
      { kind: 'text', tone: 'blue', kicker: 'What planning pays', title: 'Planning engagements run *$15,000 to $55,000.*', body: 'Same expertise. A different offer, in front of different owners.' },
      { kind: 'showcase', kicker: 'How the right owners find you', title: 'Your ads need a face. *Not yours.*', device: 'phone', image: 'public/ai-avatars/jasmine/05-selfie-turquoise.webp', ratio: 893 / 1600 },
      { kind: 'text', tone: 'green', kicker: 'What we build and run', title: 'Get positioned for *the $15,000 client.*', list: ['Ads that speak to owners who want planning, not filing', 'An AI avatar, so nobody at your firm films', 'A website and video library that sell the planning before the call', 'Follow-up for everyone who doesn’t book'] },
      { kind: 'text', tone: 'green', kicker: 'Built for established CPA firms', title: 'Stop competing for *the $800 client.*', body: CTA_BODY, cta: 'Watch & book your call' },
    ],
    cardHeadlines: ['Smartest, and the cheapest?', 'The $800 invoice argument', 'Stop competing on price', 'Planning: $15K–$55K', 'Your ads need a face', 'Get positioned for $15K+', 'Watch & book your call'],
    primaryText: `The smartest person in the room. The cheapest one too.

Your clients argue about an $800 invoice. They send a shoebox in April and want it back by Friday. Then they leave for someone fifty dollars cheaper.

That’s compliance: it pays once a year and competes on price.

Planning engagements run $15,000 to $55,000. Same expertise, a different offer, in front of different owners. Here’s how firms get positioned for them:
→ Ads that speak to owners who want planning, not filing
→ An AI avatar as the face of the ads, so nobody at your firm films
→ A website and video library that sell the planning before the call
→ Follow-up for everyone who doesn’t book

Built for established CPA firms. Watch the short breakdown, then book your call.`,
    headline: 'Stop competing for the $800 client',
    description: 'Watch the breakdown, then book a call.',
    button: 'Learn More',
  },
  {
    id: 'B2',
    folder: 'B2 - BETTER CLIENTS - Same revenue every season',
    angle: 'Priced like a commodity',
    url: utm('B2_same_revenue', '/better-clients'),
    display: 'nexli.net/better-clients',
    slides: [
      { kind: 'text', tone: 'warm', kicker: 'Tax season is coming', title: 'Another busy season. *Same revenue.*', body: 'More returns. More hours. And the number at the end looks like last year’s.', swipe: true },
      { kind: 'text', tone: 'warm', kicker: 'The trap', title: 'You can’t work *more hours* than this.', body: 'So more compliance work was never going to be the answer.' },
      { kind: 'text', tone: 'warm', kicker: 'Meanwhile', title: 'Other firms *charge for the advice* you give away free.', body: 'The planning conversation you have at every return? That’s the product.' },
      { kind: 'text', tone: 'blue', kicker: 'The shift', title: 'Stop selling returns. *Start selling planning.*', body: 'Planning engagements run $15,000 to $55,000. Compliance pays once a year and competes on price.' },
      { kind: 'showcase', kicker: 'How the right owners find you', title: 'Several ad angles at once. *The spend decides.*', device: 'phone', image: 'public/ads/not-normal.webp', ratio: 1080 / 1920 },
      { kind: 'text', tone: 'green', kicker: 'Before next tax season', title: 'The firm that runs without you *gets built when you stop waiting.*', body: 'We build and run the system: the ads, the website, the follow-up and the client portal. You deliver the planning.' },
      { kind: 'text', tone: 'green', kicker: 'Built for established CPA firms', title: 'Make this the last season *that looks like the last one.*', body: CTA_BODY, cta: 'Watch & book your call' },
    ],
    cardHeadlines: ['Same revenue, every season', 'You can’t work more hours', 'Charge for your advice', 'Start selling planning', 'Several angles at once', 'Stop waiting', 'Watch & book your call'],
    primaryText: `Another busy season. Same revenue.

More returns, more hours, and the number at the end looks like last year’s. You can’t work more hours than this, so more compliance work was never going to be the answer.

Meanwhile, other firms charge for the advice you give away free at every return.

Planning engagements run $15,000 to $55,000. The shift is selling planning, to owners who want it:
→ Ads in several angles at once, with an AI avatar as the face, so nobody at your firm films
→ A website and funnel that warm owners up before the first call
→ Follow-up for everyone who doesn’t book
→ A client portal where they sign, upload and pay

The firm that runs without you doesn’t get built after tax season. It gets built when you stop waiting.

Built for established CPA firms. Watch the short breakdown, then book your call.`,
    headline: 'Make this the last season that looks like the last one',
    description: 'Watch the breakdown, then book a call.',
    button: 'Learn More',
  },
];
