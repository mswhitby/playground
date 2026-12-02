import {createServer} from 'node:http';
import {readFile,mkdir} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const root=resolve(process.argv[2]),screens=resolve(process.argv[3]);
await mkdir(screens,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.woff2':'font/woff2'};
const server=createServer(async(req,res)=>{
  try{
    const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    if(!path.startsWith('/playground/'))return res.writeHead(404).end();
    const rel=path.slice('/playground/'.length);
    const dest=resolve(root,rel.endsWith('/')?rel+'index.html':rel);
    if(!dest.startsWith(root+sep))return res.writeHead(403).end();
    const body=await readFile(dest);
    res.writeHead(200,{'Content-Type':mime[extname(dest)]||'application/octet-stream'});res.end(body);
  }catch{if(!res.headersSent)res.writeHead(404);res.end()}
});
await new Promise(done=>server.listen(0,'127.0.0.1',done));
const base='http://127.0.0.1:'+server.address().port+'/playground/integration/';
const origin=new URL(base).origin;
const raw=JSON.parse(await readFile(resolve(root,'integration/data/game-programming/signal-relay.json'),'utf8'));
assert.deepEqual(Object.keys(raw).sort(),['id','replays','schema','starter']);
for(const r of raw.replays){
  assert.deepEqual(Object.keys(r).sort(),['agent','frames','gates','id','score']);
  assert.equal(r.frames.length,7);assert.equal(r.agent,'Trusted C# fixture');
  for(const f of r.frames)assert.deepEqual(Object.keys(f).sort(),['collected','lane','move','turn']);
}
let browser,page;
try {
  browser=await chromium.launch();
  const context=await browser.newContext({viewport:{width:1500,height:1050}});
  page=await context.newPage();
  const writes=[],errors=[],externals=[];
  page.on('pageerror',e=>errors.push(e.message));
  await context.route('**/*',route=>{
    const r=route.request(),url=new URL(r.url());
    if(!['GET','HEAD'].includes(r.method())){writes.push(r.url());return route.abort();}
    if(url.origin!==origin){externals.push(r.url());return route.abort();}
    return route.continue();
  });
  await page.goto(base+'#/challenges');
  await page.getByRole('heading',{name:'Available challenges (26)'}).waitFor({timeout:25000});
  assert.equal(await page.locator('.challenge-card').count(),26);
  await page.locator('.challenge-filter-grid select').filter({has:page.locator('option[value="csharp"]')}).selectOption('csharp');
  await page.getByRole('heading',{name:'Available challenges (1)'}).waitFor();
  await page.getByRole('heading',{name:'Signal Relay',exact:true}).click();
  await page.getByRole('heading',{name:'Signal Relay',exact:true}).waitFor();
  await page.getByRole('heading',{name:'Game Replay',exact:true}).waitFor();
  assert.equal(await page.getByRole('tab',{name:'Solve',exact:true}).getAttribute('aria-selected'),'true');
  assert.ok(await page.getByRole('button',{name:'Run your code (not enabled)'}).isDisabled());
  assert.ok(await page.getByRole('button',{name:'Submit (not enabled)'}).isDisabled());
  assert.match(await page.locator('.signal-pilot-notice').innerText(),/not enabled yet/);
  const drone=page.getByTestId('relay-drone');
  async function verifyFrame(turn,frame){
    await page.waitForFunction(({turn,lane})=>{
      const node=document.querySelector('[data-testid="relay-drone"]');
      return node?.getAttribute('cx')===String(200+240*turn)&&node?.getAttribute('cy')===String(320+220*lane);
    },{turn,lane:frame.lane});
    assert.equal(await page.getByTestId('relay-turn').innerText(),turn+'/6');
    assert.equal(await page.getByTestId('relay-signals').innerText(),frame.collected+'/4');
  }
  await verifyFrame(0,raw.replays[0].frames[0]);
  await page.screenshot({path:resolve(screens,'01-solve-desktop.png'),fullPage:true});
  await page.getByRole('button',{name:'Next frame'}).click();
  await verifyFrame(1,raw.replays[0].frames[1]);
  await page.getByRole('button',{name:'Previous frame'}).click();
  await verifyFrame(0,raw.replays[0].frames[0]);
  await page.getByRole('button',{name:'Play example'}).click();
  await page.getByText('Relay complete',{exact:true}).waitFor({timeout:10000});
  await verifyFrame(6,raw.replays[0].frames[6]);
  await page.screenshot({path:resolve(screens,'02-winning-replay.png'),fullPage:true});
  await page.getByRole('combobox',{name:'Replay example'}).selectOption('1');
  await verifyFrame(0,raw.replays[1].frames[0]);
  await page.getByRole('button',{name:'Play example'}).click();
  await page.getByText('Not enough signals',{exact:true}).waitFor({timeout:10000});
  await verifyFrame(6,raw.replays[1].frames[6]);
  await page.getByRole('button',{name:'Restart replay'}).click();
  await verifyFrame(0,raw.replays[1].frames[0]);
  await page.getByRole('tab',{name:'Learn',exact:true}).click();
  await page.getByRole('heading',{name:'Read the game state'}).waitFor();
  await page.getByRole('button',{name:'Next',exact:true}).click();
  await page.getByRole('heading',{name:'Make one legal decision'}).waitFor();
  await page.getByRole('button',{name:'Next',exact:true}).click();
  await page.getByRole('heading',{name:'Trace and compare strategies'}).waitFor();
  await page.getByRole('button',{name:'Previous',exact:true}).click();
  await page.getByRole('heading',{name:'Make one legal decision'}).waitFor();
  const editor=page.locator('.CodeMirror');
  await editor.waitFor();
  const braceLine=raw.starter.split('\n').findIndex(line=>line.trim()==='{');
  await editor.evaluate((node,line)=>{const cm=node.CodeMirror;cm.setCursor({line,ch:0});cm.focus();},braceLine);
  await page.keyboard.press('Control+q');
  assert.equal(await editor.evaluate(node=>node.CodeMirror.getAllMarks().filter(mark=>mark.__isFold).length),1);
  await page.keyboard.press('Control+q');
  assert.equal(await editor.evaluate(node=>node.CodeMirror.getAllMarks().filter(mark=>mark.__isFold).length),0);
  assert.equal(await editor.evaluate(node=>node.CodeMirror.getValue()),raw.starter);
  const marker='// Local draft smoke test';
  await editor.click();
  await page.keyboard.press('Control+End');
  await page.keyboard.press('End');
  await page.keyboard.press('Enter');
  await page.keyboard.insertText(marker);
  await page.waitForFunction(marker=>JSON.parse(localStorage.getItem('designlab:signal-relay:draft:v1')||'""').includes(marker),marker);
  await page.reload();
  await page.getByRole('heading',{name:'Signal Relay',exact:true}).waitFor();
  await page.waitForFunction(marker=>document.querySelector('.CodeMirror')?.CodeMirror?.getValue().includes(marker),marker);
  assert.ok(await page.getByRole('button',{name:'Run your code (not enabled)'}).isDisabled());
  assert.equal(await drone.getAttribute('cx'),'200');
  await page.setViewportSize({width:390,height:844});
  await page.getByRole('heading',{name:'Signal Relay',exact:true}).waitFor();
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+2),'No page-level mobile overflow');
  await page.screenshot({path:resolve(screens,'03-mobile.png'),fullPage:true});
  assert.deepEqual(writes,[]);assert.deepEqual(errors,[]);
  // The replay itself must be entirely local; the read-only account bridge may probe a pre-existing session.
  assert.ok(externals.every(url=>url.includes('supabase.co')),JSON.stringify(externals));
  console.log('SIGNAL RELAY INTEGRATION PASS: 26 cards, C# filter/deep link, both recorded replays, step/play/reset, Learn steps, persistent local draft, disabled Run/Submit, mobile layout, no writes/browser errors.');
  await context.close();
}catch(error){
  if(page)await page.screenshot({path:resolve(screens,'failure.png'),fullPage:true}).catch(()=>{});
  if(page)console.log('Browser state on failure:',(await page.locator('body').innerText().catch(()=>'' )).slice(0,2500));
  throw error;
}finally{await browser?.close();await new Promise(done=>server.close(done))}

