import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const root=dirname(fileURLToPath(import.meta.url));
const dest=resolve(process.argv[2]);
const moves={LEFT:-1,HOLD:0,RIGHT:1};
const lane=n=>Number.isInteger(n)&&n>=0&&n<=2;

// Extract the drone's actual rendered SDK coordinates, not just a predicted outcome.
// The geometry is original; the SDK 4.6.0 entity-module encodes changed properties.
function updates(view,turn){
  const newline=view.indexOf('\n');
  assert.equal(view.slice(0,newline),'KEY_FRAME '+turn);
  const json=JSON.parse(view.slice(newline+1));
  const encoded=json.frame?.entitymodule??json.entitymodule;
  assert.equal(typeof encoded,'string');
  return encoded.split('\n').filter(line=>line.startsWith('U')).flatMap(line=>line.slice(1).split(';'))
    .map(line=>{
      const [id,time,...properties]=line.trim().split(/\s+/);
      assert.equal(properties.length%2,0,'Expected property/value pairs');
      const data={};
      for(let i=0;i<properties.length;i+=2)data[properties[i]]=properties[i+1];
      return {id:Number(id),time:Number(time),data};
    });
}
const replays=[];
for(const [id,score] of [['winning',1],['unsuccessful',0]]){
  const raw=JSON.parse(await readFile(resolve(root,'target/public-replay-intermediate',id+'.json'),'utf8'));
  assert.equal(raw.agent,'Trusted C# fixture');
  assert.equal(raw.score,score);
  assert.equal(raw.gates.length,6);assert.equal(raw.commands.length,6);
  const gates=raw.gates.map(line=>{
    const [beacon,jammer]=line.trim().split(/\s+/).map(Number);
    assert.ok(lane(beacon)&&lane(jammer)&&beacon!==jammer);
    return {beacon,jammer};
  });
  const views=raw.views.filter(v=>typeof v==='string'&&v.trim());
  assert.equal(views.length,7);
  const frames=[];
  let droneId, x, y, collected=0;
  for(let t=0;t<views.length;t++){
    const changed=updates(views[t],t);
    if(t===0){
      const drones=changed.filter(u=>Number(u.data.f)===0x60a5fa);
      assert.equal(drones.length,1,'Expected only the original blue drone entity');
      droneId=drones[0].id;
    }
    const update=changed.filter(u=>u.id===droneId);
    assert.equal(update.length,1,'SDK drone updates exactly once per turn');
    assert.equal(update[0].time,1,'Expected completed keyframe');
    const {data}=update[0];
    if(data.x!==undefined)x=Number(data.x);
    if(data.y!==undefined)y=Number(data.y);
    assert.equal(x,200+240*t,'Rendered column must match turn');
    const current=(y-320)/220;
    assert.ok(lane(current),'Rendered drone lane must be on board');
    const move=t===0?null:raw.commands[t-1];
    if(t===0){assert.equal(current,1);}
    else{
      assert.ok(Object.hasOwn(moves,move));
      assert.equal(current,frames[t-1].lane+moves[move],'SDK coordinates must match recorded player decision');
      assert.notEqual(current,gates[t-1].jammer,'This fixture contains no collision');
      collected+=Number(current===gates[t-1].beacon);
    }
    frames.push({turn:t,lane:current,collected,move});
  }
  assert.equal(Number(collected>=4),raw.score,'Actual SDK score must match rendered signals');
  replays.push({id,agent:raw.agent,score:raw.score,gates,frames});
}
const starter=await readFile(resolve(root,'csharp/LearnerStarter/Bot.cs'),'utf8');
assert.ok(starter.includes('TODO:')&&starter.includes('return "HOLD";'));
const publicData={schema:1,id:'pilot-signal-relay-v1',starter,replays};
// Strict output allowlist: no SDK internals, raw logs, trusted bot source, hidden grading data, or student data.
await mkdir(dirname(dest),{recursive:true});
await writeFile(dest,JSON.stringify(publicData,null,2)+'\n');
console.log('SIGNAL RELAY PUBLIC REPLAY EXPORT PASS: '+replays.map(r=>r.id+' score='+r.score+' frames='+r.frames.length+' signals='+r.frames.at(-1).collected).join('; '));
