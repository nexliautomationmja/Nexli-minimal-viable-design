# Booked objections: 28 emails between booking and the call

For prospects who have **booked a call** (Marcel, 2026-12-01):
- **Three emails a day**, starting **24 hours after they book**, until the call day.
- It was four a day at first; three is the safer pace for deliverability.
- It replaces the Booked Nurture series (`../booked-nurture`).
- **The goal:** keep the call so top of mind that the prospect has no reason not to show up.

**They come from Daniela**, Nexli's AI presenter, in her voice (Marcel, 2026-12-01).
- Email 1 introduces her as AI, and every email is signed that way.
- Marcel is the one on the call. The copy never says or implies she's a person.

Each email takes **one objection** a firm owner has before buying:
- **The subject is the objection**, in their words ("Referrals work fine for me", "What does it cost?").
- **The email links to the one video in their pre-call library that answers it.** It shows a moving preview of that video with the play button drawn on, like Daniela's in the AI avatar email.

## The 28, in order

**The order is the priority.** The four themes rotate, most pressing first: will ads work for my firm, the money, what it takes from me, and trust.
- At three a day, sending all 28 takes ten days.
- Emails 17–26, 6b and 2b were added later, numbered so no other file changed number:
  - 6b is a second answer to email 6's question, sent right after it.
  - 2b (2026-12-02) is how the whole system works, the library's system carousel, sent right after the price as it sits right after the price in the library.
- The series stops on the call day, so most prospects see the first several, and those are the ones they're likeliest to need.

| # | Day (of sending) | File | Subject | Library post |
|---|---|---|---|---|
| 1 | 1 | `01-referrals.html` | Referrals work fine for me | referrals |
| 2 | 1 | `02-the-price.html` | What does it cost? | the-price (the price carousel) |
| 2b | 1 | `02b-the-system.html` | How does this actually work? | the-system (the system carousel) |
| 3 | 2 | `03-agencies-dont-want-this.html` | Do I have to be on camera? | agencies-dont-want-this |
| 4 | 2 | `04-burned.html` | I’ve been burned by an agency before | burned |
| 5 | 2 | `05-hire-from-an-ad.html` | Would a serious owner really hire a CPA from an ad? | hire-from-an-ad |
| 6 | 3 | `06-the-math.html` | Will ads make money for my firm? | the-math |
| 6b | 3 | `06b-see-the-math.html` | Is $10,000 a month worth it? | see-the-math (card) |
| 7 | 3 | `07-who-does-what.html` | Won’t this mean more work for my team? | who-does-what |
| 8 | 4 | `08-if-it-disappoints.html` | What if the ads don’t work? | if-it-disappoints |
| 9 | 4 | `09-right-clients.html` | How do we keep the wrong clients out? | right-clients |
| 10 | 4 | `10-diy.html` | Can’t I just do this myself? | diy |
| 11 | 5 | `11-ad-filers-not-planners.html` | What would the ads actually say? | ad-filers-not-planners (an example ad) |
| 12 | 5 | `12-will-you-deliver.html` | How do I know you’ll actually deliver? | will-you-deliver |
| 13 | 5 | `13-warm-as-referrals.html` | Referrals close better than ads | warm-as-referrals |
| 14 | 6 | `14-leads-not-engagements.html` | We get leads. Why don’t they sign? | leads-not-engagements |
| 15 | 6 | `15-capacity.html` | What if I can’t handle the volume? | capacity |
| 16 | 6 | `16-show-up.html` | How do you get them to actually show up? | show-up |
| 17 | 7 | `17-never-one-ad.html` | What happens when an ad stops working? | never-one-ad (carousel) |
| 18 | 7 | `18-included.html` | What exactly am I paying for? | included (carousel) |
| 19 | 7 | `19-first-21-days.html` | How long until it’s up and running? | first-21-days (carousel) |
| 20 | 8 | `20-what-you-own.html` | What do I keep if we part ways? | what-you-own (card) |
| 21 | 8 | `21-creative-targets.html` | How do the ads find the right people? | creative-targets |
| 22 | 8 | `22-tax-planning-first.html` | Why not just raise our fees? | tax-planning-first |
| 23 | 9 | `23-call-prep.html` | Is the call just a sales pitch? | call-prep (carousel) |
| 24 | 9 | `24-security.html` | Is my clients’ data safe? | security (card) |
| 25 | 9 | `25-own-avatar.html` | Won’t I look like every other firm? | own-avatar (carousel) |
| 26 | 10 | `26-its-a-risk.html` | It feels like a big risk | its-a-risk |

**Not every answer is a video.**
- Emails 2 (the price), 2b (the system), 6b and six of the later ones answer with a carousel or a card from the library.
- Their preview cycles through the slides (a card is one still), and the link scrolls the library to the post.

**Videos left out:**
- Daniela's "Why not wait until January?" (seasonal)
- "Why not just call out who we're targeting?"
- the short "I don't have time to make content" cut
- the other example ads

