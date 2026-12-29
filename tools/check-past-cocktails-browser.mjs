/* Past cocktails, under Brennan's, in a real browser at 390 by 844 with service workers blocked.

   What it holds (the winter edition's filing, 3 December 2026):
   1  the cocktail list shows the served drinks only: no row, no category and no jump for a past one
   2  the sub-nav of the Menu group offers Past cocktails, and so does a door on the list; the room is
      #/menu/view/past, one row per past drink, each priced as "was $n", and no row of the list is in it
   3  a past drink's card reads as past (the eyebrow, "was $n", "As it was poured") and keeps its kept lines;
      Back returns to the room, focusing the row, and Next walks the past drinks only, never a served one
   4  a cold past card climbs by Back to the room, then the list, then Home
   5  each served drink of the winter list opens on its tableside description: Say it, then the ten, the
      twenty and the forty-five second lines, all before The build, and the lines say something
   6  every house drink with a Ledger comparison draws it as links into the Ledger's own pages, each
      #/library/<slug> a real page; the eight winter drinks each draw at least one
   7  nothing wider than the screen, every control 44px, no dash on the room, a clean console
   Run: node tools/check-past-cocktails-browser.mjs [--shots] [--mutations]
   OOT_SHARED names the folder holding oot-house.js and packs/brennans-new-orleans.v1.oothouse.json
   (the winter pack for the edition this gate pins). LEDGER_URL serves another copy; without it the
   gate serves this checkout itself. LEDGER_PLAYWRIGHT or PLAYWRIGHT_MODULE names the playwright module.
   LEDGER_QA_OUTPUT is where --shots writes the screenshots. --mutations breaks a temporary copy of
   the shipped files six ways and expects this gate to go red for each. */
import { createRequire } from 'node:module';
import { readFileSync, existsSync, mkdirSync, mkdtempSync, cpSync, writeFileSync, rmSync } from 'node:fs';
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname, resolve, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const SHOTS = args.includes('--shots');
const MUTATIONS = args.includes('--mutations');
if (args.includes('--help')) { console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('*/')[0].replace(/^\/\* ?/, '')); process.exit(0); }

const SHARED_DEFAULTS = ['../../shared/', '../../worldtable/static/shared/'];
const SHARED = process.env.OOT_SHARED
  ? resolve(process.env.OOT_SHARED)
  : SHARED_DEFAULTS.map((d) => fileURLToPath(new URL(d, import.meta.url))).find((d) => existsSync(join(d, 'oot-house.js')));
const packFile = SHARED && join(SHARED, 'packs', 'brennans-new-orleans.v1.oothouse.json');
if (!SHARED || !existsSync(join(SHARED, 'oot-house.js')) || !existsSync(packFile)) {
  if (process.env.OOT_SHARED) { console.error('check-past-cocktails-browser: OOT_SHARED names ' + SHARED + ' but it holds no oot-house.js and pack'); process.exit(1); }
  console.log('check-past-cocktails-browser: SKIPPED, no House engine and pack beside this checkout (OOT_SHARED=<dir> names one)');
  process.exit(0);
}
const PW = process.env.LEDGER_PLAYWRIGHT || process.env.PLAYWRIGHT_MODULE || 'playwright';
const FILES_NEEDED = ['index.html', 'js', 'css', 'fonts', 'icons', 'img', 'manifest.webmanifest', 'sw.js'];

/* ---- a static server for a copy of the Ledger ------------------------------------ */
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.jpg': 'image/jpeg', '.webp': 'image/webp' };
function serve(dir) {
  return new Promise((ok) => {
    const s = createServer((req, res) => {
      let p = decodeURIComponent(req.url.split('?')[0]);
      if (p.endsWith('/')) p += 'index.html';
      const f = join(dir, p);
      if (!f.startsWith(dir) || !existsSync(f)) { res.writeHead(404); res.end(); return; }
      res.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' });
      res.end(readFileSync(f));
    }).listen(0, '127.0.0.1', () => ok({ url: 'http://127.0.0.1:' + s.address().port, close: () => s.close() }));
  });
}

