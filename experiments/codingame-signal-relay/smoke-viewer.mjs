import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium } from 'playwright';

const base = 'http://127.0.0.1:8888';
const output = resolve(process.env.SIGNAL_RELAY_ARTIFACTS || 'signal-relay-browser-review');
await mkdir(output, { recursive: true });
const knownScripts = new Map([
  ['https://cdnjs.cloudflare.com/ajax/libs/jquery/3.4.1/jquery.min.js', 'CSXorXvZcTkaix6Yvo6HppcZGetbYMGWSFlBw8HfCJo='],
  ['https://cdnjs.cloudflare.com/ajax/libs/angular.js/1.7.8/angular.js', '47AQCzX6dqzjicKe4PabaBJtLnWffl34LU9WJUulNog='],
  ['https://cdnjs.cloudflare.com/ajax/libs/ngStorage/0.3.11/ngStorage.min.js', '0YzDSJS0qH+wpvug+Im1cMB9CX919NMtHj0d2VVHPp4=']
]);

async function getScript(url, expected) {
  let last;
  for (let i = 0; i < 3; i++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(20000) });
      assert.ok(response.ok, 'Pinned dependency download failed: ' + url);
      const body = Buffer.from(await response.arrayBuffer());
      assert.equal(createHash('sha256').update(body).digest('base64'), expected, 'Integrity mismatch: ' + url);
      return body;
    } catch (error) { last = error; }
  }
  throw last;
}

