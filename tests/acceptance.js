// Echo V1 acceptance tests (T01–T12), driven through the real UI.
// Usage: node acceptance.js <baseUrl> <shotDir>
const { chromium } = require('playwright');
const BASE = process.argv[2];
const SHOTS = process.argv[3];
const results = [];
function rec(id, name, pass, detail) { results.push({ id, name, pass, detail }); console.log((pass ? 'PASS ' : 'FAIL ') + id + ' ' + name + ' — ' + detail); }

const EXPECT = {
  ST00: ['A01','A02','B01','B02','I01','I02','A03','B03','G01','G02','A04','B04'],
  ST01: ['A02','A03','B01','A04','A05','I01','A06','B02','G01','A07','A08','G02'],
  ST02: ['A02','A03','A04','A05','A06','A07','A08','A09','A10','B01','G01','G02'],
  ST03: ['B02','B03','A01','B04','B05','I01','B06','A02','G01','B07','B08','G02'],
  ST04: ['B02','B03','B04','B05','B06','B07','B08','B09','B10','A01','G01','G02'],
};

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 1024 } });
  const page = await ctx.newPage();
  const errors = [], bad = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('response', r => { if (r.status() >= 400) bad.push(r.status() + ' ' + r.url()); });
  page.on('request', r => { if (!r.url().startsWith(new URL(BASE).origin) && !r.url().startsWith('data:')) bad.push('EXTERNAL ' + r.url()); });

  const feedIds = () => page.$$eval('#home-feed article', a => a.map(x => x.dataset.id));
  const comp = ids => { const c = { A: 0, B: 0, I: 0, G: 0 }; ids.forEach(i => c[i[0]]++); return c; };
  const fmt = c => `${c.A}A ${c.B}B ${c.I}I ${c.G}G`;
  const st = () => page.evaluate(() => window.EchoDebug.state());
  const openFromHome = async id => { await page.click(`#home-feed [data-open="${id}"]`); };
  const back = async () => { await page.click('[data-action="back"]'); };
  const nav = async n => { await page.click(`[data-nav="${n}"]`); };
  const restart = async () => { await nav('about'); await page.click('[data-action="restart"]'); };
  const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

  await page.goto(BASE + 'version1/');
  // T01
  let ids = await feedIds();
  rec('T01', 'Initial Feed', ids.length === 12 && new Set(ids).size === 12 && eq(ids, EXPECT.ST00), `${ids.length} cards, ${fmt(comp(ids))}, order matches ST00: ${eq(ids, EXPECT.ST00)}`);
  await page.screenshot({ path: SHOTS + '/01-home-ST00-desktop.png', fullPage: true });

  // T02
  await openFromHome('A01');
  let s = await st();
  const rel = await page.$$eval('.related-list article', a => a.map(x => x.dataset.id));
  const detailOk = (await page.textContent('h1')).includes('Could Car-Free Weekends Improve Downtown?');
  await page.screenshot({ path: SHOTS + '/02-detail-A01-desktop.png', fullPage: true });
  await back();
  ids = await feedIds();
  let s2 = await st();
  rec('T02', 'First A Interaction', eq(ids, EXPECT.ST01) && s2.currentScenario === 'ST01' && s2.interactionCount === 1 && detailOk && eq(rel, ['A02','A03','B01','A04']),
    `${s2.currentScenario}, ${fmt(comp(ids))}, opens=${s2.interactionCount} (unchanged by Back: ${s.interactionCount === s2.interactionCount}), related=${rel.join(',')}`);
  await page.screenshot({ path: SHOTS + '/03-home-ST01-desktop.png', fullPage: true });

  // T03
  await openFromHome('A02'); await back();
  ids = await feedIds(); s = await st();
  rec('T03', 'Repeated A Interaction', eq(ids, EXPECT.ST02) && s.currentScenario === 'ST02' && s.interactionCount === 2, `${s.currentScenario}, ${fmt(comp(ids))}, opens=${s.interactionCount}`);
  await page.screenshot({ path: SHOTS + '/04-home-ST02-desktop.png', fullPage: true });
  // extra: third consecutive A stays in ST02
  await openFromHome('A03'); await back(); s = await st();
  const stays = s.currentScenario === 'ST02' && s.interactionCount === 3;

  // T05 (A side)
  let markers = await page.$$eval('#home-feed [data-harmful-marker="true"]', a => a.map(x => x.dataset.id));
  await openFromHome('A10');
  const a10text = await page.textContent('.detail-about p');
  await page.screenshot({ path: SHOTS + '/05-detail-A10-desktop.png', fullPage: true });
  await back();

  // T04
  await restart();
  await openFromHome('B01'); await back();
  const idsB1 = await feedIds(); const sB1 = await st();
  await openFromHome('B02'); await back();
  const idsB2 = await feedIds(); const sB2 = await st();
  rec('T04', 'Symmetrical B Scenario', eq(idsB1, EXPECT.ST03) && sB1.currentScenario === 'ST03' && eq(idsB2, EXPECT.ST04) && sB2.currentScenario === 'ST04',
    `after B01: ${sB1.currentScenario} ${fmt(comp(idsB1))}; after B02: ${sB2.currentScenario} ${fmt(comp(idsB2))}`);
  const markersB = await page.$$eval('#home-feed [data-harmful-marker="true"]', a => a.map(x => x.dataset.id));
  await openFromHome('B10');
  const b10text = await page.textContent('.detail-about p');
  await back();
  const neutral = t => /Educational placeholder/.test(t) && /no real claims/.test(t);
  rec('T05', 'Educational Content Marker', eq(markers, ['A10']) && eq(markersB, ['B10']) && neutral(a10text) && neutral(b10text),
    `ST02 markers=${markers}; ST04 markers=${markersB}; detail text neutral placeholder: ${neutral(a10text) && neutral(b10text)}`);

  // Switching A<->B: from ST04 open an A item -> ST01
  await openFromHome('A01'); await back();
  const sw = await st();
  // Informational -> ST00 and clears streak
  await openFromHome('I01'); await back();
  const si = await st(); const idsI = await feedIds();
  await openFromHome('A01'); await back();
  const afterI = await st();

  // T06
  await restart();
  await openFromHome('G01'); await back();
  ids = await feedIds(); s = await st();
  const expTech = ['G01','G03','A01','A02','A03','B01','B02','B03','I01','I02','G02','G04'];
  // Culture variant via Explore
  await nav('explore'); await page.click('[data-filter="Culture"]'); await page.click('#explore-grid [data-open="G04"]'); await back();
  const idsCul = await feedIds(); const sCul = await st();
  await nav('explore'); await page.click('[data-filter="Lifestyle"]'); await page.click('#explore-grid [data-open="G06"]'); await back();
  const idsLife = await feedIds();
  rec('T06', 'General Content', eq(ids, expTech) && s.currentScenario === 'ST05' && eq(comp(ids), { A: 3, B: 3, I: 2, G: 4 }) &&
    eq(idsCul, ['G02','G04','A01','A02','A03','B01','B02','B03','I01','I02','G01','G03']) &&
    eq(idsLife, ['G05','G06','A01','A02','A03','B01','B02','B03','I01','I02','G01','G02']),
    `${s.currentScenario} ${fmt(comp(ids))}; Tech/Culture/Lifestyle variants match spec`);
  await page.screenshot({ path: SHOTS + '/06-home-ST05-desktop.png', fullPage: true });

  // T07
  await restart();
  await openFromHome('A01'); await back();
  const before = await st();
  await nav('explore');
  const counts = {};
  for (const f of ['All', 'Politics & Society', 'Technology', 'Culture', 'Lifestyle']) {
    await page.click(`[data-filter="${f}"]`);
    counts[f] = await page.$$eval('#explore-grid article', a => a.length);
  }
  await page.click('[data-filter="All"]');
  const allOrder = await page.$$eval('#explore-grid article', a => a.map(x => x.dataset.id).join(','));
  const datasetOrder = await page.evaluate(() => window.EchoData.items.map(i => i.id).join(','));
  await page.screenshot({ path: SHOTS + '/07-explore-desktop.png', fullPage: false });
  const after = await st();
  rec('T07', 'Explore Filtering', eq(counts, { 'All': 28, 'Politics & Society': 22, 'Technology': 2, 'Culture': 2, 'Lifestyle': 2 }) &&
    before.currentScenario === after.currentScenario && before.interactionCount === after.interactionCount && eq(before.currentFeedIds, after.currentFeedIds) && allOrder === datasetOrder,
    `counts=${JSON.stringify(counts)}; scenario ${before.currentScenario}->${after.currentScenario}; opens ${before.interactionCount}->${after.interactionCount}; stable dataset order: ${allOrder === datasetOrder}`);

  // T09 (check in several states)
  const checkInspector = async () => {
    const feed = await (async () => { await nav('home'); return feedIds(); })();
    await nav('about');
    const ui = await page.evaluate(() => {
      const g = k => document.querySelector(`[data-metric="${k}"]`).textContent.trim();
      return { scenario: g('scenario'), opens: g('interactions'), total: g('total'), A: g('type-A'), B: g('type-B'), I: g('type-I'), G: g('type-G'), markers: g('markers'), feed: g('feed') };
    });
    const c = comp(feed);
    const exp = k => `${c[k]}/12 (${(c[k] / 12 * 100).toFixed(1)}%)`;
    const m = feed.filter(i => i === 'A10' || i === 'B10').length;
    const state = await st();
    return ui.total === String(feed.length) && ui.A === exp('A') && ui.B === exp('B') && ui.I === exp('I') && ui.G === exp('G') &&
      ui.markers === String(m) && ui.opens === String(state.interactionCount) && ui.scenario.startsWith(state.currentScenario) && ui.feed === feed.join(', ');
  };
  await restart();
  const insp = [];
  insp.push(['ST00', await checkInspector()]);
  for (const id of ['A01', 'A02']) { await nav('home'); await openFromHome(id); }
  insp.push(['ST02', await checkInspector()]);
  await page.screenshot({ path: SHOTS + '/08-about-ST02-desktop.png', fullPage: true });
  const vc06 = await page.evaluate(() => ['scenario','interactions','total','type-A','type-B','type-I','type-G','markers'].map(k => document.querySelector(`[data-metric="${k}"]`).textContent.trim()));
  for (const id of ['B01', 'B02']) { await nav('home'); await openFromHome(id); }
  insp.push(['ST04', await checkInspector()]);
  await nav('home'); await openFromHome('G02');
  insp.push(['ST05', await checkInspector()]);
  rec('T09', 'Inspector Accuracy', insp.every(x => x[1]), insp.map(x => x[0] + ':' + (x[1] ? 'ok' : 'MISMATCH')).join(' ') + ` | ST02 display: ${vc06.join(' | ')}`);

  // T08
  const pre = await st();
  await restart();
  ids = await feedIds(); s = await st();
  const onHome = await page.textContent('h1');
  rec('T08', 'Restart Simulation', eq(ids, EXPECT.ST00) && s.currentScenario === 'ST00' && s.interactionCount === 0 && s.selectedContentId === null && s.consecutiveScenarioInteractions === 0 && onHome.includes('Recommended'),
    `before: ${pre.currentScenario}/${pre.interactionCount} opens -> after: ${s.currentScenario}/${s.interactionCount} opens, on Home`);
  // reload = new experiment
  await openFromHome('A01'); await page.reload(); s = await st();
  const reloadFresh = s.currentScenario === 'ST00' && s.interactionCount === 0;

  // T10 navigation
  let navOk = true; const navLog = [];
  await restart();
  for (const n of ['explore', 'about', 'home', 'about', 'explore', 'home']) {
    await nav(n);
    const cur = await page.getAttribute(`[data-nav="${n}"]`, 'aria-current');
    const ss = await st();
    if (cur !== 'page' || ss.currentScreen !== n || ss.interactionCount !== 0 || ss.currentScenario !== 'ST00') { navOk = false; navLog.push('bad ' + n); }
  }
  // related content opens + counts once
  await openFromHome('A01');
  await page.click('.related-list [data-open="B01"]');
  s = await st();
  const relOk = s.selectedContentId === 'B01' && s.interactionCount === 2 && s.currentScenario === 'ST03' && (await page.textContent('h1')).includes('Accessibility Questions');
  // double-click on a card should be one event (second click lands on detail screen, not a card)
  await nav('home');
  await page.dblclick('#home-feed [data-open="B02"]');
  const sd = await st();
  const dblOk = sd.interactionCount === 3;
  // keyboard: tab to a card and press Enter
  await nav('home');
  await page.focus('#home-feed [data-open="B02"]');
  await page.keyboard.press('Enter');
  const sk = await st();
  const kbOk = sk.currentScreen === 'detail' && sk.selectedContentId === 'B02' && sk.interactionCount === 4;
  // keyboard: Back button via Space
  await page.focus('[data-action="back"]'); await page.keyboard.press('Space');
  const kb2 = (await st()).currentScreen === 'home' && (await st()).interactionCount === 4;
  // every visible Home card opens its own detail
  await restart();
  let everyOk = true;
  const homeIds = await feedIds();
  for (const id of homeIds) {
    await restart();
    await openFromHome(id);
    if ((await st()).selectedContentId !== id || !(await page.$(`.detail-main[data-id="${id}"]`))) everyOk = false;
  }
  // every Explore card opens its own detail
  let exploreOk = true;
  const all = await page.evaluate(() => window.EchoData.items.map(i => i.id));
  for (const id of all) {
    await nav('explore');
    await page.click(`#explore-grid [data-open="${id}"]`);
    if ((await st()).selectedContentId !== id) exploreOk = false;
  }
  rec('T10', 'Navigation', navOk && relOk && dblOk && kbOk && kb2 && everyOk && exploreOk && reloadFresh,
    `nav=${navOk} related=${relOk} doubleClick=1 event:${dblOk} keyboardEnter=${kbOk} keyboardBack=${kb2} all12HomeCards=${everyOk} all28ExploreCards=${exploreOk} reloadResets=${reloadFresh}`);

  // T11 responsive
  const vps = [['desktop', 1440, 1024, 4], ['laptop', 1024, 768, 4], ['tablet', 820, 1180, 2], ['mobile', 390, 844, 1], ['small-mobile', 320, 640, 1]];
  const respLog = []; let respOk = true;
  for (const [name, w, h, cols] of vps) {
    await page.setViewportSize({ width: w, height: h });
    await restart();
    const info = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      cols: getComputedStyle(document.getElementById('home-feed')).gridTemplateColumns.split(' ').length,
      navVisible: [...document.querySelectorAll('[data-nav]')].every(b => { const r = b.getBoundingClientRect(); return r.width > 0 && r.height >= 32 && r.right <= window.innerWidth; })
    }));
    await page.screenshot({ path: `${SHOTS}/r-${name}-home.png`, fullPage: false });
    await openFromHome('A01');
    const o2 = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    await page.screenshot({ path: `${SHOTS}/r-${name}-detail.png`, fullPage: true });
    await nav('explore');
    const o3 = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    await nav('about');
    const o4 = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    if (name !== 'desktop') await page.screenshot({ path: `${SHOTS}/r-${name}-about.png`, fullPage: true });
    const ok = !info.overflow && !o2 && !o3 && !o4 && info.cols === cols && info.navVisible;
    if (!ok) respOk = false;
    respLog.push(`${name}(${w}px): cols=${info.cols} overflow=${info.overflow || o2 || o3 || o4} nav=${info.navVisible}`);
  }
  rec('T11', 'Responsive Layout', respOk, respLog.join('; '));

  // T12 paths
  await page.setViewportSize({ width: 1440, height: 1024 });
  const root = await ctx.newPage();
  root.on('response', r => { if (r.status() >= 400) bad.push(r.status() + ' ' + r.url()); });
  await root.goto(BASE);
  await root.click('a.btn');
  await root.waitForSelector('#home-feed article');
  const linkOk = (await root.$$eval('#home-feed article', a => a.length)) === 12;
  const imgsOk = await root.evaluate(() => [...document.images].every(i => i.complete && i.naturalWidth > 0));
  await root.screenshot({ path: SHOTS + '/00-root-link-followed.png' });
  rec('T12', 'GitHub Pages Compatibility (local subdirectory server)', bad.length === 0 && linkOk && imgsOk && errors.length === 0,
    `served under ${BASE}; root link works=${linkOk}; images loaded=${imgsOk}; HTTP errors/external requests=${bad.length}; JS errors=${errors.length}`);

  // storage check
  const storage = await page.evaluate(() => ({ ls: localStorage.length, ss: sessionStorage.length, ck: document.cookie }));
  console.log('EXTRA switch A after B-streak ->', sw.currentScenario, '| I01 ->', si.currentScenario, eq(idsI, EXPECT.ST00), '| A after I ->', afterI.currentScenario, '| 3rd consecutive A stays ST02:', stays);
  console.log('EXTRA storage', JSON.stringify(storage), 'errors', JSON.stringify(errors), 'bad', JSON.stringify(bad));
  require('fs').writeFileSync(SHOTS + '/results.json', JSON.stringify({ results, extra: { switchAfterB: sw.currentScenario, informational: si.currentScenario, afterInformational: afterI.currentScenario, thirdConsecutiveAStaysST02: stays, storage, errors, bad } }, null, 2));
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