/* ---- the run ----------------------------------------------------------------------- */
async function run(base) {
  const { chromium } = require(PW);
  const engine = readFileSync(join(SHARED, 'oot-house.js'), 'utf8');
  const packText = readFileSync(packFile, 'utf8');
  const house = JSON.parse(packText).house;
  const isPast = (c) => typeof c.section === 'string' && c.section.trim().indexOf('Past ') === 0;
  const served = house.cocktails.filter((c) => !isPast(c));
  const past = house.cocktails.filter(isPast);
  const WINTER = ['It’s A Wonderful Life', 'Mrs. Martini', 'George Bailey', 'Cousin Eddie', 'Clarence Odbody', 'Sweet Potato 75', 'Little Mary', 'Little Harry Bailey'];
  const out = process.env.LEDGER_QA_OUTPUT;
  if (SHOTS && out) mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  const errors = [];
  let checks = 0;
  const ok = (v, m) => { if (!v) throw new Error(m); checks++; };
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
  await context.addInitScript({ content: engine });
  const page = await context.newPage();
  page.setDefaultTimeout(12000);
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(m.text()); });
  page.on('response', (r) => { if (r.status() >= 400 && !/(favicon\.ico|oothouse\.json)$/.test(r.url())) errors.push(r.status() + ' ' + r.url()); });
  let visits = 0;
  const go = async (hash) => {
    await page.goto(base + '/?nosw&past=' + (++visits) + hash);
    await page.waitForFunction(() => typeof houseFlowHTML === 'function' && !!document.querySelector('#view'));
    await page.evaluate(async (payload) => {
      if (!OOT.house.current()) await OOT.house.importPack(payload, { mode: 'new' });
      await houseSyncIn(); applyRoute(); render();
    }, packText);
  };
  const hash = () => page.evaluate(() => location.hash);
  const text = (sel) => page.locator(sel).allTextContents().then((a) => a.map((t) => t.replace(/\s+/g, ' ').trim()));
  const shot = async (name) => { if (SHOTS && out) await page.screenshot({ path: join(out, name + '.png') }); };
  const fits = async (label) => ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), label + ' is wider than the screen');
  const small = async (label) => {
    const bad = await page.evaluate(() => [...document.querySelectorAll('#view button, #view a, #view select, #view input, #view summary')]
      .filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.height < 43.5 && !e.classList.contains('hs-inline') && !e.classList.contains('hs-link') && e.closest('p, li') === null; })
      .map((e) => (e.textContent || e.id || e.tagName).trim().slice(0, 30)));
    ok(bad.length === 0, label + ': controls under 44px: ' + bad.join(' | '));
  };
  try {
    ok(past.length >= 8 && served.length > 20, 'the pack is not the winter edition: ' + served.length + ' served, ' + past.length + ' past');

    /* 1 the list: served only */
    await go('#/menu');
    const listRows = await page.evaluate(() => hsRows(hsCurrent(), '').map((r) => r.name));
    ok(listRows.length === served.length, 'the list holds ' + listRows.length + ' rows, the served drinks are ' + served.length);
    ok(past.every((c) => !listRows.includes(c.name)), 'a past drink is on the cocktail list');
    ok(WINTER.every((n) => listRows.includes(n)), 'a winter drink is missing from the list');
    const cats = await text('details.hs-category');
    ok(cats.every((c) => !/Past menu items/.test(c)), 'the list draws a Past section');
    ok(!(await page.evaluate(() => document.getElementById('hs-s-past-menu-items'))), 'a Past section anchor is on the list');
    const opts = await text('#hs-section option');
    ok(opts.every((o) => !/Past/.test(o)), 'the section select offers Past');
    ok((await page.evaluate(() => (document.querySelector('.hs-facts') || {}).textContent || '')).includes(served.length + ' drinks'), 'the facts line does not count the served drinks');
    await fits('the list'); await shot('01-list-390');

    /* 2 the room */
    ok(await page.locator('.house-subsections [data-v="past"]').count() === 1, 'the sub-nav has no Past cocktails');
    ok((await text('.house-subsections [data-v="past"]'))[0] === 'Past cocktails', 'the sub-nav word is not Past cocktails');
    ok(await page.locator('#hs-past-h').count() === 1, 'the list has no Past cocktails door');
    await page.locator('[data-act="menu-view"][data-v="past"]').first().click();
    ok((await hash()) === '#/menu/view/past', 'the room address is ' + await hash());
    await page.waitForSelector('[data-hs-room="past"]');
    ok((await text('.house-subsections .active, .house-subsections [aria-current]'))[0] === 'Past cocktails', 'the room is not lit in the sub-nav');
    ok((await text('#view h2.lv-title'))[0] === 'Past cocktails', 'the room has no heading');
    const names = await page.evaluate(() => [...document.querySelectorAll('[data-hs-room="past"] .hs-row-name')].map((e) => e.textContent.replace(/\s+/g, ' ').replace(/\s*again$/i, '').trim()));
    ok(names.length === past.length, 'the room holds ' + names.length + ' rows, the past drinks are ' + past.length);
    ok(past.every((c) => names.includes(c.name)), 'a past drink is not in the room');
    ok(!served.some((c) => names.includes(c.name)), 'a served drink is in the room');
    const prices = await text('[data-hs-room="past"] .hs-row-price');
    ok(prices.length > 0 && prices.every((p) => /^was (?:[^$]+ )?\$\d/.test(p)), 'a price in the room does not read "was $n" or "was <meal> $n": ' + prices.join(', '));
    ok(await page.locator('[data-hs-room="past"] details.hs-category').count() === 0, 'the room draws a collapsed section');
    const roomText = await page.evaluate(() => document.querySelector('[data-hs-room="past"]').textContent);
    ok(!/[\u2014\u2013]|--/.test(roomText), 'a dash on the room');
    await fits('the room'); await small('the room'); await shot('02-past-room-390');

    /* 3 a past card, then Next, then Back */
    const firstName = names[0];
    await page.locator('[data-hs-room="past"] .hs-row').first().click();
    await page.waitForSelector('.hs-card');
    const slug = await page.evaluate((n) => slugify(n), firstName);
    ok((await hash()) === '#/menu/' + slug, 'the past card address is ' + await hash());
    ok(/^Past cocktail/.test((await text('.hs-card .eyebrow'))[0]), 'the card eyebrow does not say past cocktail');
    const price = (await text('.hs-card .hs-price'))[0] || '';
    ok(/^was (?:[^$]+ )?\$\d/.test(price), 'the past card price is "' + price + '"');
    ok((await text('.hs-card .hs-group .hs-h3')).includes('As it was poured'), 'the past card has no "As it was poured"');
    ok(await page.locator('.hs-card .hs-ten').count() === 1 && await page.locator('.hs-card .hs-twenty').count() === 1 && await page.locator('.hs-card .hs-fortyfive').count() === 1, 'a past card lost its three lines');
    ok(await page.locator('.hs-card .hs-past-why').count() === 1, 'a past card has no why it left the menu');
    await fits('a past card'); await shot('03-past-card-390');
    const seen = [firstName];
    for (let i = 0; i < past.length - 1; i++) {
      if (!await page.locator('.hs-cardnav [data-act="hs-next"]').count()) break;
      await page.locator('.hs-cardnav [data-act="hs-next"]').click();
      await page.waitForFunction((n) => (document.querySelector('.hs-name') || {}).textContent !== n, seen[seen.length - 1]);
      seen.push((await text('.hs-name'))[0]);
    }
    ok(seen.length === past.length && seen.every((n) => names.includes(n)), 'Next left the past drinks: ' + seen.join(' | '));
    await page.locator('#view [data-act="back"]').click();
    await page.waitForSelector('[data-hs-room="past"]');
    ok((await hash()) === '#/menu/view/past', 'Back from a past card landed on ' + await hash());
    ok(await page.evaluate(() => !!document.activeElement && document.activeElement.classList.contains('hs-row')), 'Back did not focus the row');

    /* 4 a cold past card climbs to the room */
    await go('#/menu/' + slug);
    await page.waitForSelector('.hs-card');
    ok((await text('.hs-card .hs-name'))[0] === firstName, 'a cold past address did not open its card');
    await page.locator('#view [data-act="back"]').click();
    await page.waitForSelector('[data-hs-room="past"]');
    ok((await hash()) === '#/menu/view/past', 'a cold past card climbed to ' + await hash());
    await page.locator('#view [data-act="back"]').click();
    await page.waitForSelector('.hs-bar');
    ok((await hash()) === '#/menu', 'the room climbed to ' + await hash());

    /* 5 and 6 the eight winter drinks: tableside description first, and the connections */
    const unresolved = [];
    for (const name of WINTER) {
      await page.evaluate((n) => { const c = hsCurrent().cocktails.find((x) => x.name === n); houseStudyOpenFrom(c.id); render(); }, name);
      await page.waitForSelector('.hs-card');
      const order = await page.evaluate(() => {
        const el = (s) => document.querySelector('.hs-card ' + s);
        const pos = (e) => (e ? [...document.querySelectorAll('.hs-card *')].indexOf(e) : -1);
        return { say: pos(el('.hs-say')), ten: pos(el('.hs-ten')), tw: pos(el('.hs-twenty')), ff: pos(el('.hs-fortyfive')), build: pos([...document.querySelectorAll('.hs-card .hs-h3')].find((h) => /^The build$/.test(h.textContent))),
          sayText: (el('.hs-say') || {}).textContent || '', tenText: (el('.hs-ten') || {}).textContent || '', ffText: (el('.hs-fortyfive') || {}).textContent || '' };
      });
      ok(order.say > 0 && order.say < order.ten && order.ten < order.tw && order.tw < order.ff && order.ff < order.build, name + ': the tableside description is not first (' + JSON.stringify([order.say, order.ten, order.tw, order.ff, order.build]) + ')');
      ok(order.tenText.length > 40 && order.ffText.length > 120, name + ': a timed line is thin');
      ok(!/^was /.test((await text('.hs-card .hs-price'))[0] || ''), name + ' reads as past');
      ok(!/^Past/.test((await text('.hs-card .eyebrow'))[0]), name + ' eyebrow reads as past');
      const links = await page.evaluate(() => [...document.querySelectorAll('.hs-compare a.hs-link')].map((a) => [a.textContent, a.getAttribute('href')]));
      ok(links.length >= 1, name + ' draws no connection into the Ledger');
      for (const [label, href] of links) {
        const good = await page.evaluate((h) => /^#\/library\//.test(h) && COCKTAILS.some((c) => '#/library/' + slugify(c.name) === h), href);
        if (!good) unresolved.push(name + ': ' + label + ' ' + href);
      }
    }
    ok(unresolved.length === 0, 'connections that reach no Ledger page: ' + unresolved.join('; '));
    await page.evaluate(() => { const c = hsCurrent().cocktails.find((x) => x.name === 'George Bailey'); houseStudyOpenFrom(c.id); render(); });
    await page.waitForSelector('.hs-card');
    await shot('04-george-bailey-top-390');
    await page.locator('.hs-compare').scrollIntoViewIfNeeded();
    await shot('05-george-bailey-connections-390');
    await page.locator('.hs-compare a.hs-link').first().click();
    ok(/^#\/library\//.test(await hash()), 'a connection did not open the Library: ' + await hash());
    await fits('a library page');

    /* every house drink with a Ledger comparison resolves, served or past */
    const all = await page.evaluate(() => {
      const bad = [];
      hsCurrent().cocktails.forEach((c) => (hsKept(c.compare) || []).forEach((e) => { if (e.app === 'ledger' && !COCKTAILS.some((x) => slugify(x.name) === slugify(e.ref))) bad.push(c.name + ': ' + e.ref); }));
      return bad;
    });
    ok(all.length === 0, 'comparisons that name no Ledger page: ' + all.join('; '));

    /* the door from the list reaches the room too, and the lit word stays on the house */
    await go('#/menu');
    await page.locator('#hs-past-h').scrollIntoViewIfNeeded();
    await shot('06-list-past-door-390');
    await page.locator('#hs-past-h ~ nav [data-act="menu-view"]').click();
    ok((await hash()) === '#/menu/view/past', 'the door landed on ' + await hash());
    ok(errors.length === 0, 'console errors: ' + errors.slice(0, 3).join(' | '));
  } finally {
    await browser.close();
  }
  return checks;
}

/* ---- the mutations ------------------------------------------------------------------ */
const MUTATIONS_LIST = [
  ['the list shows the past drinks', 'js/house-study.js', "if(!!past !== hsIsPast(c)) return;", 'if(false) return;'],
  ['no Past cocktails in the sub-nav', 'js/house-flow.js', "[['past', 'Past cocktails']]", '[]'],
  ['a past price without "was"', 'js/house-study.js', "const price = past && priceNow ? hsSay('pastWas', { price: priceNow }) : priceNow;", 'const price = priceNow;'],
  ['a past card does not climb to the room', 'js/ui-nav.js', "if(wasPast) state.menu.view = 'past';", ';'],
  ['no "As it was poured"', 'js/house-study.js', "hsSay(past ? 'pastPoured' : 'build')", "hsSay('build')"],
  ['no door on the list', 'js/house-study.js', '(hsPastCount(h) ? \'<section class="hs-group hs-doors" aria-labelledby="hs-past-h">', '(false ? \'<section class="hs-group hs-doors" aria-labelledby="hs-past-h">'],
  ['Next on a past card walks the served list', 'js/house-study.js', 'const pastOpen = houseStudyOpenIsPast();', 'const pastOpen = false;'],
  ['the room is not a room (no address)', 'js/ui-nav.js', "['stock', 'add', 'fall', 'past', 'compass'", "['stock', 'add', 'fall', 'compass'"]
];
async function mutate() {
  let red = 0;
  for (const [label, file, from, to] of MUTATIONS_LIST) {
    const dir = mkdtempSync(join(tmpdir(), 'past-mut-'));
    for (const f of FILES_NEEDED) if (existsSync(join(ROOT, f))) cpSync(join(ROOT, f), join(dir, f), { recursive: true });
    const src = readFileSync(join(dir, file), 'utf8');
    if (src.split(from).length !== 2) { console.error('mutation "' + label + '": the text to break is not in ' + file + ' exactly once'); rmSync(dir, { recursive: true, force: true }); process.exit(1); }
    writeFileSync(join(dir, file), src.replace(from, () => to));
    const srv = await serve(dir);
    /* async, so this process keeps serving the copy while the child reads it */
    const r = await new Promise((done) => {
      const c = spawn(process.execPath, [fileURLToPath(import.meta.url)], { env: Object.assign({}, process.env, { LEDGER_URL: srv.url, OOT_SHARED: SHARED }) });
      let err = '';
      c.stderr.on('data', (d) => { err += d; });
      c.stdout.on('data', () => {});
      c.on('close', (status) => done({ status, stderr: err }));
    });
    srv.close(); rmSync(dir, { recursive: true, force: true });
    if (r.status === 0) { console.error('NOT RED: ' + label); process.exit(1); }
    red++;
    console.log('red  ' + label + ' (' + (String(r.stderr).split('\n').find((l) => /FAILED:/.test(l)) || 'no FAILED line: ' + String(r.stderr).slice(0, 80)).replace(/^.*FAILED: /, '').slice(0, 110) + ')');
  }
  console.log('check-past-cocktails-browser --mutations: ' + red + ' of ' + MUTATIONS_LIST.length + ' broken ways went red');
}

if (MUTATIONS) { await mutate(); process.exit(0); }
let srv = null;
let base = process.env.LEDGER_URL || process.env.LEDGER_PREVIEW_URL;
if (!base) { srv = await serve(ROOT); base = srv.url; }
try {
  const n = await run(base.replace(/\/$/, ''));
  console.log('check-past-cocktails-browser: ' + n + ' checks passed');
} catch (e) {
  console.error('check-past-cocktails-browser: FAILED: ' + e.message);
  if (srv) srv.close();
  process.exit(1);
}
if (srv) srv.close();
