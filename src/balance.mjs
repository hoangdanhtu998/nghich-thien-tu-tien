import {strict as assert} from 'node:assert';
import {Battle,roster,freshRecord,accrue,rate} from './battle.js';
import {makeFighter} from './characters.js';
import * as T from 'three';
const input={x:0,z:0};
for(const id of Object.keys(roster)){
 const m=makeFighter(id);
 const sword=m.root.getObjectByName('Blade socket');
 let bottom=99,top=0;
 for(let frame=0;frame<=60;frame++){
   m.pose(frame/60,0,frame/60);
   const b=new T.Box3().setFromObject(m.root,true);
   assert.ok(Number.isFinite(b.min.y)&&Math.abs(b.min.y)<.065);
   bottom=Math.min(bottom,b.min.y);top=Math.max(top,b.max.y);
   assert.ok(sword.localToWorld(new T.Vector3(0,.98,0)).y>0);
 }
 const log=[];
 for(let zone=0;zone<3;zone++){
   const d={...freshRecord(),started:true,zone,selected:id,lv:[[0,0,0],[5,3,2],[10,7,6]][zone]};
   const b=new Battle(d,()=>{});
   assert.equal(b.hero.id,id);
   for(let i=0;i<60*180&&!b.bossReady;i++)b.tick(1/60,input);
   assert.ok(b.bossReady);
   assert.equal(d.total,15+3*zone);
   b.summon();assert.equal(b.boss.id,['bamboo','ice','fire'][zone]);
   for(let i=0;i<60*120&&!b.ended;i++)b.tick(1/60,input);
   assert.ok(b.ended);
   log.push(Math.ceil(b.time)+'s '+b.ended);
   d.last=0;
   assert.equal(accrue(d,36000000),rate(d)*480);
 }
 console.log(id,Math.round(bottom*1000),Math.round(top*1000),log);
 m.dispose();
}
const b=new Battle({...freshRecord(),auto:false},()=>{});
b.strike('dash');assert.ok(b.hero.inv>0);
for(let i=0;i<60;i++)b.tick(1/60,input);
assert.equal(b.hero.dash,0);b.strike('storm');assert.ok(b.cooldowns.storm>0);
for(let i=0;i<60*100;i++)b.tick(1/60,input);
assert.equal(b.ended,'lost');
console.log('Manual, defeat, motion and offline checks passed.');
