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
  const activities=JSON.parse(await readFile(resolve(root,'integration/data/computer-science-1/external-practice.json'),'utf8')).activities;
  const ghost=activities.find(x=>x.id==='exercism-python-ghost-gobble-arcade-game');
  const editor=page.locator('.CodeMirror');
  const folds=page.getByRole('button',{name:/Expand documentation/});
  await folds.first().waitFor();
  const foldCount=()=>editor.evaluate(node=>node.CodeMirror.getAllMarks().filter(mark=>mark.collapsed).length);
  const foldPreviews=()=>editor.evaluate(node=>node.CodeMirror.getAllMarks()
    .filter(mark=>mark.__isFold).map(mark=>({line:mark.find().from.line,text:mark.replacedWith.textContent,aria:mark.replacedWith.getAttribute('aria-label')})));
  async function verifyStarterPreviews(item) {
    const lines=item.starter.split('\n');
    const previews=await foldPreviews();
    assert.equal(previews.length,item.starterFolds.length,item.title);
    for (const {start,end} of item.starterFolds) {
      const preview=previews.find(mark=>mark.line===start);
      assert.ok(preview,item.title+': missing preview at '+start);
      const first=lines[start].trim();
      const delimiter=first.match(/^(?:[rub]{1,2})?("""|''')/i)?.[1];
      if (delimiter && first.endsWith(delimiter)) {
        const description=lines.slice(start+1,end+1).map(line=>line.trim().split(delimiter)[0].trim()).find(Boolean)||'';
        assert.equal(preview.text,first+description+'…'+delimiter,item.title);
      } else if (delimiter) {
        assert.equal(preview.text,first+'…'+delimiter,item.title);
      } else {
        const summary=lines.slice(start,end+1).map(line=>line.trim()).find(line=>line.replace(/^#\s*/,'').trim())||first;
        assert.equal(preview.text,summary+'…',item.title);
      }
      assert.ok(preview.aria.includes('Expand documentation') && preview.aria.includes(preview.text));
    }
  }

  assert.equal(await foldCount(),ghost.starterFolds.length);
  await verifyStarterPreviews(ghost);
  assert.equal(await editor.evaluate(node=>node.CodeMirror.getValue()),ghost.starter);
  await folds.first().click();
  assert.equal(await foldCount(),ghost.starterFolds.length-1);
  assert.equal(await editor.evaluate(node=>node.CodeMirror.getValue()),ghost.starter);
  async function gutterClick(line, folded) {
    await editor.scrollIntoViewIfNeeded();
    await editor.evaluate((node,line)=>node.CodeMirror.scrollIntoView({line,ch:0},20),line);
    const point=await page.waitForFunction(({line,folded})=>{
      const cm=document.querySelector('.CodeMirror')?.CodeMirror;
      const marker=cm?.lineInfo(line)?.gutterMarkers?.['CodeMirror-foldgutter'];
      if(!marker?.isConnected || !marker.classList.contains(folded?'CodeMirror-foldgutter-folded':'CodeMirror-foldgutter-open'))return false;
      const r=marker.getBoundingClientRect();
      return r.width&&r.height?{x:r.x+r.width/2,y:r.y+r.height/2}:false;
    },{line,folded});
    const {x,y}=await point.jsonValue();
    await page.mouse.click(x,y);
  }
  const docLine=ghost.starterFolds[0].start;
  // Open inline, collapse in gutter, reopen in gutter, then repeat using
  // keyboard. Neither native folds nor unfolding should emit source changes.
  let foldChanges=0;
  await editor.evaluate(node=>{node.CodeMirror.__foldTestChanges=0;node.CodeMirror.on('change',cm=>cm.__foldTestChanges++);});
  await gutterClick(docLine,false);
  assert.equal(await foldCount(),ghost.starterFolds.length);
  await verifyStarterPreviews(ghost);
  await gutterClick(docLine,true);
  assert.equal(await foldCount(),ghost.starterFolds.length-1);
  await editor.evaluate((node,line)=>{const cm=node.CodeMirror;cm.setCursor({line,ch:0});cm.focus();},docLine);
  await page.keyboard.press('Control+q');
  assert.equal(await foldCount(),ghost.starterFolds.length);
  await gutterClick(docLine,true);
  // Python function-body fold also works without changing nested documentation.
  await gutterClick(docLine-1,false);
  assert.equal(await foldCount(),ghost.starterFolds.length);
  await gutterClick(docLine-1,true);
  assert.equal(await foldCount(),ghost.starterFolds.length-1);
  assert.equal(await editor.evaluate(node=>node.CodeMirror.__foldTestChanges),foldChanges);
  assert.equal(await editor.evaluate(node=>node.CodeMirror.getValue()),ghost.starter);
  const markdown=page.locator('.challenge-markdown');
  const solveText=await markdown.innerText();
  assert.match(solveText,/You have four rules to implement/);
  assert.match(solveText,/eat_ghost\(power_pellet_active, touching_ghost\)/);
  assert.ok(solveText.indexOf('You have four rules to implement')<solveText.indexOf('Tasks'));
  assert.ok(!solveText.includes('1. Define if Pac-Man eats a ghost'));
  const licenseLink=page.getByRole('link',{name:'MIT',exact:true});
  assert.equal(await licenseLink.getAttribute('href'),'/playground/integration/licenses.html#'+ghost.id);
  assert.equal(await licenseLink.getAttribute('target'),'_blank');
  assert.equal(await page.getByText('Copyright and license',{exact:true}).count(),0);
  const licenseTab=await context.newPage();
  await licenseTab.goto(new URL(await licenseLink.getAttribute('href'),base).href);
  await licenseTab.getByRole('heading',{name:'Third-party content licenses'}).waitFor();
  assert.equal((await licenseTab.locator('.notice pre').textContent()).trim(),ghost.source.licenseText.trim());
  assert.equal(await licenseTab.locator('.notice').count(),1);
  assert.equal(await licenseTab.locator('[id="'+ghost.id+'"]').count(),1);
  await licenseTab.close();
  await page.getByRole('tab',{name:'Learn',exact:true}).click();
  const source=page.getByRole('link',{name:'Original Exercism activity'});
  assert.equal(await source.getAttribute('href'),'https://exercism.org/tracks/python/exercises/ghost-gobble-arcade-game');
  assert.ok(await page.getByRole('button',{name:'Submit (not enabled)'}).isDisabled());
  assert.match(await page.getByRole('navigation',{name:'Learning steps'}).innerText(),/Step 1 of 6/);
  assert.match(await markdown.innerText(),/Introduction/);
  await page.getByRole('button',{name:'Next',exact:true}).click();
  assert.match(await markdown.innerText(),/Instructions/);
  assert.match(await page.getByRole('navigation',{name:'Learning steps'}).innerText(),/Step 2 of 6/);
  await page.getByRole('button',{name:'Next',exact:true}).click();
  assert.match(await markdown.innerText(),/1\. Define if Pac-Man eats a ghost/);
  await page.getByRole('button',{name:'Next',exact:true}).click();
  assert.match(await markdown.innerText(),/2\. Define if Pac-Man scores/);
  await page.getByRole('button',{name:'Previous',exact:true}).click();
  assert.match(await markdown.innerText(),/1\. Define if Pac-Man eats a ghost/);
  assert.equal(await editor.evaluate(node=>node.CodeMirror.getValue()),ghost.starter);
  await page.getByRole('tab',{name:'Solve',exact:true}).click();
  assert.match(await page.locator('.challenge-markdown').innerText(),/eat_ghost/);
  assert.ok(!(await page.locator('.challenge-markdown').innerText()).includes('Published examples'));
  await page.getByRole('tab',{name:'Learn',exact:true}).click();
  assert.match(await page.getByRole('navigation',{name:'Learning steps'}).innerText(),/Step 3 of 6/);
  assert.match(await markdown.innerText(),/1\. Define if Pac-Man eats a ghost/);
  await page.getByRole('tab',{name:'Solve',exact:true}).click();
  assert.equal(await editor.evaluate(node=>node.CodeMirror.getValue()),ghost.starter);
  await editor.evaluate(node=>{const cm=node.CodeMirror;cm.replaceRange('# student draft\n# additional note\n',{line:0,ch:0})});
  await editor.evaluate((node,line)=>{const cm=node.CodeMirror;cm.replaceRange('    """Student updated this description.',{line,ch:0},{line,ch:cm.getLine(line).length});},docLine+2);
  const edited=await editor.evaluate(node=>node.CodeMirror.getValue());
  assert.notEqual(edited,ghost.starter);
  // A newly written comment and a shifted original docstring both remain
  // foldable, without relying on the original metadata's line numbers.
  await gutterClick(0,false);
  assert.ok(await editor.evaluate(node=>node.CodeMirror.isFolded({line:0,ch:0})));
  assert.equal((await foldPreviews()).find(mark=>mark.line===0).text,'# student draft…');
  await gutterClick(0,true);
  await gutterClick(docLine+2,false);
  assert.equal((await foldPreviews()).find(mark=>mark.line===docLine+2).text,'"""Student updated this description.…"""');
  await gutterClick(docLine+2,true);
  assert.equal(await editor.evaluate(node=>node.CodeMirror.getValue()),edited);
  await page.reload();
  await page.getByRole('heading',{name:'Ghost Gobble Arcade Game'}).waitFor();
  await editor.waitFor();
  assert.equal(await editor.evaluate(node=>node.CodeMirror.getValue()),edited);
  assert.equal(await foldCount(),0);
  await gutterClick(0,false);
  await gutterClick(0,true);
  await page.getByRole('button',{name:'Reset',exact:true}).click();
  await page.waitForFunction(source=>document.querySelector('.CodeMirror')?.CodeMirror?.getValue()===source,ghost.starter);
  assert.equal(await foldCount(),ghost.starterFolds.length);
  await verifyStarterPreviews(ghost);
  // All other starter documentation remains collapsed by default, including
  // the consecutive comments in Lasagna and every Currency Exchange docstring.
  for(const item of activities.filter(item=>item.id!==ghost.id)){
    await page.goto(base+'#/challenges/'+item.id);
    await page.getByRole('heading',{name:item.title,exact:true}).waitFor({timeout:25000});
    await page.waitForFunction(source=>document.querySelector('.CodeMirror')?.CodeMirror?.getValue()===source,item.starter);
    assert.equal(await foldCount(),item.starterFolds.length,item.title);
    await verifyStarterPreviews(item);
  }
  await page.goto(base+'#/challenges');
  const expectedCount=process.env.SIGNAL_RELAY_PILOT==='1'?26:25;
  await page.getByRole('heading',{name:'Available challenges ('+expectedCount+')'}).waitFor({timeout:25000});
  assert.equal(await page.locator('.challenge-card').count(),expectedCount);
  await page.getByRole('heading',{name:'Hello World',exact:true}).click();
  await page.getByRole('heading',{name:'Hello World',exact:true}).waitFor();
  assert.ok(await page.getByRole('button',{name:'Submit (not enabled)'}).isDisabled());
  assert.deepEqual(writes,[]);
  assert.deepEqual(errors,[]);
  console.log('Pilot lesson shelf, links, challenge bank, reversible documentation and code folding (gutter, keyboard, edited drafts, reset, all 36 initial ranges and source-derived previews), disabled Submit and no writes verified (offline external sites).');
  await context.close();
}finally{await browser?.close();await new Promise(done=>server.close(done))}

