// ---------------------------------------------------------------------------
// The video previews that lead each booked objection email: a looping GIF
// of the answer's first seconds with the play button, who is speaking and
// the length drawn on every frame (email clients cannot lay a button over
// an image). The same recipe as Daniela's preview in the booked-nurture
// AI avatar email: 2.5 seconds at 8 frames a second from the video's own
// poster time, 160 colours, so the first frame is the poster the library
// shows. Outlook on Windows shows only a GIF's first frame, so that frame
// has to work alone.
//
// A carousel or a card (the price, what's included, what you own…) is not a
// video. Its preview is its slides, screenshotted from the library on the
// dev server one after another, with its `pill` (series.ts) and the slide
// count drawn on; a card is one still frame.
//
//   npx tsx scripts/booked-objections/previews.ts [post ids…]
//
// Writes public/email/objections/<post id>.gif. They load in the emails from
// nexli.net, so deploy before pasting the emails into GHL. Carousels and
// cards need the dev server running (localhost:3000).
// ---------------------------------------------------------------------------
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import puppeteer, { type Browser } from 'puppeteer';
import { POSTS, type LibraryPost } from '@/lib/education-library';
import { SERIES } from './series';

const OUT = path.join(process.cwd(), 'public/email/objections');
const W = 420;
const H = 680;
const FPS = 8;
const FRAMES = 20;
/** Over this, the loop is cut short (20 frames, then 16, then 12) to keep the email light. */
const MAX_BYTES = 1_700_000;
const DEV = process.env.DEV_URL ?? 'http://localhost:3000';

type Video = { playbackId: string; posterTime?: number; start?: number; end?: number; seconds?: number };

const videoOf = (p: LibraryPost): Video | null => {
  const slides = p.media.kind === 'carousel' ? p.media.slides : [p.media];
  // The slide the email's ?play= link opens on (education-library
  // playSlide), else the first video: email 11 is Jasmine's ad, the last
  // of its carousel.
  const at = p.playSlide !== undefined ? slides[p.playSlide] : undefined;
  return ((at?.kind === 'video' ? at : slides.find((s) => s.kind === 'video')) as Video | undefined) ?? null;
};

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;

/** A Mux poster frame, retried: image.mux.com now and then answers with an error page. */
async function frame(id: string, t: number): Promise<Buffer> {
  for (let i = 0; i < 5; i++) {
    const r = await fetch(`https://image.mux.com/${id}/thumbnail.jpg?time=${t.toFixed(3)}&width=${W}`);
    const b = Buffer.from(await r.arrayBuffer());
    if (r.ok && b[0] === 0xff && b[1] === 0xd8) return b;
    await new Promise((res) => setTimeout(res, 1500 * (i + 1)));
  }
  throw new Error(`no frame ${id} @${t}`);
}

/** The overlay: transparent but for the shade, the play button, the two pills and the rounded corners. */
function overlayHtml(left: string, right: string, play: boolean, h: number) {
  return `<!doctype html><html><head><style>
html,body{margin:0;background:transparent}
.wrap{position:relative;width:${W}px;height:${h}px;overflow:hidden}
.frame{position:absolute;inset:0;border-radius:22px;box-shadow:0 0 0 60px #0a0f1c, inset 0 0 0 1.5px rgba(255,255,255,.14)}
.shade{position:absolute;inset:auto 0 0 0;height:220px;background:linear-gradient(to top,rgba(2,6,23,.78),rgba(2,6,23,0))}
.play{position:absolute;left:50%;top:${Math.round(h * 0.8)}px;width:92px;height:92px;margin:-46px 0 0 -46px;border-radius:50%;background:rgba(255,255,255,.94);box-shadow:0 8px 30px rgba(0,0,0,.45),0 0 0 8px rgba(255,255,255,.22)}
.play:after{content:"";position:absolute;left:50%;top:50%;margin:-19px 0 0 -10px;border-style:solid;border-width:19px 0 19px 33px;border-color:transparent transparent transparent #2563eb}
.pill{position:absolute;bottom:20px;font:800 16px -apple-system,'Segoe UI',Roboto,Arial,sans-serif;letter-spacing:.04em;color:#fff;background:rgba(2,6,23,.72);border:1.5px solid rgba(255,255,255,.18);border-radius:999px;padding:7px 14px}
.l{left:18px;color:#67e8f9}.r{right:18px}
</style></head><body><div class="wrap">${play ? '<div class="shade"></div><div class="play"></div>' : ''}<div class="pill l">${left}</div>${right ? `<div class="pill r">${right}</div>` : ''}<div class="frame"></div></div></body></html>`;
}

