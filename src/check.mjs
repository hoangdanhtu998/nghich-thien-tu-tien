import {chromium} from 'playwright';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {strict as assert} from 'node:assert';
const browser=await chromium.launch({executablePath:process.env.ASTRA_CHROME,headless:true,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const path=pathToFileURL(resolve('../Nghich-Thien-Tu-Tien.html')).href;
const errs=[];
try{
const page=await browser.newPage({viewport:{width:1240,height:775},offline:true});
page.setDefaultTimeout(75000);
page.on('console',e=>{if(e.type()==='error'){console.log(e.text().slice(0,1600));errs.push(e.text())}});
page.on('pageerror',e=>{console.log(e.stack?.slice(0,1200));errs.push(e.message)});
await page.addInitScript(()=>{
  let fn,now=performance.now();
  window.clips=[];
  window.Audio=class extends Audio{constructor(url){super(url);clips.push(this);}};
  window.requestAnimationFrame=callback=>{fn=callback;return 1;};
  window.frame=(dt=16)=>{now=Math.max(performance.now(),now+dt);fn(now);};
});
await page.goto(path+'?inspect=1');
async function open(id,render=true,dt=16){
 await page.evaluate(([id,render,dt])=>{if(id)document.querySelector(id).click();if(render)frame(dt);},[id,render,dt]);
}
async function snap(name){
 const res=await page.evaluate(()=>{const {view,battle:b,screen}=inspection;return [screen(),b.wave,b.foes.length,view.renderer.info.render.triangles];});
 await page.screenshot({path:'renders/'+name+'.jpg',quality:96});
 console.log(name,res);
}
await open();await snap('vk-home');
await open('#gallery');await open('#face');await snap('vk-face');
if(process.argv.includes('--fast')){await browser.close();process.exit(errs.length?1:0)}
await open('#next');await snap('vk-shade');
await open('#prev',false);await open('#perform',false);
await open(null,true,220);await open(null,true,223);await snap('vk-strike');
await open('#back',false);await open('#go',false);await open('#confirmCreate',false);
await page.evaluate(()=>{const b=inspection.battle;for(let i=0;i<185;i++)b.tick(1/60,{x:0,z:0});frame()});
await snap('vk-fight');
const sound=await page.evaluate(()=>clips.map(clip=>[clip.readyState,clip.duration,clip.currentTime]));
console.log('media',sound);
assert.equal(sound.length,7);assert.ok(sound.every(c=>c[0]>=2&&c[1]>0));
await open('#auto',false);
assert.equal(await page.evaluate(()=>inspection.data.auto),false);
await page.keyboard.press('u');await open('.item',false);
assert.equal(await page.evaluate(()=>inspection.data.lv[0]),1);
await open('#dismiss',false);await open('#auto',false);
console.log(await page.evaluate(()=>{const b=inspection.battle;
for(let i=0;i<18000&&!b.bossReady;i++)b.tick(1/60,{x:0,z:0});frame();
return [b.bossReady,b.time,inspection.data.total,inspection.data.stones];
}));
await open('#boss');await snap('vk-guardian');
await page.evaluate(()=>{const b=inspection.battle;
for(let j=0;j<100&&!b.cooldowns.storm;j++)b.tick(1/60,{x:0,z:0});
for(let j=0;j<36;j++)b.tick(1/60,{x:0,z:0});
inspection.view.cam.yaw=1.14;frame();});await snap('vk-storm');
await page.keyboard.press('c');await open();await snap('vk-wide');
await page.keyboard.press('Escape');await open('#content button:last-child',false);
await page.setViewportSize({width:360,height:780});
await page.waitForTimeout(180);await open();await snap('vk-phone');
await page.reload();await open();
assert.equal(await page.evaluate(()=>inspection.data.lv[0]),1);
console.log('save restored',await page.evaluate(()=>[inspection.data.stones,inspection.data.total,inspection.data.started]));
await open('#gallery',false);await open('#prev');await snap('vk-phone-book');
await open('#choose');
assert.equal(await page.evaluate(()=>inspection.battle.hero.id),'dt23');
await snap('vk-phone-game');
await page.setViewportSize({width:1120,height:700});await page.waitForTimeout(200);
await page.evaluate(()=>{const b=inspection.battle;inspection.data.zone=2;b.reset();b.bossReady=true;b.summon();inspection.view.cam.yaw=-1.13;frame()});
await snap('vk-volcano');
await page.evaluate(()=>{const b=inspection.battle;inspection.data.zone=1;inspection.data.selected='hero';b.reset();b.bossReady=true;b.summon();inspection.view.cam.yaw=-.84;frame()});
await snap('vk-snow');
await page.keyboard.press('b');await snap('vk-dao');await open('.daoTabs button:nth-child(2)',false);await snap('vk-book');await open('#dismiss',false);
await page.evaluate(()=>{const b=inspection.battle;b.reset();b.hero.attack=null;b.foes=[];b.path.school=1;});
await page.keyboard.press('Digit1');
await page.evaluate(()=>{const b=inspection.battle;for(let i=0;i<20;i++)b.tick(1/60,{x:0,z:0});frame()});
assert.ok(await page.evaluate(()=>inspection.battle.spellCd>0));
for(let i=1;i<=4;i++){await page.keyboard.press('m');await open();await snap('vk-ride'+i);}
assert.equal(errs.length,0);
}finally{await browser.close()}
