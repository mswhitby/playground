import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {spawnSync} from 'node:child_process';

const [data,react,upstream]=process.argv.slice(2).map(x=>resolve(x));
const original=JSON.parse(readFileSync(resolve(data,'course.json'),'utf8'));
const pilot=JSON.parse(readFileSync(resolve(data,'external-practice.json'),'utf8'));
assert.equal(original.lessons.length,40);
assert.equal(original.challenges.length,24);
assert.equal(pilot.activities.length,8);
assert.equal(pilot.activities.filter(x=>x.kind==='lesson').length,7);
assert.equal(pilot.activities.filter(x=>x.kind==='challenge').length,1);
const ids=new Set([...original.lessons,...original.challenges].map(x=>x.id));
const {buildPublicChecks}=await import(pathToFileURL(resolve(react,'src/lib/publicPythonChecks.js')));
const {externalPracticeActivities}=await import(pathToFileURL(resolve(react,'src/lib/externalContent.js')));
assert.equal(externalPracticeActivities(pilot).length,8);
let total=0;
function runChecks(code,cases){
  const result=spawnSync('python3',['-c',buildPublicChecks({mode:'function',cases},code)],{encoding:'utf8',timeout:10000});
  assert.equal(result.status,0,result.stderr);
  const line=result.stdout.split('\n').find(x=>x.startsWith('PUBLIC_CHECK_RESULTS='));
  assert.ok(line,result.stdout);
  const checks=JSON.parse(line.slice('PUBLIC_CHECK_RESULTS='.length));
  assert.equal(checks.length,cases.length);
  return checks;
}
for(const activity of pilot.activities){
  assert.ok(!ids.has(activity.id));ids.add(activity.id);
  assert.equal(activity.practiceOnly,true);assert.equal(activity.points,0);
  assert.equal(activity.source.license,'MIT');
  assert.match(activity.source.licenseText,/Copyright \(c\) 2021 Exercism/);
  assert.match(activity.source.licenseText,/permission notice shall be included/);
  assert.equal(activity.source.revision,'479f11b44b02337b0413e805b948491c2179615a');
  assert.ok(activity.learningResources.length);
  const reference=readFileSync(resolve(upstream,'exercises',activity.kind==='lesson'?'concept':'practice',activity.source.id,'.meta',activity.kind==='lesson'?'exemplar.py':'example.py'),'utf8');
  const good=runChecks(reference,activity.cases);
  assert.ok(good.every(row=>row.ok),activity.id+': '+JSON.stringify(good));
  const starter=runChecks(activity.starter,activity.cases);
  assert.ok(starter.some(row=>!row.ok),activity.id+' starter must not pass all checks');
  total+=good.length;
}
console.log('8 pilot activities / '+total+' public cases verified through the React checker with CPython; original 40 lessons and 24 challenges intact.');
