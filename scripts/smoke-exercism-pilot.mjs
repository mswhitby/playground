import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const root=resolve(process.argv[2]);
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.woff2':'font/woff2'};
const server=createServer(async(req,res)=>{
  try {
    const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    if(!path.startsWith('/playground/'))return res.writeHead(404).end();
    const rel=path.slice('/playground/'.length);
    const dest=resolve(root,rel.endsWith('/')?rel+'index.html':rel);
    if(!dest.startsWith(root+sep))return res.writeHead(403).end();
    res.writeHead(200,{'Content-Type':mime[extname(dest)]||'application/octet-stream'});
    res.end(await readFile(dest));
  }catch{if(!res.headersSent)res.writeHead(404);res.end()}
});
await new Promise(done=>server.listen(0,'127.0.0.1',done));
const base='http://127.0.0.1:'+server.address().port+'/playground/integration/';
let browser;
try {
  browser=await chromium.launch();
  const context=await browser.newContext();
  const page=await context.newPage(),writes=[],errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(/supabase\.co/.test(r.url())&&!['GET','HEAD'].includes(r.method()))writes.push(r.url())});
  await context.route('https://**/*',route=>route.abort());
  await page.goto(base+'#/playgrounds/computer-science-1');
  const shelf=page.locator('.course-projects').filter({has:page.getByRole('heading',{name:'Supplemental Lessons'})});
  await shelf.waitFor({timeout:25000});
  assert.equal(await shelf.locator('a').count(),7);
  assert.match(await page.locator('.course-hero-stats').innerText(),/40 lessons/);
  await shelf.getByText('Ghost Gobble Arcade Game',{exact:true}).click();
  await page.getByRole('heading',{name:'Ghost Gobble Arcade Game'}).waitFor({timeout:25000});
  await page.getByRole('tab',{name:'Learn',exact:true}).click();
  const source=page.getByRole('link',{name:'Original Exercism activity'});
  assert.equal(await source.getAttribute('href'),'https://exercism.org/tracks/python/exercises/ghost-gobble-arcade-game');
  assert.ok(await page.getByRole('button',{name:'Submit (not enabled)'}).isDisabled());
  await page.getByRole('tab',{name:'Solve',exact:true}).click();
  assert.match(await page.locator('.challenge-markdown').innerText(),/eat_ghost/);
  await page.goto(base+'#/challenges');
  const expectedCount=process.env.SIGNAL_RELAY_PILOT==='1'?26:25;
  await page.getByRole('heading',{name:'Available challenges ('+expectedCount+')'}).waitFor({timeout:25000});
  assert.equal(await page.locator('.challenge-card').count(),expectedCount);
  await page.getByRole('heading',{name:'Hello World',exact:true}).click();
  await page.getByRole('heading',{name:'Hello World',exact:true}).waitFor();
  assert.ok(await page.getByRole('button',{name:'Submit (not enabled)'}).isDisabled());
  assert.deepEqual(writes,[]);
  assert.deepEqual(errors,[]);
  console.log('Pilot lesson shelf, links, challenge bank, disabled Submit and no writes verified (offline external sites).');
  await context.close();
}finally{await browser?.close();await new Promise(done=>server.close(done))}
