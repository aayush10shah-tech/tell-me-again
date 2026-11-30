// Records the screen clips used in the video and takes the submission screenshots.
// Needs the production preview running: (in the repo root) npm run build && npx vite preview --port 4174
// Usage: node capture.mjs [baseUrl]
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync, readFileSync, renameSync, readdirSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';

const BASE = process.argv[2] || 'http://localhost:4174/';
const SHOTS = resolve('../screenshots');
const CLIPS = resolve('../../video/public/clips');
mkdirSync(SHOTS, { recursive: true });
const FRAMES = resolve('../../video/public/frames');
mkdirSync(CLIPS, { recursive: true });
mkdirSync(FRAMES, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || 'msedge', args: ['--autoplay-policy=no-user-gesture-required'] });

async function clip(name, fn, viewport = { width: 1440, height: 900 }) {
  const tmp = join(CLIPS, '_tmp');
  rmSync(tmp, { recursive: true, force: true });
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1, recordVideo: { dir: tmp, size: viewport } });
  const page = await ctx.newPage();
  const t0 = Date.now();
  const marks = {};
  const mark = (k) => { marks[k] = (Date.now() - t0) / 1000; };
  await fn(page, mark);
  await ctx.close();
  const f = readdirSync(tmp).find((x) => x.endsWith('.webm'));
  renameSync(join(tmp, f), join(CLIPS, `${name}.webm`));
  rmSync(tmp, { recursive: true, force: true });
  console.log('clip', name, JSON.stringify(marks));
  return marks;
}

const shot = (page, name, opts = {}) => page.screenshot({ path: join(SHOTS, `${name}.png`), ...opts });
async function smoothScroll(page, to, ms = 1500) {
  await page.evaluate(async ({ to, ms }) => {
    const from = scrollY, t0 = performance.now();
    await new Promise((r) => { const f = (t) => { const k = Math.min(1, (t - t0) / ms); scrollTo(0, from + (to - from) * (1 - Math.pow(1 - k, 3))); k < 1 ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f); });
  }, { to, ms });
}

const marks = {};

// 1. Home, then prepare and consent.
if (!process.env.SKIP_HOME) marks.home = await clip('home', async (page, mark) => {
  await page.goto(BASE); await page.waitForLoadState('networkidle'); await sleep(1500);
  mark('loaded'); await shot(page, '01-home');
  await smoothScroll(page, 900, 2200); await sleep(1200); mark('privacy'); await shot(page, '02-privacy');
  await smoothScroll(page, 0, 1200); await sleep(500);
  await page.getByRole('button', { name: 'Start an interview' }).click(); await sleep(900); mark('prepare');
  await page.getByLabel('What do you call them?').pressSequentially('Grandpa Teo', { delay: 70 });
  await page.getByLabel('They are your…').selectOption('grandfather');
  await page.getByLabel('Roughly when were they born?').selectOption('1940');
  await page.getByLabel(/Where did they grow up/).pressSequentially('Lisbon', { delay: 70 });
  await page.getByLabel(/Your first name/).pressSequentially('Maya', { delay: 70 });
  await sleep(800); await shot(page, '03-prepare'); // not fullPage: that resizes the page mid-recording
  await page.getByRole('button', { name: /Next: ask for consent/ }).click(); await sleep(600); mark('consent');
  await sleep(2500); await shot(page, '04-consent'); await sleep(4000);
});

// 2. The demo interview, all four answers, then the keepsake.
if (process.env.ONLY !== 'home') marks.interview = await clip('interview', async (page, mark) => {
  await page.goto(BASE + '#demo');
  // Locator waits only: the app's CSP forbids the eval that waitForFunction uses, and we keep the CSP on.
  await page.locator('.rec').waitFor({ timeout: 120000 });
  await page.locator('.stage .model').waitFor({ state: 'detached', timeout: 120000 });
  await sleep(1500); mark('ready'); await shot(page, '05-interview-start');
  for (let i = 1; i <= 4; i++) {
    await page.locator('.rec').click(); mark(`play${i}`);
    if (i === 1) { await sleep(4000); await shot(page, '06-recording'); }
    await page.locator('.chapters li').nth(i - 1).waitFor({ timeout: 120000 });
    mark(`done${i}`); await sleep(2500);
    if (i === 1) await page.screenshot({ path: join(FRAMES, 'eng1.png') });
    if (i === 2) { await shot(page, '07-suggestions'); await page.screenshot({ path: join(FRAMES, 'eng2.png') }); }
  }
  await shot(page, '08-quilt-chapters');
  await page.getByRole('button', { name: /Finish and make the keepsake/ }).click(); await sleep(1200); mark('keepsake');
  await shot(page, '09-keepsake');
  await smoothScroll(page, 760, 2500); await sleep(1000); mark('chapters');
  // Fix one of Whisper's mistakes on camera: "pals" -> "house".
  const ta = page.locator('textarea.edit').first();
  const text = await ta.inputValue();
  console.log('chapter 1:', text);
  if (text.includes('pals')) {
    await ta.evaluate((el, at) => { el.focus(); el.setSelectionRange(at, at + 4); }, text.indexOf('pals'));
    await sleep(500); await page.keyboard.type('house', { delay: 160 }); mark('edited');
  }
  await sleep(1200); await shot(page, '10-keepsake-chapters');
  await smoothScroll(page, 0, 1200); await sleep(400);
  // A real download can close a recorded Edge page, so the file's blob is read from its link instead.
  await page.evaluate(() => { HTMLAnchorElement.prototype.click = function () { window.__href = this.href; }; });
  await page.getByRole('button', { name: /Download the keepsake/ }).click(); await sleep(1500);
  const html = await page.evaluate(async () => (await fetch(window.__href)).text());
  writeFileSync(resolve('../Grandpa-Teo-keepsake-example.html'), html); mark('downloaded');
  await sleep(1500);
});

// 3. The downloaded keepsake file, opened on its own with no app and no network.
if (process.env.ONLY !== 'home') marks.file = await clip('keepsake-file', async (page, mark) => {
  await page.route('http*://**', (r) => r.abort());
  await page.goto('file:///' + resolve('../Grandpa-Teo-keepsake-example.html').replace(/\\/g, '/'));
  await sleep(1500); mark('open'); await shot(page, '11-keepsake-file');
  await smoothScroll(page, 1100, 2500); await sleep(600);
  const line = page.locator('#c4 .line').filter({ hasText: 'Be kind first' });
  await line.scrollIntoViewIfNeeded(); await sleep(1500);
  await page.screenshot({ path: join(FRAMES, 'file-pre.png') });
  await line.click(); mark('clicked'); await sleep(5000);
  await page.screenshot({ path: join(FRAMES, 'file-end.png') });
  await shot(page, '12-keepsake-file-playing');
});

// 4. Phone-size screenshots.
const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const p = await phone.newPage();
await p.goto(BASE); await sleep(1500); await shot(p, '13-mobile-home');
await p.goto(BASE + '#demo'); await p.reload();
await p.waitForSelector('.rec', { timeout: 120000 }); await sleep(1200); await shot(p, '14-mobile-interview');
await phone.close();

await browser.close();
const prev = (() => { try { return JSON.parse(readFileSync(join(CLIPS, 'marks.json'), 'utf8')); } catch { return {}; } })();
writeFileSync(join(CLIPS, 'marks.json'), JSON.stringify({ ...prev, ...marks }, null, 2));
console.log('done');
