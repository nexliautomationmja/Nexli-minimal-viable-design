// ---------------------------------------------------------------------------
// Renders the carousels in carousels.mjs to PNGs, in the educational
// library's card style (components/library/Cards.tsx: TextCardView and
// ShowcaseView, rebuilt here as plain HTML so it runs without the app).
//
//   node scripts/ad-carousels/render.mjs ["<output folder>"]
//
// Default output: ~/Desktop/CAROUSEL ADS - CPA INSECURITY. Per carousel, a
// folder with 01.png … 07.png (1080x1350) and 00-overview.png; at the top,
// AD COPY.txt and Preview.html (every carousel, swipeable, in a browser).
// ---------------------------------------------------------------------------
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer';
import { CAROUSELS } from './carousels.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const OUT = process.argv[2] || path.join(os.homedir(), 'Desktop', 'CAROUSEL ADS - CPA INSECURITY');
const W = 1080;
const H = 1350;
const U = W / 100; // one cqw, as the library's cards are sized

const GLOWS = {
  blue: 'radial-gradient(120% 75% at 0% 0%, rgba(37,99,235,0.42), transparent 62%), radial-gradient(90% 70% at 100% 100%, rgba(6,182,212,0.28), transparent 60%)',
  green: 'radial-gradient(120% 75% at 0% 0%, rgba(16,185,129,0.34), transparent 62%), radial-gradient(90% 70% at 100% 100%, rgba(34,211,238,0.24), transparent 60%)',
  warm: 'radial-gradient(120% 75% at 0% 0%, rgba(249,115,22,0.30), transparent 62%), radial-gradient(90% 70% at 100% 100%, rgba(225,29,72,0.20), transparent 60%)',
};
const KICKER = { blue: '#22d3ee', green: '#34d399', warm: '#fb923c' };

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const plain = (s) => s.replace(/\*/g, '');
/** *word* → the library's blue-to-cyan gradient text. */
const stars = (s) => esc(s).split('*').map((part, i) => (i % 2 ? `<span class="grad">${part}</span>` : part)).join('');
const u = (n) => `${(n * U).toFixed(1)}px`;

const MARK = `<svg viewBox="0 0 48 48" fill="none"><defs><linearGradient id="nx" x1="0%" y1="100%" x2="100%" y2="0%"><stop offset="0%" stop-color="#2563EB"/><stop offset="100%" stop-color="#06B6D4"/></linearGradient></defs><path d="M4 36L20 24L4 12L4 20L12 24L4 28L4 36Z" fill="#2563EB"/><path d="M12 36L28 24L12 12L12 18L18 24L12 30L12 36Z" fill="url(#nx)"/><path d="M20 36L44 24L20 12L20 18L32 24L20 30L20 36Z" fill="#06B6D4"/></svg>`;

const CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:${W}px;height:${H}px;overflow:hidden;background:#050a18}
body{font-family:'Outfit',system-ui,sans-serif;color:#fff;-webkit-font-smoothing:antialiased}
.frame{position:absolute;inset:0;overflow:hidden}
.grid{position:absolute;inset:0;opacity:.07;background-image:linear-gradient(rgba(255,255,255,.6) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.6) 1px,transparent 1px);background-size:${u(8)} ${u(8)};-webkit-mask-image:radial-gradient(ellipse at 50% 40%,#000 30%,transparent 75%);mask-image:radial-gradient(ellipse at 50% 40%,#000 30%,transparent 75%)}
.pad{position:absolute;inset:0;display:flex;flex-direction:column;padding:${u(7.5)}}
.top{display:flex;align-items:center;justify-content:space-between}
.brand{display:flex;align-items:center;gap:${u(1.6)}}
.brand svg{width:${u(5)};height:${u(5)}}
.brand span{font-weight:900;letter-spacing:-.01em;color:rgba(255,255,255,.85);font-size:${u(3.4)}}
.count{font-weight:700;font-size:${u(2.6)};color:rgba(255,255,255,.6);background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12);border-radius:999px;padding:${u(0.9)} ${u(2.2)}}
.mid{flex:1;display:flex;flex-direction:column;justify-content:center}
.kicker{display:block;font-weight:900;text-transform:uppercase;letter-spacing:.16em;font-size:${u(3.3)}}
.title{display:block;margin-top:${u(2.6)};font-weight:900;line-height:1.06;letter-spacing:-.025em}
.grad{background:linear-gradient(90deg,#60a5fa,#38bdf8,#22d3ee);-webkit-background-clip:text;background-clip:text;color:transparent}
.body{display:block;margin-top:${u(4)};color:rgba(255,255,255,.72);font-size:${u(4.1)};line-height:1.45}
.list{display:flex;flex-direction:column;margin-top:${u(4.5)}}
.item{display:flex;align-items:flex-start;gap:${u(2.6)}}
.num{flex:none;display:flex;align-items:center;justify-content:center;border-radius:999px;font-weight:900;color:#050a18;width:${u(5.4)};height:${u(5.4)};font-size:${u(2.9)};margin-top:${u(0.3)}}
.item span:last-child{color:rgba(255,255,255,.86)}
.foot{display:flex;align-items:center;justify-content:space-between;color:rgba(255,255,255,.35);font-size:${u(2.8)}}
.swipe{display:inline-flex;align-items:center;gap:${u(1.4)};color:#fff;font-weight:800;font-size:${u(3)};background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);border-radius:999px;padding:${u(1.3)} ${u(2.8)}}
.btn{align-self:flex-start;margin-top:${u(6)};display:inline-flex;align-items:center;gap:${u(1.6)};font-weight:800;font-size:${u(4)};color:#fff;background:linear-gradient(90deg,#2563eb,#0891b2);border-radius:999px;padding:${u(2.6)} ${u(5)};box-shadow:0 ${u(2)} ${u(6)} rgba(34,211,238,.28)}
.url{display:block;margin-top:${u(2.6)};font-weight:700;font-size:${u(3.4)};color:#22d3ee}
.phone{position:absolute;left:50%;transform:translateX(-50%);top:40%;width:${u(50)};height:${u(108)};border-radius:${u(6.5)};border:${u(1.4)} solid #1e293b;overflow:hidden;background:#000;box-shadow:0 30px 80px -20px rgba(34,211,238,.35)}
.phone img{width:100%;height:100%;object-position:top}
.browser{position:absolute;left:50%;transform:translateX(-50%);top:42%;width:${u(88)};border-radius:${u(2.4)};border:1px solid rgba(255,255,255,.15);overflow:hidden;background:#0b1220;box-shadow:0 30px 80px -20px rgba(34,211,238,.35)}
.bar{display:flex;align-items:center;gap:${u(1.4)};height:${u(5.4)};padding:0 ${u(3)};border-bottom:1px solid rgba(255,255,255,.1)}
.bar i{width:${u(1.6)};height:${u(1.6)};border-radius:999px;display:block}
.browser img{display:block;width:100%}
`;

const head = `<!doctype html><html><head><meta charset="utf-8"><link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;600;700;800;900&display=block" rel="stylesheet"><style>${CSS}</style></head>`;

const top = (n, total) =>
  `<div class="top"><div class="brand">${MARK}<span>NEXLI</span></div><span class="count">${n}/${total}</span></div>`;

function textSlide(s, n, total, c) {
  const tone = s.tone || 'blue';
  const dense = (s.list?.length ?? 0) > 4;
  const len = plain(s.title).length;
  const size = dense ? 6.6 : len > 60 ? 7.4 : 8.6;
  const list = s.list
    ? `<span class="list" style="gap:${u(dense ? 2.2 : 3)}">${s.list
        .map(
          (item, i) =>
            `<span class="item"><span class="num" style="background:${KICKER[tone]}">${i + 1}</span><span style="font-size:${u(dense ? 3.7 : 4.1)};line-height:1.38">${esc(item)}</span></span>`,
        )
        .join('')}</span>`
    : '';
  const cta = s.cta
    ? `<span class="btn">${esc(s.cta)} <span style="font-size:${u(4.4)}">→</span></span><span class="url">${esc(c.display)}</span>`
    : '';
  const foot = s.swipe
    ? `<div class="foot"><span>nexli.net</span><span class="swipe">Swipe <span style="font-size:${u(3.6)}">→</span></span></div>`
    : `<div class="foot"><span>nexli.net</span><span></span></div>`;
  return `${head}<body><div class="frame" style="background:${GLOWS[tone]}, #050a18"><div class="grid"></div><div class="pad">${top(n, total)}<div class="mid"><span class="kicker" style="color:${KICKER[tone]}">${esc(s.kicker)}</span><span class="title" style="font-size:${u(size)}">${stars(s.title)}</span>${s.body ? `<span class="body">${esc(s.body)}</span>` : ''}${list}${cta}</div>${foot}</div></div></body></html>`;
}

function showcaseSlide(s, n, total) {
  const src = pathToFileURL(path.join(ROOT, s.image)).href;
  const device =
    s.device === 'phone'
      ? `<div class="phone"><img src="${src}" style="object-fit:${s.ratio > 0.5 ? 'contain' : 'cover'}"></div>`
      : `<div class="browser"><div class="bar"><i style="background:#f87171"></i><i style="background:#fbbf24"></i><i style="background:#34d399"></i></div><img src="${src}" style="aspect-ratio:${s.ratio}"></div>`;
  return `${head}<body><div class="frame" style="background:${GLOWS.blue}, #050a18"><div class="grid"></div><div class="pad" style="bottom:auto">${top(n, total)}<span class="kicker" style="margin-top:${u(4)};font-size:${u(3.1)};color:#22d3ee">${esc(s.kicker)}</span><span class="title" style="margin-top:${u(1.8)};font-size:${u(7.6)}">${stars(s.title)}</span></div>${device}</div></body></html>`;
}

function overviewPage(c, files) {
  const imgs = files.map((f) => `<img src="${pathToFileURL(f).href}">`).join('');
  return `<!doctype html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Outfit:wght@600;800&display=block" rel="stylesheet"><style>body{margin:0;background:#0b1020;font-family:Outfit,sans-serif;color:#fff;padding:48px;width:max-content}h1{margin:0 0 6px;font-size:34px;font-weight:800}p{margin:0 0 28px;color:rgba(255,255,255,.6);font-size:20px;font-weight:600}.row{display:flex;gap:18px}img{width:300px;height:375px;border-radius:14px;border:1px solid rgba(255,255,255,.12)}</style></head><body><h1>${esc(c.id)} · ${esc(c.headline)}</h1><p>${esc(c.angle)} → ${esc(c.display)}</p><div class="row">${imgs}</div></body></html>`;
}

function previewHtml() {
  const blocks = CAROUSELS.map((c) => {
    const cards = c.slides.map((_, i) => `<img src="${encodeURI(`${c.folder}/${String(i + 1).padStart(2, '0')}.png`)}" alt="${esc(c.id)} slide ${i + 1}">`).join('');
    return `<section><h2>${esc(c.id)} · ${esc(c.headline)}</h2><p class="meta">${esc(c.angle)} → <a href="${esc(c.url)}">${esc(c.display)}</a></p><div class="strip">${cards}</div><details><summary>Primary text</summary><pre>${esc(c.primaryText)}</pre></details></section>`;
  }).join('');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>CPA insecurity carousels</title><style>
:root{color-scheme:dark}body{margin:0;background:#0b1020;color:#fff;font-family:-apple-system,system-ui,sans-serif;padding:32px 16px}
main{max-width:1100px;margin:0 auto}h1{font-size:28px;margin:0 0 4px}.lede{color:rgba(255,255,255,.6);margin:0 0 32px}
section{margin:0 0 48px}h2{font-size:20px;margin:0 0 4px}.meta{color:rgba(255,255,255,.6);margin:0 0 14px}.meta a{color:#22d3ee}
.strip{display:flex;gap:14px;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:10px}
.strip img{flex:none;width:min(360px,80vw);aspect-ratio:4/5;border-radius:12px;scroll-snap-align:start;border:1px solid rgba(255,255,255,.1)}
details{margin-top:10px;color:rgba(255,255,255,.8)}summary{cursor:pointer;color:#22d3ee}pre{white-space:pre-wrap;font:15px/1.5 -apple-system,system-ui,sans-serif;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.1);border-radius:10px;padding:14px;max-width:640px}
</style></head><body><main><h1>CPA insecurity carousels</h1><p class="lede">Four carousels, two angles. Scroll each row sideways like the ad. Slides are 1080×1350 PNGs in each folder.</p>${blocks}</main></body></html>`;
}

function adCopy() {
  const line = '='.repeat(72);
  const out = [
    'CPA INSECURITY CAROUSELS: AD COPY',
    line,
    '',
    'Four carousel ads on two angles, to test against each other:',
    '  A1, A2  "The firm runs on you"     -> nexli.net/systems',
    '  B1, B2  "Priced like a commodity"   -> nexli.net/better-clients',
    '',
    'Each lands on the VSL that makes the same argument, where they book a',
    'call on the page. Slides are 1080x1350 (4:5). Upload them in order.',
    '',
    'IN ADS MANAGER, for every carousel:',
    '  - TURN OFF "Automatically show the best performing cards first".',
    '    These are stories: card 1 is the hook, the last card is the ask.',
    '  - Turn off "Add a card at the end with your profile picture".',
    '  - Use the same website URL on every card (below, with UTM tags so',
    '    each ad shows up separately in analytics).',
    '',
  ];
  for (const c of CAROUSELS) {
    out.push(line, `${c.id} · ${c.angle.toUpperCase()}`, line, '', `Folder:       ${c.folder}`, `Website URL:  ${c.url}`, `Headline:     ${c.headline}`, `Description:  ${c.description}`, `Button:       ${c.button}`, '', 'PRIMARY TEXT', '', c.primaryText, '', 'CARD HEADLINES (one per card, in order)', '');
    c.cardHeadlines.forEach((h, i) => out.push(`  ${String(i + 1).padStart(2, '0')}  ${h}`));
    out.push('', 'WHAT EACH SLIDE SAYS', '');
    c.slides.forEach((s, i) => out.push(`  ${String(i + 1).padStart(2, '0')}  [${s.kicker}] ${plain(s.title)}${s.body ? ` / ${s.body}` : ''}${s.list ? ` / ${s.list.join('; ')}` : ''}`));
    out.push('');
  }
  return out.join('\n');
}

const browser = await puppeteer.launch({ args: ['--allow-file-access-from-files'] });
const page = await browser.newPage();
fs.mkdirSync(OUT, { recursive: true });
for (const c of CAROUSELS) {
  const dir = path.join(OUT, c.folder);
  fs.mkdirSync(dir, { recursive: true });
  const files = [];
  for (const [i, s] of c.slides.entries()) {
    await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
    const html = s.kind === 'showcase' ? showcaseSlide(s, i + 1, c.slides.length) : textSlide(s, i + 1, c.slides.length, c);
    const tmp = path.join(os.tmpdir(), `nexli-slide-${c.id}-${i}.html`);
    fs.writeFileSync(tmp, html);
    await page.goto(pathToFileURL(tmp).href, { waitUntil: 'networkidle0' });
    await page.evaluate(() => document.fonts.ready);
    const file = path.join(dir, `${String(i + 1).padStart(2, '0')}.png`);
    await page.screenshot({ path: file, clip: { x: 0, y: 0, width: W, height: H } });
    fs.rmSync(tmp);
    files.push(file);
  }
  const tmp = path.join(os.tmpdir(), `nexli-overview-${c.id}.html`);
  fs.writeFileSync(tmp, overviewPage(c, files));
  await page.setViewport({ width: 800, height: 600, deviceScaleFactor: 1 });
  await page.goto(pathToFileURL(tmp).href, { waitUntil: 'networkidle0' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(dir, '00-overview.png'), fullPage: true });
  fs.rmSync(tmp);
  console.log(`${c.id}: ${files.length} slides`);
}
fs.writeFileSync(path.join(OUT, 'Preview.html'), previewHtml());
fs.writeFileSync(path.join(OUT, 'AD COPY.txt'), adCopy());
await browser.close();
console.log(`Done: ${OUT}`);
