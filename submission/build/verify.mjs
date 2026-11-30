// Checks the claims made in the docs against the real production build.
// Usage (PowerShell): node verify.mjs <baseUrl> <16 kHz wav to feed the fake microphone>
import { chromium } from 'playwright';

const [BASE, WAV] = [process.argv[2] || 'http://localhost:4174/', process.argv[3]];
const browser = await chromium.launch({
  channel: process.env.PW_CHANNEL || 'msedge',
  args: ['--autoplay-policy=no-user-gesture-required', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', `--use-file-for-fake-audio-capture=${WAV}%noloop`],
});
const ctx = await browser.newContext({ permissions: ['microphone'], viewport: { width: 375, height: 812 } });
await ctx.addInitScript(() => {
  const p = Worker.prototype.postMessage;
  window.__msgs = [];
  Worker.prototype.postMessage = function (m, ...r) { window.__msgs.push(m && m.type); return p.call(this, m, ...r); };
});
const hosts = new Set(), errors = [];
ctx.on('request', (r) => { if (/^https?:/.test(r.url())) hosts.add(new URL(r.url()).host); });
const page = await ctx.newPage();
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 160)); });
page.on('pageerror', (e) => errors.push(String(e).slice(0, 160)));
const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);

async function toInterview() {
  await page.getByRole('button', { name: 'Start an interview' }).click();
  await page.getByLabel('What do you call them?').fill('Test Person');
  await page.getByRole('button', { name: /Next: ask for consent/ }).click();
  await page.getByRole('button', { name: /They said yes/ }).click();
  await page.locator('.suggestion').first().click();
}
async function record(seconds) {
  await page.getByRole('button', { name: /Record their answer/ }).click();
  await page.waitForTimeout(seconds * 1000);
  await page.getByRole('button', { name: /Stop/ }).click();
  await page.locator('.chapters li').first().waitFor({ timeout: 120000 });
  return page.locator('.chapters .a').first().textContent();
}

await page.goto(BASE);
await page.evaluate(() => navigator.serviceWorker.ready.then(() => 1));
await page.reload(); // now controlled by the service worker, so files get cached
console.log('mobile overflow home px:', await overflow());
await toInterview();
await page.locator('.stage .model').waitFor({ state: 'detached', timeout: 120000 });
console.log('MIC:', await record(26));
console.log('mobile overflow interview px:', await overflow());
console.log('worker messages:', await page.evaluate(() => window.__msgs.join(',')));
console.log('suggestions:', await page.locator('.suggestion .reason').allTextContents());

await ctx.setOffline(true);
const before = errors.length;
try {
  await page.goto(BASE, { timeout: 20000 });
  await toInterview();
  await page.locator('.stage .model').waitFor({ state: 'detached', timeout: 90000 });
  console.log('OFFLINE: page and models loaded; model error shown:', await page.locator('.model.err').count());
} catch (e) { console.log('OFFLINE FAILED:', String(e).split('\n')[0]); }
console.log('offline errors:', errors.slice(before));
console.log('hosts contacted:', [...hosts], '| errors online:', errors.slice(0, before));
await browser.close();
