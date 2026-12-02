import {chromium} from 'playwright';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';

const origin='http://playground.test';
const assets=new Set(['grades.mjs','grade-results.mjs','course-navigation.mjs','student-weekly-points.mjs','teacher-history.mjs','visual.css']);
const pageHtml='<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="/visual.css"></head><body class="pg-app"><main id="main" class="main main-centered"></main></body></html>';
const manifest={challenges:[{id:'sample',title:'Sample challenge',difficulty:'Easy',points:10}]};
const browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
try{
 const page=await browser.newPage({viewport:{width:1100,height:800}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',async route=>{
  const url=new URL(route.request().url()),name=url.pathname.slice(1);
  if(url.origin!==origin)return route.abort();
  if(!name)return route.fulfill({contentType:'text/html',body:pageHtml});
  if(name.startsWith('data/')&&name.endsWith('/course.json'))return route.fulfill({json:manifest});
  if(assets.has(name))return route.fulfill({contentType:name.endsWith('.css')?'text/css':'text/javascript',body:await readFile(new URL('../public/'+name,import.meta.url))});
  return route.abort();
 });
 await page.goto(origin);
 const render=async (courseId,signedIn=true,fail=false)=>page.evaluate(async ({courseId,signedIn,fail})=>{
  const {gradesPage}=await import('/grades.mjs');
  const {centralWeekStart}=await import('/teacher-history.mjs?v=student-history-1');
  const current=centralWeekStart(),prior=new Date(current+'T12:00:00Z');prior.setUTCDate(prior.getUTCDate()-7);
  const row=(course_id,submitted_at,points)=>({id:course_id+submitted_at,course_id,activity_id:'challenge:sample',submitted_at,grade:{status:'graded',scope:'grader_tests',points,possible:10}});
  window.PlaygroundAccount={signedIn,signIn(){},async submissionHistory(){
   if(fail)throw Error('Test outage');
   return [row('computer-science-1',current+'T15:00:00Z',7),row('computer-science-1',prior.toISOString(),5),row('other',current+'T16:00:00Z',4)];
  }};
  await gradesPage(document.querySelector('#main'),[{id:'computer-science-1',title:'Computer Science I'},{id:'other',title:'Other course'}],courseId);
 },{courseId,signedIn,fail});
 await render('computer-science-1');
 assert.deepEqual(await page.locator('#grades-weekly tbody td.num').allTextContents(),['2','5']);
 assert.equal(await page.locator('#grades-weekly tr.current .sub').textContent(),'This week');
 assert.deepEqual(await page.locator('#grades-submissions thead th').allTextContents(),['Work','Submitted','Score']);
 assert.equal(await page.locator('#grades-submissions tbody tr').count(),1);
 assert.match(await page.locator('#grades-submissions tbody').textContent(),/7.*10/);
 assert.ok(await page.getByRole('link',{name:'Sample challenge'}).isVisible());
 await render(null);
 assert.deepEqual(await page.locator('#grades-weekly tbody td.num').allTextContents(),['6','5']);
 assert.equal(await page.locator('#grades-submissions tbody tr').count(),2);
 await page.setViewportSize({width:390,height:844});
 assert.ok(await page.locator('#grades-weekly .table-wrap').evaluate(n=>n.scrollWidth<=n.clientWidth+1));
 await render(null,false);
 assert.equal(await page.locator('#grades-weekly').count(),0);
 assert.ok(await page.getByText('Sign in to view your submitted work and grades.').isVisible());
 await render(null,true,true);
 assert.equal(await page.locator('#grades-weekly').count(),0);
 assert.ok(await page.getByText('Grades could not load. Refresh to try again.').isVisible());
 assert.deepEqual(errors,[]);
 console.log('PASS: student weekly totals, course scoping, unchanged best-grade details, mobile layout, sign-in and load failure');
}finally{await browser.close()}