Any of them can be swapped in through `series.ts`.

## How the links work

Every link is `{{contact.resume_url}}&play=<post id>`. The booking writes `resume_url`, the contact's signed link to their library, before the booking webhook fires. Clicking a link:
1. **Signs them in.** The visit, the video and their call-prep % show in the portal's Library sheet, and can set off the library texts.
2. **Opens that video** in the library's Stories player. The price opens on the price carousel.

**If the link has expired,** it still opens the library and the video; the visit just isn't recorded against them.

**If `resume_url` is blank on a test send,** the booking's contact sync failed. Check the `[GHL]` lines in the Vercel logs. Don't swap in a plain library link: it can't tell who is watching.

**Merge tags:**
- `{{contact.first_name}}`
- `{{contact.resume_url}}`
- `{{location.full_address}}`
- `{{unsubscribe_link}}`

## Before turning it on

**Deploy first.** The previews load from `https://www.nexli.net/email/objections/`, and the `&play=` link needs the site change that came with them:
- `app/api/advisory-pricing/resume`
- the library's `?play=`

The workflow can be built and saved before the deploy. Publish it after.

## The GHL build

### 1. Create the "Booked Objections" workflow first

The booking flow can only add contacts to a workflow that already exists.

- **No trigger.** The booking flow adds contacts (step 2).
- **Settings:**
  - Allow re-entry **ON**, so a rebooking after a cancellation runs again.
  - **Sender name: "Daniela at Nexli".** The emails are in her voice and signed "Daniela, Nexli's AI presenter".
    - Keep "Nexli" in the name: an unfamiliar first name alone looks like spam and draws complaints.
    - The from address stays your usual sending address.
    - Set the reply-to to an inbox you read, since replies come to a real person.
- **Wait 1 day.** Advanced window: every day, 8:00 AM to 5:00 PM.
- **If/Else "Call still ahead?":** contact field `booking start` *is after* today. **No → End.**
- **Email 1**, with its subject from the table.
  - Paste the file into the Code / Custom HTML editor, not the rich-text or design editor.
  - Leave the preview-text field empty: each file has its own hidden preheader.
- **Emails 2 to 26, with 2b right after 2 and 6b right after 6:** for each one, add these three steps:
  - Wait 4 hours (same window);
  - the same If/Else;
  - the email.

**What the timing gives:**
- The waits and the 8 AM to 5 PM window give at most three a day: about 8 AM, 12 PM and 4 PM.
- A 4-hour wait that would land after 5 PM rolls to 8 AM the next day.
- The first day can have fewer, depending on when they booked.
- **The If/Else** ends the series on the call day, which belongs to the 24-hour and 30-minute reminders.

### 2. Add them from the booking flow

In the Booked Appointment Flow (the booking webhook's workflow), put **Add to Workflow → Booked Objections** right after its **Remove from all workflows** step.

**Why not a tag trigger:**
- The site adds the `advisory booked` tag a moment *before* it sends the booking webhook (`lib/advisory-booking`).
- A tag-triggered series would start, and then the booking flow's "remove from all workflows" would take the contact straight back out.

**A reschedule runs the booking flow again,** so the series restarts from email 1, timed for the new call.
- To prevent that, put the Add to Workflow step behind an If/Else that skips it when the webhook's `rescheduled` is true.
- Their remaining objection emails then stop, but the reminders still go.

### 3. Cancellations

In the workflow that runs on the `booking cancelled` tag:
- add **Remove from workflow → Booked Objections**;
- add a workflow goal on that tag.

### 4. Retire Booked Nurture

Turn off the Booked Nurture workflow if it is live.

### 5. Keep the booking reminders

The reminders in `../booking-flow-plain` run alongside this series:
- the confirmation;
- the 48-hour, 24-hour and 30-minute emails.

## The risk

**One unsubscribe stops all email to that person,** the reminders included, and no-shows follow. Their texts are not affected.

Watch the unsubscribe and spam rates in the first week.

## Changing an email

The HTML is generated, so don't edit it in this folder.
- **The copy** (subjects, preheaders, body, buttons) is in `scripts/booked-objections/series.ts`. Rebuild with `npx tsx scripts/booked-objections/emails.ts`.
- **A preview** (the GIF): `npx tsx scripts/booked-objections/previews.ts [post ids]`. The price needs the dev server (localhost:3000).
- **When a library video is replaced,** rebuild its preview.

**The copy follows the library's rules** (`lib/education-library.ts`, header). Every claim is one the video's own post or `lib/agency-offer` already makes:
- the price figures are read from `lib/agency-offer`;
- no guarantees and no lead counts;
- never "10% of revenue";
- $15,000 is the floor of $15,000 to $55,000;
- creative is refreshed "typically every 7 to 14 days";
- avatars are AI-generated and cast by Nexli;
- Daniela is named as our AI presenter in every email.
