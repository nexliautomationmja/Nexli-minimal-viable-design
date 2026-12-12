'use client';

// ---------------------------------------------------------------------------
// THE VSL. Better Clients was one of four angles on the advisory VSL; since
// 2026-12-07 it is the only one (Marcel). /agency, /systems and /acquisition
// were retired that day and redirect here (next.config.ts), and the video
// became a 21-minute training.
//
// Most of what this page does differently is an opt-in prop on VslFunnel
// (urgencyBanner, lockSeek, greenCta, audienceLead), from when it had three
// siblings that had to stay as they were.
// ---------------------------------------------------------------------------

import VslFunnel, { MONEY_GREEN, MONEY_RED } from '@/components/VslFunnel';
import VslValueStack from '@/components/funnel/VslValueStack';
import { AGENCY_ENGAGEMENT_LOW, usd } from '@/lib/agency-offer';
import {
  BETTER_CLIENTS_VSL_PLAYBACK_ID,
  BETTER_CLIENTS_VSL_POSTER,
  BETTER_CLIENTS_VSL_POSTER_TIME,
  BETTER_CLIENTS_VSL_SECONDS,
  BETTER_CLIENTS_VSL_TITLE,
} from '@/lib/advisory-config';

/**
 * Module scope, so the calendar sees the same object on every render. The
 * quick picker, then Cal's questions a screen at a time (Marcel,
 * 2026-12-12), then Cal's own form filled in, on Confirm.
 */
const BOOKING_OPTIONS = { quickPicker: true, stepQuestions: true };

