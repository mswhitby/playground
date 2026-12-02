import test from 'node:test';
import assert from 'node:assert/strict';
import {studentWeeklyPoints,studentWeeklyPointsHtml} from '../public/student-weekly-points.mjs';
const row=(submitted_at,points,{course_id='computer-science-1',activity_id='challenge:repeat',scope='grader_tests',status='graded'}={})=>({
 course_id,activity_id,submitted_at,grade:{status,scope,points,possible:10}
});
const weights=rows=>Object.fromEntries(rows.map(r=>[r.week_start,r.points]));
const today='2026-11-10T15:00:00Z';
test('matches teacher weekly improvements, independent of input ordering, and retains archived activity IDs',()=>{
 const rows=[row('2026-10-28T12:00:00Z',5),row('2026-11-03T12:00:00Z',7),row('2026-11-04T12:00:00Z',3),row('2026-11-04T13:00:00Z',4,{activity_id:'lesson:archived/path'})];
 assert.deepEqual(weights(studentWeeklyPoints(rows.reverse(),today)),{'2026-11-09':0,'2026-11-02':6,'2026-10-26':5});
});
test('does not double-count equal scores, lower scores, queued/error/unverified grades or review flags',()=>{
 const rows=[row('2026-11-03T12:00:00Z',5),row('2026-11-04T12:00:00Z',5),row('2026-11-04T13:00:00Z',4),row('2026-11-09T12:00:00Z',9,{status:'queued'}),
 row('2026-11-09T12:00:00Z',10,{status:'error'}),row('2026-11-09T12:00:00Z',10,{scope:'public_examples'}),row('2026-11-09T12:00:00Z',10,{activity_id:'review:challenge:repeat'}),
 row('2026-11-09T12:00:00Z',11),row('2026-11-09T12:00:00Z',-1)];
 assert.deepEqual(weights(studentWeeklyPoints(rows,today)),{'2026-11-09':0,'2026-11-02':5});
});
test('identical IDs in different courses count separately, mixed verified scopes and fractional points work',()=>{
 const rows=[row('2026-11-03T12:00:00Z',2.55),row('2026-11-03T12:00:00Z',3.25,{course_id:'game-programming',scope:'teacher'}),row('2026-11-04T12:00:00Z',3.01,{scope:'published_tests'})];
 assert.deepEqual(weights(studentWeeklyPoints(rows,today)),{'2026-11-09':0,'2026-11-02':6.26});
 assert.deepEqual(weights(studentWeeklyPoints(rows.filter(r=>r.course_id==='computer-science-1'),today)),{'2026-11-09':0,'2026-11-02':3.01});
});
test('uses submission week in Central Time at both DST transitions',()=>{
 const rows=[row('2026-03-09T04:59:59Z',1),row('2026-03-09T05:00:00Z',2),row('2026-11-02T05:59:59Z',3),row('2026-11-02T06:00:00Z',4)];
 const result=weights(studentWeeklyPoints(rows,today));
 assert.equal(result['2026-03-02'],1);assert.equal(result['2026-03-09'],1);assert.equal(result['2026-10-26'],1);assert.equal(result['2026-11-02'],1);
});
test('empty history includes current week and gaps are zero, including across calendar years',()=>{
 assert.deepEqual(studentWeeklyPoints([],today),[{week_start:'2026-11-09',points:0}]);
 assert.deepEqual(weights(studentWeeklyPoints([row('2025-12-22T12:00:00Z',4)],'2026-01-06T15:00:00Z')),{'2026-01-05':0,'2025-12-29':0,'2025-12-22':4});
});
test('summary renders newest week first, marks current week, and does not display student or activity identifiers',()=>{
 const html=studentWeeklyPointsHtml([row('2026-11-03T12:00:00Z',7,{activity_id:'<script>private</script>'})],today);
 assert.match(html,/Weekly points/);assert.match(html,/Monday–Sunday, Central Time/);assert.match(html,/This week/);
 assert.ok(html.indexOf('Nov 9')<html.indexOf('Nov 2'));assert.match(html,/<strong>7<\/strong>/);assert.doesNotMatch(html,/private|<script>/);
});
