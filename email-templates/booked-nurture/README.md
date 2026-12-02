# Booked nurture — six objection-beating emails

> **2026-12-01: replaced by `../booked-objections`.** That series is 16 emails, four a day for the four days before the call, each linking to the library video that answers one objection. Turn off the Booked Nurture workflow when the new one goes live.

For prospects who have **booked the Digital Rainmaker Audit**, from booking until the call. Each email takes one objection a CPA firm owner has before buying and answers it with something they can see:
- the calculator;
- the avatars;
- the demo site and portal;
- the math;
- the price;
- Candor.

The goal (Marcel, 2026-11-29) is to shorten the time to a decision. Nobody should have to look anything up elsewhere, so they arrive at the call already sold.

The design is the AI avatar email's: a dark table layout, cyan accents, one CTA card, signed by Marcel. Everything is HTML, so paste each file into a **Code / Custom HTML** block in GHL, not the rich-text body.

## The six, in order

| # | File | The objection | First-send subject | Repeat-day subject |
|---|---|---|---|---|
| 1 | `01-roas-calculator.html` | "Will ads make money for my firm? I don't know my numbers." | Do you know your numbers? | What does one booked call cost you? |
| 2 | `02-ai-avatars.html` | "I don't have time to make content or be on camera." | AI, or you on camera? | You shouldn't have to film your own ads |
| 3 | `03-what-you-get.html` | "What exactly am I paying for? I already have a website." | Here's what we'd build for your firm | The website, the portal and the ads, in one look |
| 4 | `04-the-math.html` | "Is $10,000 a month worth it?" | Is $10,000 a month worth it? | What $5,000 a month in ads can turn into |
| 5 | `05-the-price.html` | "What's the catch? 10% of my revenue? Locked in?" | What it costs, with nothing hidden | It's not 10% of every sale |
| 6 | `06-burned-before.html` | "I've been burned by an agency. Why trust you?" | Ask what you'd rather not ask me | 5 questions to ask any agency, us included |

- **Preview text:** each file sets its own hidden preheader, so leave GHL's preview field empty.
- **Email 2** is also the AI avatar broadcast from 2026-11-23. Its footer line works for either audience.

## Merge tags (`{{contact.*}}` only)

The workflow is tag-triggered, so there is no webhook payload: no `{{inboundWebhookRequest.*}}` anywhere.

| Tag | Used for | Set by |
|---|---|---|
| `{{contact.first_name}}` | The greeting; the `?name=` on booking-page links | The booking |
| `{{contact.candor_url}}` | Emails 5 and 6: their own Candor link (`…/candor?c=<id>`) | The site, at booking (`lib/ghl-sync.ts`) |
| `{{location.full_address}}`, `{{unsubscribe_link}}` | The footer (CAN-SPAM) | GHL |

**Links:**
- **Booking page:** plain `https://www.nexli.net/booking-confirmed-b?name=…#website|#portal|#price`. It's ungated, and the anchors were added on 2026-11-29.
- **Every link:** carries `utm_source=nexli-email&utm_medium=email&utm_campaign=booked-<topic>`. Email 2 keeps its broadcast's `utm_campaign=ai-avatars`.

## Images

They are JPGs (plus Daniela's GIF in email 2) under `public/email/`: `roas/`, `ai-avatars/`, `system/`, `math/`, `price/`, `candor/`.
- **Why JPG:** Outlook on Windows doesn't show WebP.
- **Where they load from:** `https://www.nexli.net/email/…`, so they appear only once they're deployed. Push before pasting into GHL.
- **How they were made:** screenshots of the live pages. If a page changes a lot, retake them.

## The GHL build ("Booked Nurture" workflow)

Marcel chose 6 a day until the call (2026-11-29). Keep the risk in mind: if someone unsubscribes because of the volume, GHL stops **all** email to them, including the confirmation and reminders, and no-shows follow. Watch the unsubscribe and spam rates in the first week.

1. **Trigger:** Contact Tag → Tag added → `advisory booked`.
   - Settings: **Allow re-entry ON**, so a rebooking after a cancellation runs again.
   - This is its own workflow, separate from the reminders workflow, so it can't double those.
2. **Wait 1 hour.**
   - Advanced window: every day, 8:00 AM–8:00 PM.
   - A late-night booking then picks up at 8 AM.
3. **If/Else "Call still ahead?":** contact field `booking start` *is after* today.
   - **No → End.**
   - The field is a date, so this stops the sequence on the day of the call. That day belongs to the 24-hour and 30-minute reminders.
4. **Email 1:** first-send subject.
5. **Repeat** for emails 2 to 6: Wait 2 hours (same window) → the same If/Else → Email.
6. **Then the repeat block:** the six again, as **separate** email actions with the repeat-day subjects, each behind the same Wait and If/Else.
7. **End of the repeat block:** a **Go To** back to its start. The If/Else ends it when the call day arrives.
   - If GHL's date condition can't compare against today, cap it instead: no Go To, so it runs the first block and the repeat block, then ends.
8. **Cancellations:**
   - In the workflow that runs on the `booking cancelled` tag, add **Remove from workflow → Booked Nurture**.
   - Also add a workflow goal on that tag.

**Retire `booking-flow-plain/5-candor.txt`.** Email 6 replaces it. Keep the confirmation and the 48-hour, 24-hour and 30-minute emails.

## The rules the copy follows (change with the source, never alone)

**Calculator figures (email 1)** are its output at its CPA defaults (`lib/roas-calc.ts`):
- inputs: $165 a day, a $15,000 fee, the VSL benchmark;
- average case: 24.75 calls → 12.4 showed → 4 clients → $60,000 → 12.1x;
- break-even: 1 client.

**Math figures (email 4)** are `chain()` in `lib/see-the-math.ts`:
- inputs: $5,000 in ads, a $20,000 plan, 70% held, 15/20/25% closing, rounded down;
- results: 2, 3 and 5 clients, which is 2.7×, 4× and 6.7× the $15,000 bill.

**Price (email 5)** uses `lib/agency-offer.ts`:
- `PERFORMANCE_SIMPLE_RULE` word for word;
- example months: net $80,000 → $10,000, and net $150,000 → $15,000;
- `PERFORMANCE_DEFINITION`;
- never "10% of revenue";
- no prepay before the call.

**Always:**
- $15,000 is the floor of $15,000–$55,000, not an average;
- no lead-count promises; calculator outputs are labelled as benchmark inputs, not forecasts;
- no guarantees;
- "about 21 days";
- creative "typically every 7 to 14 days";
- three firms at a time;
- the firm keeps everything but the ad creative;
- Marcel runs the account.

**Avatars and Candor:**
- Avatars are AI-generated, and Nexli casts them; never "choose".
- Daniela is named as an AI assistant. Never imply a person answers in Candor, and promise no privacy.
