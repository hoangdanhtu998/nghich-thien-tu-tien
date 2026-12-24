import {strict as assert} from 'node:assert';
import {readProgress,trace,transcend} from './heritage.js';
import {duration,requirement} from './van-kiep/realms.js';
import {art,applyArt,inside} from './van-kiep/arts.js';
import {phrase,press} from './van-kiep/combo.js';
import {Battle,freshRecord,fighter,roster} from './battle.js';
assert.equal(Object.keys(roster).length,50);
const sample=readProgress(JSON.stringify({save:{level:28,coins:111,xp:222,herbs:13,pills:2,school:3,arts:[10,11,12],kills:15,unrelated:'not imported'}}));
assert.equal(sample.path.school,3);assert.equal(sample.stones,111);assert.equal(sample.total,15);assert.ok(!sample.path.unrelated);
assert.throws(()=>readProgress('{}'));
const s=sample.path;
s.practice=duration(s.level);s.xp=requirement(s.level);assert.ok(transcend(sample));assert.equal(s.level,29);
trace(sample,2850);assert.ok(s.karma.pending);trace(sample,0,null,0);assert.equal(s.karma.history.length,1);
trace(sample,1800*20);assert.ok(s.karma.history.length>=2);
const seqs=new Set();
for(let i=0;i<6;i++){
  const b=new Battle(freshRecord(),()=>{});b.path.school=i;
  b.foes=[fighter('brute',0,2.18,950)];
  b.cast(0);
  for(let k=0;k<18;k++)b.tick(1/60,{x:0,z:0});
  assert.ok(b.foes[0].hp<950&&b.spellCd>0);
  for(let j=0;j<170;j++){
    const a=art(i,j),p=phrase(i,j);seqs.add(p);
    const f=fighter('hero',0,0,100),t=fighter('brute',0,1,400);
    assert.ok(Number.isFinite(applyArt(a,f,t,1000,()=>{})));
    assert.ok(typeof inside(a,0,1,0)==='boolean');
    let n=0,id;
    for(const k of p)id=press(f,k,1000+(n++)*125,i,[j],199);
    assert.equal(id,j);
  }
}
console.log('50 identities. 1020 arts and chains tested. Import, progression, fate and 6 schools OK.',seqs.size);