export default function BetterClientsVslClient({ angle, seasonBar }: { angle: string; seasonBar: boolean }) {
  return (
    <VslFunnel
      // Not a FAQ key. showFaq is false, so variant reaches exactly one
      // thing: the ViewContent content_name in VslFunnel's mount effect,
      // which split the four VSLs in Events Manager. Kept as it was, so this
      // page's history there continues.
      variant="BetterClients-Angle"
      muxPlaybackId={BETTER_CLIENTS_VSL_PLAYBACK_ID}
      videoTitle={BETTER_CLIENTS_VSL_TITLE}
      posterTime={BETTER_CLIENTS_VSL_POSTER_TIME}
      // Marcel's designed thumbnail before play (2026-12-08), made to get the
      // play; the frame above is only the fallback.
      poster={BETTER_CLIENTS_VSL_POSTER}
      showHiddenDrain={false}
      showExitIntent={false}
      showEyebrow={false}
      showFaq={false}
      // No year-end countdown (Marcel, 2026-12-07): the video teaches and
      // the call is a Bottleneck Analysis. What we do is shown as the five
      // bottlenecks further down (VslFunnel's TransformationSection).
      angle={angle}
      // NO META CHIP (Marcel, 2026-12-11, after a funnel review: "get rid of
      // the meta chip"). It was a third line over the headline, with the
      // season bar and the kicker, and it said what the note under the Book
      // button already says. It was on 12-08 to 12-11 ("so they know we
      // offer these services") and off on 12-07; the prop still exists.
      //
      // Who we are, in the small print under the Book button, where people
      // look to see what the call is. Disclosed, not sold: the service is
      // named once, and the call is still the analysis. Someone who books
      // knowing we run ads isn't surprised on the call, which keeps both
      // the show-up rate and the trust. With the chip gone, this is the one
      // place the page says what Nexli does.
      ctaNote={
        <>
          <strong className="font-semibold" style={{ color: 'rgba(255,255,255,0.82)' }}>
            We&rsquo;re Nexli, the agency that builds and runs Meta ads for CPA firms.
          </strong>{' '}
          The call is an analysis first. If we&rsquo;re a fit, we&rsquo;ll show you how we&rsquo;d run yours. No
          high-pressure pitch.
        </>
      }
      // THE TRAINING (Marcel, 2026-12-07; 21 minutes, never said on the page). Better Clients is the
      // main VSL now, and its video becomes a training: the last one a firm
      // needs before it offers advisory, so it can attract business owners
      // who pay $15,000+ for a tax plan.
      //
      // The headline's only job is to get the play; the video gets the
      // booking. So it opens a question only the training answers, and
      // keeps the two numbers from the copy that outperformed everything
      // Marcel has advertised ("Stop Competing for the $800 Client. Get
      // Positioned for the $15,000+ One"): same contrast, same colours,
      // asked as "why" so it reads as teaching rather than a pitch.
      //
      // "CPA firm owners: the last training you'll ever need" opens the
      // page since 2026-12-08, at Marcel's request (the kicker below).
      //
      // Red is the number they are stuck with, green the one on offer.
      // AGENCY_ENGAGEMENT_LOW, never a literal: it is the bottom of the
      // $15,000-$55,000 range, hence the plus.
      // THE TOP BAR GIVES THE REASON TO WATCH NOW (2026-12-08; Marcel asked
      // for the funnel call). It was red and led with "Book your Bottleneck
      // Analysis now" plus a "23 days to get built" countdown. At the top of
      // a page whose job is the play, that asked for the booking before the
      // training had earned it, put a build promise on an analysis call
      // ("Analysis first, no high-pressure pitch" sits under the button),
      // and spent the red the headline uses for $800.
      //
      // So it says the one thing nothing else on the first screen does: why
      // now. For a CPA that is tax season, the only urgency on the page they
      // can check themselves. In blue, the kicker's colour. No link: the
      // video is right under it, and the Book button under that.
      //
      // Phones get the short version so the bar stays one line and the video
      // stays high. Only from 1 November to 14 January (seasonBar, from the
      // page): after that it isn't true, so it is off until there is a new one.
      urgencyBanner={
        seasonBar ? (
          <>
            <strong className="font-black text-white">Watch this before tax season</strong>
            <span className="sm:hidden">, or wait until May.</span>
            <span className="hidden sm:inline">. Wait, and you can&rsquo;t put it to work until&nbsp;May.</span>
          </>
        ) : undefined
      }
      bannerTone="blue"
      bannerCountdown={false}
      // NO SKIPPING (Marcel, same day): "If they miss something they miss
      // something. They can't rewind or fast forward." The 13 sections still
      // show, read-only (VslSections): "I still want the VSL to show the
      // sections... just not having the ability to skip."
      lockSeek
      videoSeconds={BETTER_CLIENTS_VSL_SECONDS}
      // The Book button in solid green with the Meta chip's turning rim
      // (Marcel, same day).
      greenCta
      // THE VALUE STACK (Marcel, 2026-12-11): what the analysis would cost
      // to hire out, struck through, then free (components/funnel/
      // VslValueStack). Removing this line takes it off the page.
      valueStack={<VslValueStack />}
      // THE QUICK PICKER (Marcel, 2026-12-12: "I need that too", after it
      // went on /roas/watch): only the days with open times, that day's
      // times under them on one phone screen, then Cal's form straight on
      // the chosen time (components/funnel/QuickSlotPicker). Everything else
      // about the booking (Lead and Schedule, the angle, the library after)
      // is as before.
      bookingOptions={BOOKING_OPTIONS}
      // "For", not "Free training for": the kicker says training now. Under
      // the Book button (Marcel, 2026-12-08), so the kicker opens the page.
      audienceLead="For CPA firm owners doing"
      audienceUnderCta
      // THE LAST TRAINING (Marcel, 2026-12-08): "The last training that you
      // ever have to watch", then a headline that is "not too large... but
      // really more concise". The kicker sits over it in a smaller face;
      // the headline is the old winner's contrast in seven words, a size
      // down (compactHeadline). Shorter than the three-line question it
      // replaced, so the video gets the height back.
      //
      // CALLED OUT TO CPA FIRM OWNERS (same day; Marcel: "directed towards
      // CPA firm owners"). The audience first, so the right owner knows in
      // the first three words that this is for them; then "the last
      // training you'll ever need", the thumbnail's own words ("THE LAST
      // TRAINING YOU NEED") right under it, rather than "have to watch",
      // which makes it a chore. On a phone it breaks after the colon, so
      // the callout stands as its own line; one line from sm up.
      kicker={
        <>
          CPA firm owners:<br className="sm:hidden" /> the last training you&rsquo;ll ever need
        </>
      }
      compactHeadline
      headline={
        <>
          The <span style={{ color: MONEY_RED }}>$800</span> Return vs. the{' '}
          {/* One unit, so "Plan" never ends up alone on a phone's last line. */}
          <span style={{ color: MONEY_GREEN }}>{usd(AGENCY_ENGAGEMENT_LOW)}+</span>&nbsp;Tax&nbsp;Plan
        </>
      }
      // "The difference isn't your advice" answers the reader's first guess
      // (they are as good as the firm charging $15,000) and keeps the
      // question open. The three beats are checked against the captions
      // (2026-12-07). Two lines on a laptop, or the button drops under the
      // first screen at 1536x730.
      //
      // No length (Marcel, 2026-12-11: "Do not show the length of the
      // video"): it was "this free 21-minute training". The sections list,
      // the player's clock and the link preview leave it out too.
      subheadline={
        <>
          The difference isn&rsquo;t your advice. In this free training: who pays for planning, how they choose a
          firm, and how to be that firm.
        </>
      }
    />
  );
}