async function overlay(b: Browser, left: string, right: string, play: boolean, h = H): Promise<Buffer> {
  const p = await b.newPage();
  await p.setViewport({ width: W, height: h });
  await p.setContent(overlayHtml(left, right, play, h), { waitUntil: 'load' });
  const png = Buffer.from(await p.screenshot({ omitBackground: true, type: 'png', clip: { x: 0, y: 0, width: W, height: h } }));
  await p.close();
  return png;
}

async function writeGif(frames: Buffer[], delay: number | number[], out: string) {
  await sharp(frames, { join: { animated: true } })
    .gif({
      delay: Array.isArray(delay) ? delay : frames.map(() => delay),
      loop: 0,
      colours: 160,
      effort: 10,
      dither: 0.8,
      interFrameMaxError: 10,
      interPaletteMaxError: 8,
    })
    .toFile(out);
  console.log(path.basename(out), frames.length, 'frames', Math.round(fs.statSync(out).size / 1024), 'KB');
}

async function videoPreview(b: Browser, post: LibraryPost) {
  const v = videoOf(post)!;
  const t0 = v.posterTime ?? v.start ?? 0;
  const length = v.seconds ?? (v.end ?? 0) - (v.start ?? 0);
  const label = post.author.kind === 'daniela' ? 'DANIELA &middot; AI' : 'EXAMPLE AD';
  const over = await overlay(b, label, clock(length), true);
  const raw = await Promise.all(Array.from({ length: FRAMES }, (_, k) => frame(v.playbackId, t0 + k / FPS)));
  const frames: Buffer[] = [];
  for (const jpg of raw) {
    const img = sharp(jpg);
    const { height = H } = await img.metadata();
    // A 9:16 reel is 420 x 747 here. Keep the top 680: the hook title is
    // burned in at the very top, the word-by-word captions just above the
    // play button, and the bottom of the frame is the presenter's lap.
    frames.push(await img.extract({ left: 0, top: 0, width: W, height: Math.min(H, height) }).resize(W, H, { fit: 'cover', position: 'top' }).composite([{ input: over }]).png().toBuffer());
  }
  const out = path.join(OUT, `${post.id}.gif`);
  for (const n of [20, 16, 12]) {
    await writeGif(frames.slice(0, n), Math.round(1000 / FPS), out);
    if (fs.statSync(out).size <= MAX_BYTES) break;
  }
}