const sourceHtml = await (await fetch(base + '/test.html')).text();
const deps = new Map();
for (const [url, digest] of knownScripts) {
  if (sourceHtml.includes(url)) deps.set(url, await getScript(url, digest));
}
const browser = await chromium.launch({
  headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
});
const context = await browser.newContext({ viewport: { width: 1440, height: 950 }, deviceScaleFactor: 1 });
const replayEvents = [];
const pageErrors = [];
const blocked = [];
const failed = [];
const consoleErrors = [];
let page;
try {
  // No network access from the browser except the ephemeral SDK server.
  // Serve the byte-for-byte integrity-checked CDN script files locally to
  // the browser while preserving the SDK's original SRI attributes.
  await context.route('**/*', async route => {
    const url = route.request().url();
    const parsed = new URL(url);
    if (deps.has(url)) return route.fulfill({
      body: deps.get(url), contentType: 'text/javascript',
      headers: { 'Access-Control-Allow-Origin': '*' }
    });
    if (parsed.origin === base && route.request().method() === 'GET' && !parsed.pathname.startsWith('/services/'))
      return route.continue();
    if (parsed.hostname === 'fonts.googleapis.com') return route.fulfill({
      body: '/* CI uses system fallback fonts */', contentType: 'text/css',
      headers: { 'Access-Control-Allow-Origin': '*' }
    });
    if (parsed.hostname === 'static.codingame.com' && parsed.pathname === '/servlet/fileservlet' &&
        parsed.searchParams.get('id') === '16085734516701' && parsed.searchParams.get('format') === 'viewer_avatar' &&
        route.request().resourceType() === 'image') return route.fulfill({
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" rx="12" fill="#182432"/><circle cx="32" cy="32" r="18" fill="#60a5fa"/></svg>',
      contentType: 'image/svg+xml', headers: { 'Access-Control-Allow-Origin': '*' }
    });
    blocked.push({ url, type: route.request().resourceType() });
    return route.abort();
  });

  page = await context.newPage();
  page.on('pageerror', err => { pageErrors.push(err.message); console.log('Browser page error:', err.message); });
  page.on('console', msg => { if (['error','warning'].includes(msg.type())) { if (msg.type() === 'error') consoleErrors.push(msg.text()); console.log('Browser console ' + msg.type() + ':', msg.text().slice(0, 1000)); } });
  page.on('requestfailed', req => {
    if (new URL(req.url()).origin === base && req.resourceType() !== 'image')
      failed.push({ url: req.url(), error: req.failure()?.errorText });
  });
  await page.exposeFunction('recordReplayEvent', data => { replayEvents.push(data); });
  await page.addInitScript(() => {
    if (window !== window.top) return;
    window.replay = { parsed: 0, progress: [], errors: [] };
    window.addEventListener('message', evt => {
      const iframe = document.querySelector('.cg-player-sandbox iframe');
      if (!iframe || evt.source !== iframe.contentWindow || !evt.data) return;
      const e = evt.data;
      if (e.type === 'parsedGameInfo') {
        window.replay.parsed = e.frames?.length || 0;
        window.recordReplayEvent({ type: e.type, frames: window.replay.parsed });
      } else if (e.type === 'progress') {
        const info = { type: e.type, frame: e.frame, progress: e.progress, playing: e.playing, atEnd: e.atEnd };
        window.replay.progress.push(info);
        if (window.replay.progress.length > 2000) window.replay.progress.shift();
        window.recordReplayEvent(info);
      } else if (e.type === 'error') {
        const info = { type: e.type, error: String(e.error?.message || e.error || 'Unknown viewer error') };
        window.replay.errors.push(info);
        window.recordReplayEvent(info);
      }
    });
  });

  const response = await page.goto(base + '/test.html', { waitUntil: 'domcontentloaded', timeout: 30000 });
  assert.equal(response.status(), 200);
  const gameResponse = await page.request.get(base + '/game.json');
  assert.ok(gameResponse.ok());
  const game = await gameResponse.json();
  assert.ok(!game.failCause, String(game.failCause));
  assert.equal(game.scores['0'], 1, 'Trusted game must win');
  const agentName = game.agents?.find(agent => agent.index === 0)?.name;
  if (process.env.SIGNAL_RELAY_EXPECT_AGENT) {
    assert.equal(agentName, process.env.SIGNAL_RELAY_EXPECT_AGENT, 'Replay must originate from the selected trusted agent');
    assert.deepEqual(game.outputs['0'].filter(Boolean).flatMap(output => output.trim().split(/\s+/)).filter(Boolean),
      ['HOLD', 'LEFT', 'RIGHT', 'RIGHT', 'LEFT', 'LEFT'], 'Expected exact C# player commands');
  }
  assert.ok(game.views.filter(Boolean).length > 1, 'Expected actual SDK replay frames');
  assert.ok(game.summaries.some(summary => summary?.includes('Relay complete')));
  await page.waitForFunction(() => window.replay.parsed > 1, undefined, { timeout: 40000 });

  // Read the rendered canvas pixels, not just the DOM or replay JSON.
  // Matching the original scene palette confirms the real graphical entities.
  async function canvasStats(image) {
    return page.evaluate(async png => {
      const img = new Image();
      img.src = 'data:image/png;base64,' + png;
      await img.decode();
      const canvas = document.createElement('canvas');
      canvas.width = img.width; canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);
      const pixels = ctx.getImageData(0, 0, img.width, img.height).data;
      const colors = { drone: [96, 165, 250], beacon: [56, 217, 169], jammer: [239, 68, 68], lane: [41, 65, 83] };
      const stats = Object.fromEntries(Object.keys(colors).map(key => [key, { count: 0, x: 0, y: 0 }]));
      for (let y = 0; y < img.height; y++) {
        for (let x = 0; x < img.width; x++) {
          const i = (y * img.width + x) * 4;
          if (pixels[i+3] < 220) continue;
          for (const [key, rgb] of Object.entries(colors)) {
            if (Math.abs(pixels[i]-rgb[0]) <= 10 &&
                Math.abs(pixels[i+1]-rgb[1]) <= 10 &&
                Math.abs(pixels[i+2]-rgb[2]) <= 10) {
              const s = stats[key]; s.count++; s.x += x; s.y += y; break;
            }
          }
        }
      }
      for (const s of Object.values(stats)) {
        s.x = s.count ? s.x / s.count / img.width : null;
        s.y = s.count ? s.y / s.count / img.height : null;
      }
      return { width: img.width, height: img.height, ...stats };
    }, image.toString('base64'));
  }

  async function capture(name, predicate) {
    let last = null;
    const deadline = Date.now() + 25000;
    while (Date.now() < deadline) {
      for (const frame of page.frames()) {
        if (frame === page.mainFrame()) continue;
        for (const locator of await frame.locator('canvas').all()) {
          const box = await locator.boundingBox();
          if (!box || box.width < 250 || box.height < 120) continue;
          const png = await locator.screenshot({ timeout: 5000 });
          const stats = await canvasStats(png);
          last = stats;
          if (stats.drone.count > 20 && stats.beacon.count > 20 && stats.jammer.count > 20 &&
              stats.lane.count > 100 && predicate(stats)) {
            await writeFile(resolve(output, name + '.png'), png);
            console.log(name + ' rendered pixels: ' + JSON.stringify(stats));
            return stats;
          }
        }
      }
      await new Promise(r => setTimeout(r, 150));
    }
    throw new Error('No matching rendered ' + name + ' canvas; last stats=' + JSON.stringify(last));
  }

  // The SDK's setFrame protocol expects an integer percentage (0 through 100).
  // Complete frame zero (100%) to render the entities created at its endpoint;
  // 0 or 1 would show a nearly empty scene before their visibility keyframes.
  const send = async (type, extra = {}) => page.evaluate(({type, extra}) => {
    document.querySelector('.cg-player-sandbox iframe').contentWindow.postMessage({type, ...extra}, '*');
  }, {type, extra});
  await page.waitForTimeout(750);
  await send('pause');
  await send('frame', { frame: 0, progress: 100 });
  const initial = await capture('01-start', s => s.drone.x < 0.35);
  const before = replayEvents.length;
  await send('play');
  await page.waitForFunction(() => window.replay.progress.some(p => p.frame > 0 && p.playing === true), undefined, { timeout: 25000 });
  await page.waitForFunction(() => window.replay.progress.some(p => p.atEnd === true), undefined, { timeout: 25000 });
  const final = await capture('02-finish', s => s.drone.x > 0.65);
  await page.screenshot({ path: resolve(output, '03-full-viewer.png') });
  assert.ok(final.drone.x - initial.drone.x > 0.4, 'Drone must visibly travel across the board');
  assert.ok(replayEvents.slice(before).some(e => e.type === 'progress' && e.frame > 0));
  assert.equal((await page.evaluate(() => window.replay.errors)).length, 0, 'SDK reported viewer errors');
  assert.deepEqual(pageErrors, [], 'Uncaught browser errors');
  assert.deepEqual(failed, [], 'Failed local viewer requests');
  const badBlocked = blocked.filter(x => ['script', 'xhr', 'fetch', 'document'].includes(x.type));
  assert.deepEqual(badBlocked, [], 'Unexpected external functional dependencies');
  const report = { success: true, agentName, sdkScore: game.scores['0'], replayFrames: game.views.filter(Boolean).length,
    parsedFrames: await page.evaluate(() => window.replay.parsed), initial, final,
    droneTravel: final.drone.x - initial.drone.x, pinnedScripts: [...deps.keys()],
    browserExternalNetwork: 'blocked; precise integrity-verified scripts fulfilled from local bytes; system fallback fonts; original local avatar placeholder',
    blocked, pageErrors, consoleErrors, failed };
  await writeFile(resolve(output, 'verification.json'), JSON.stringify(report, null, 2));
  console.log('SIGNAL RELAY SDK BROWSER PASS ' + JSON.stringify(report));
} catch (error) {
  if (page) await page.screenshot({ path: resolve(output, 'failure.png') }).catch(() => {});
  console.error('SDK browser smoke failed:', error);
  console.log('Browser diagnostics:', JSON.stringify({pageErrors, consoleErrors, failed, blocked, lastEvents: replayEvents.slice(-15)}).slice(0,12000));
  if (page) for (const frame of page.frames()) {
    try { console.log('Frame diagnostics:', frame.url(), JSON.stringify(await frame.evaluate(() => ({ body: document.body?.innerText?.slice(0,1000), canvas: [...document.querySelectorAll('canvas')].map(c => ({width:c.width,height:c.height,rect:c.getBoundingClientRect().toJSON()})), entities: window.entityModule?.entities?.size, pixi: window.PIXI?.VERSION, controls: [...document.querySelectorAll('button,[role=button]')].map(e=>({label:e.getAttribute('aria-label'),title:e.title,text:e.textContent?.slice(0,40),disabled:e.disabled,className:e.className})) }))).slice(0,2500)); } catch (e) { console.log(String(e)); }
  }
  await writeFile(resolve(output, 'failure.json'), JSON.stringify({
    error: String(error), pageErrors, consoleErrors, failed, blocked, replayEvents
  }, null, 2));
  throw error;
} finally {
  await browser.close();
}