/** A carousel's slides, or a card, from the library as a phone shows it. */
async function slidesPreview(b: Browser, post: LibraryPost, pill: string) {
  const count = post.media.kind === 'carousel' ? post.media.slides.length : 1;
  const p = await b.newPage();
  // Keep the run out of the site's analytics, Meta and the library tracking.
  await p.setRequestInterception(true);
  // Nothing from a screenshot run reaches an API, the pixel or analytics.
  p.on('request', (r) => (r.method() !== 'GET' || /facebook|fbcdn|portal\.nexli\.net|vercel-insights|\/api\//.test(r.url()) ? r.abort() : r.continue()));
  await p.setViewport({ width: W, height: 900, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await p.goto(`${DEV}/educational-library#p-${post.id}`, { waitUntil: 'networkidle2', timeout: 120_000 });
  await new Promise((r) => setTimeout(r, 1500));
  // PostCard's media box (ref={box}): the slides, their counter and link bar.
  const media = await p.$(`#p-${post.id} div.relative.mx-auto.overflow-hidden.bg-black`);
  if (!media) throw new Error(`${post.id}: media not found`);
  const rect = await media.evaluate((el) => {
    // Anything pinned to the screen would sit over the slides: the page's
    // sticky header, and the dev server's Next.js badge (in a shadow root).
    for (const x of Array.from(document.querySelectorAll<HTMLElement>('body *'))) {
      const pos = getComputedStyle(x).position;
      if ((pos === 'fixed' || pos === 'sticky') && !el.contains(x)) x.style.opacity = '0';
    }
    document.querySelectorAll<HTMLElement>('nextjs-portal').forEach((x) => (x.style.display = 'none'));
    el.scrollIntoView({ block: 'center' });
    const r = el.getBoundingClientRect();
    return { w: Math.round(r.width), h: Math.round(r.height) };
  });
  const h = Math.round((rect.h * W) / rect.w);
  const over = await overlay(b, pill, count > 1 ? `${count} SLIDES` : '', false, h);
  const frames: Buffer[] = [];
  for (let i = 0; i < count; i++) {
    if (count > 1) {
      await media.evaluate((el, n) => {
        const track = el.querySelector('.snap-x') as HTMLElement;
        track.scrollTo({ left: n * track.clientWidth, behavior: 'instant' as ScrollBehavior });
      }, i);
    }
    await new Promise((r) => setTimeout(r, 1200));
    const shot = Buffer.from(await media.screenshot({ type: 'png' }));
    frames.push(await sharp(shot).resize(W, h, { fit: 'cover' }).composite([{ input: over }]).png().toBuffer());
  }
  await p.close();
  const out = path.join(OUT, `${post.id}.gif`);
  if (frames.length === 1) {
    await sharp(frames[0]).gif({ colours: 160, effort: 10, dither: 0.8 }).toFile(out);
    console.log(path.basename(out), '1 frame', Math.round(fs.statSync(out).size / 1024), 'KB');
    return;
  }
  // Two seconds a slide, the first a little longer.
  await writeGif(frames, frames.map((_, i) => (i === 0 ? 2600 : 2000)), out);
}

/**
 * 6b's preview. Its answer, See the Math, is one still card, and a still
 * doesn't read as a preview (Marcel, 2026-12-01: "it's not showing the gif
 * in 6b"). So it shows the math page's own three-scenario table instead
 * (/math#scenarios): the whole table, then each scenario lit in turn. The
 * first frame is the whole table, which is what Outlook shows.
 */
async function mathPreview(b: Browser, out: string) {
  const p = await b.newPage();
  await p.setRequestInterception(true);
  // Nothing from a screenshot run reaches an API, the pixel or analytics.
  p.on('request', (r) => (r.method() !== 'GET' || /facebook|fbcdn|portal\.nexli\.net|vercel-insights|\/api\//.test(r.url()) ? r.abort() : r.continue()));
  await p.setViewport({ width: W, height: 900, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await p.goto(`${DEV}/math#scenarios`, { waitUntil: 'networkidle2', timeout: 120_000 });
  await new Promise((r) => setTimeout(r, 2000));
  const section = await p.$('#scenarios');
  if (!section) throw new Error('/math has no #scenarios');
  // Where the table and its three scenario columns sit, in the section's own coordinates.
  const geo = await section.evaluate((el) => {
    for (const x of Array.from(document.querySelectorAll<HTMLElement>('body *'))) {
      const pos = getComputedStyle(x).position;
      if (pos === 'fixed' || pos === 'sticky') x.style.opacity = '0';
    }
    document.querySelectorAll<HTMLElement>('nextjs-portal').forEach((x) => (x.style.display = 'none'));
    el.scrollIntoView();
    // No named helper functions in here: tsx wraps them in a __name() the browser doesn't have.
    const top = el.getBoundingClientRect().top;
    const leaves = Array.from(el.querySelectorAll<HTMLElement>('*')).filter((x) => x.childElementCount === 0);
    const heads: HTMLElement[] = [];
    for (const label of ['Conservative', 'Moderate', 'Best case']) {
      const found = leaves.find((x) => x.textContent?.trim() === label);
      if (!found) throw new Error(`scenario header ${label} not found`);
      heads.push(found);
    }
    let box: HTMLElement | null = heads[0];
    while (box && getComputedStyle(box).borderTopLeftRadius === '0px') box = box.parentElement;
    if (!box) throw new Error('table box not found');
    const tb = box.getBoundingClientRect();
    const kicker = el.querySelector('p, span, div')!.getBoundingClientRect();
    const centers: number[] = [];
    for (const h of heads) {
      const r = h.getBoundingClientRect();
      centers.push(r.left + r.width / 2);
    }
    return { centers, left: tb.left, right: tb.right, tableTop: tb.top - top, tableBottom: tb.bottom - top, kickerTop: kicker.top - top };
  });
  const shot = Buffer.from(await section.screenshot({ type: 'png' }));
  const top = Math.max(0, Math.round(geo.kickerTop) - 24);
  const cropH = Math.round(geo.tableBottom) + 16 - top;
  // A band under the table for the pills, so they never sit on the numbers.
  const band = 64;
  const h = cropH + band;
  const [r, g, bl] = (await sharp(shot).extract({ left: 2, top: 2, width: 1, height: 1 }).raw().toBuffer()) as unknown as number[];
  const base = await sharp({ create: { width: W, height: h, channels: 3, background: { r, g, b: bl } } })
    .composite([{ input: await sharp(shot).extract({ left: 0, top, width: W, height: cropH }).png().toBuffer(), left: 0, top: 0 }])
    .png()
    .toBuffer();
  const over = await overlay(b, 'THE MATH', '3 SCENARIOS', false, h);
  const [c1, c2, c3] = geo.centers;
  const edges = [c1 - (c2 - c1) / 2, (c1 + c2) / 2, (c2 + c3) / 2, Math.min(geo.right - 2, c3 + (c3 - c2) / 2)];
  const y0 = geo.tableTop - top + 2;
  const y1 = geo.tableBottom - top - 2;
  const lit = (i: number) => {
    const dim = [0, 1, 2]
      .filter((k) => k !== i)
      .map((k) => `<rect x="${edges[k]}" y="${y0}" width="${edges[k + 1] - edges[k]}" height="${y1 - y0}" fill="rgba(2,6,23,0.62)"/>`)
      .join('');
    const ring = `<rect x="${edges[i] + 2}" y="${y0 + 2}" width="${edges[i + 1] - edges[i] - 4}" height="${y1 - y0 - 4}" rx="10" fill="none" stroke="#22d3ee" stroke-width="3"/>`;
    return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${h}">${dim}${ring}</svg>`);
  };
  const frames = [await sharp(base).composite([{ input: over }]).png().toBuffer()];
  for (const i of [0, 1, 2]) frames.push(await sharp(base).composite([{ input: lit(i) }, { input: over }]).png().toBuffer());
  await p.close();
  await writeGif(frames, [2600, 1800, 1800, 1800], out);
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const only = process.argv.slice(2);
  const ids = SERIES.map((e) => e.post).filter((id) => !only.length || only.includes(id));
  const b = await puppeteer.launch();
  try {
    for (const id of ids) {
      const post = POSTS.find((x) => x.id === id);
      if (!post) throw new Error(`no post ${id}`);
      const e = SERIES.find((x) => x.post === id)!;
      if (id === 'see-the-math') await mathPreview(b, path.join(OUT, `${e.preview ?? id}.gif`));
      else if (videoOf(post)) await videoPreview(b, post);
      else if (e.pill) await slidesPreview(b, post, e.pill);
      else throw new Error(`${id} has no video: give it a pill and a watch line in series.ts`);
    }
  } finally {
    await b.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
