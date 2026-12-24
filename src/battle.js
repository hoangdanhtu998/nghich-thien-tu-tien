import {init,trace,speed} from './heritage.js';
import {art,inside,applyArt} from './van-kiep/arts.js';
import {lineages,family} from './lineages.js';
import {queue} from './cloud.js';
import {bonuses,activeBeast,reconcile,dropTreasure,rarities} from './cultivation.js';
export const realms = [
  {name:'Vân Đài', boss:'bamboo', chapter:'I', title:'Sơn môn', hp:615, hue:0x9fffe3},
  {name:'Tuyết Lĩnh', boss:'ice', chapter:'II', title:'Hàn vực', hp:1460, hue:0x93dfff},
  {name:'Xích Nham', boss:'fire', chapter:'III', title:'Hỏa ngục', hp:2990, hue:0xff9965}
];
export const roster = {
  hero:['Diệp Thanh Y','Kiếm tu','Thanh Phong Kiếm','Dẫn kiếm khí thành vòng, hóa giải phi đạn trong tầm.'],
  shade:['Dạ Khách','Du hiệp','Vô Ảnh','Áp sát rất nhanh. Lùi khỏi đường kiếm khi thấy vòng đỏ.'],
  mage:['Tử Yên','Phù sư','Tử Điện','Phóng linh cầu từ xa. Lướt ngang để thoát khỏi đường bay.'],
  brute:['Thạch Kình','Hộ pháp','Chấn Sơn','Vung vũ khí nặng, gây sát thương trên một vùng rộng.'],
  bamboo:['Trúc Ẩn','Trấn thủ Vân Đài','Lạc Diệp','Tung quạt năm lưỡi gió. Áp sát từ bên sườn khi hắn thu chiêu.'],
  ice:['Bạch Sương','Trấn thủ Tuyết Lĩnh','Băng Liên','Rải băng châm khắp vòng tròn và đóng băng vị trí vừa đứng.'],
  fire:['Xích Quân','Trấn thủ Xích Nham','Thiên Hỏa','Gọi ba cột lửa rồi bắn loạt hỏa cầu xuyên sân.']
};
// Name, area, damage multiplier and reuse delay for each discipline.
export const arts={
  hero:['Vạn kiếm',4.25,2.85,7],
  shade:['Vô Ảnh',3.45,2.54,5.5],
  mage:['Tử Điện',5.6,2.66,7.55],
  brute:['Chấn Sơn',3.64,3.62,7.95],
  bamboo:['Lạc Diệp',4.82,2.44,6.5],
  ice:['Băng Liên',4.69,2.48,7.8],
  fire:['Thiên Hỏa',4.09,3.84,9.3]
};
for(const [id,p] of Object.entries(lineages)){
  roster[id]=[p.name,p.role,p.art,p.story];
  const art=arts[p.base],u=p.seed(11);
  arts[id]=[p.art,+Math.max(3,art[1]+.48*p.seed(2)).toFixed(2),+(art[2]+u*.21).toFixed(2),+(art[3]+u*.46).toFixed(2)];
}
const key='van-kiem.vo-cuc.2';
const tau=Math.PI*2;
export const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const heading=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);
const initial=()=>({revision:1,selected:'hero',stones:55,total:0,unlocked:0,wins:[0,0,0],lv:[0,0,0],zone:0,auto:true,sound:true,last:Date.now(),started:false});
export const upgradeNames=['Kiếm ý','Hộ mạch','Tụ khí'];
export const rankNames=['Luyện Khí','Trúc Cơ','Kim Đan','Nguyên Anh','Hóa Thần','Luyện Hư'];
export const price=(i,n)=>Math.ceil([30,25,40][i]*1.38**n);
export const rate=s=>[9,18,32][s.unlocked];
export function freshRecord(){
  let data;
  try{data=JSON.parse(localStorage.getItem(key)??localStorage.getItem('van-kiem.studio.1'));}catch{}
  if(!(data?.revision===1&&realms[data.zone]&&Array.isArray(data.lv)))return initial();
  if(!Object.hasOwn(arts,data.selected))data.selected='hero';
  return data;
}
export function save(data){
  data.last=Date.now();
  if(data.path)reconcile(data.path);
  try{localStorage.setItem(key,JSON.stringify(data));queue(data);return true;}catch{return false;}
}
export function accrue(data, now=Date.now()){
  if(!data.started)return 0;
  const seconds=clamp((now-data.last)/1000,0,28800);
  const gained=Math.floor(seconds*rate(data)/60);
  if(gained){trace(data,seconds);data.stones+=gained;data.last=now;save(data);}
  return gained;
}
export function fighter(id,x,z,hp,scale=1){
  return {id,x,z,hp,max:hp,scale,yaw:0,run:0,walkTime:0,attack:null,stagger:0,cd:0,inv:0,dash:0};
}
function step(a,dx,dz){
  a.x+=dx;a.z+=dz;
  const r=Math.hypot(a.x,a.z);
  if(r>7.35){a.x*=7.35/r;a.z*=7.35/r;}
}
function turn(from,to,amount){
  return from+Math.atan2(Math.sin(to-from),Math.cos(to-from))*Math.min(1,amount);
}
export class Battle{
  constructor(data,emit){
    this.data=data;this.path=init(data);this.elapsed=0;
    this.emit=emit;
    this.time=0;
    this.reset();
  }
  get maxLife(){return Math.round((155+this.data.lv[1]*32+this.path.level*2)*(1+bonuses(this.path).life));}
  get power(){return Math.round((31+this.data.lv[0]*11+Math.floor(this.path.level*.5))*(1+bonuses(this.path).power));}
  get art(){return arts[this.hero.id];}
  get recharge(){return Math.max(2.2,this.art[3]*(1-.068*this.data.lv[2]));}
  get level(){return Math.min(5,Math.floor(this.data.lv.reduce((a,b)=>a+b,0)/4));}
  get boss(){return this.foes.find(f=>f.elite);}
  reset(){
    this.hero=fighter(this.data.selected||'hero',0,1.1,this.maxLife);
    this.hero.yaw=Math.PI;
    this.foes=[];this.shots=[];this.zones=[];
    this.wave=1;this.down=0;this.spawned=0;this.remaining=0;
    this.bossReady=false;this.fightingBoss=false;
    this.cooldowns={dash:0,storm:0};this.spellCd=0;this.queuedSpell=null;
    this.manual=0;this.queue=null;this.combo=0;this.beastCd=0;
    this.seed=37+this.data.zone*120;this.ended='';this.wait=.28;
  }
  rng(){
    this.seed=Math.imul(1664525,this.seed)+1013904223>>>0;
    return this.seed/4294967296;
  }
  upgrade(i){
    const n=this.data.lv[i],cost=price(i,n);
    if((i===2&&n>=9)||this.data.stones<cost)return;
    const before=this.level;
    this.data.stones-=cost;
    this.data.lv[i]++;
    if(i===1){this.hero.max=this.maxLife;this.hero.hp+=32;}
    this.emit('upgrade',{text:this.level>before?'Đột phá · '+rankNames[this.level]:upgradeNames[i]+'  +1'});
    save(this.data);
  }
  newWave(){
    this.remaining=3+this.wave+this.data.zone;
    this.spawned=0;this.down=0;this.wait=0;
    this.nextEnemy=0;
    this.emit('note',{text:this.bossReady?'Tiếp tục tu luyện':'Đợt '+this.wave+' / 3'});
  }
  summon(){
    if(!this.bossReady||this.fightingBoss||this.ended)return;
    const realm=realms[this.data.zone];
    this.foes=[];this.shots=[];this.zones=[];
    this.fightingBoss=true;this.bossReady=false;this.wait=0;
    this.hero.x=0;this.hero.z=2.7;this.hero.hp=this.maxLife;this.hero.attack=null;
    this.hero.inv=.65;this.hero.yaw=Math.PI;this.hero.dash=0;
    this.cooldowns.dash=0;this.cooldowns.storm=0;this.spellCd=0;this.queuedSpell=null;
    const foe=fighter(realm.boss,0,-3,realm.hp,1.33);
    foe.elite=true;foe.cd=1.15;foe.cycle=0;
    this.foes.push(foe);
    this.emit('summon',foe);
  }
  spawn(){
    const stage=this.data.zone;
    const id=['shade','brute','mage','shade','mage','brute','shade','mage'][this.spawned];
    const angle=(this.spawned*2.4+this.wave*.61)+this.rng()*.4;
    const strength=1+stage*.84+this.wave*.07;
    const hp=Math.floor(({shade:57,brute:94,mage:55})[id]*strength);
    const foe=fighter(id,6.35*Math.sin(angle),6.35*Math.cos(angle),hp,id==='brute'?1.1:.99);
    foe.yaw=heading(foe,this.hero);foe.cd=.65+this.rng()*.65;
    this.foes.push(foe);this.spawned++;this.nextEnemy=1.18;
  }
  closest(){
    const p=this.hero;
    return this.foes.reduce((a,b)=>!a||distance(p,b)<distance(p,a)?b:a,null);
  }
  strike(kind,angle){
    const p=this.hero;
    if(this.ended||p.hp<=0)return;
    if(kind==='dash'){
      if(this.cooldowns.dash>0)return;
      this.cooldowns.dash=1.7;p.inv=.34;p.dash=.19;
      p.dir=angle??p.yaw;p.attack=null;
      this.emit('dash',p);return;
    }
    if(p.dash>0||p.attack||this.cooldowns[kind]>0)return;
    if(kind==='storm')this.cooldowns.storm=this.recharge;
    const nearest=this.closest();
    p.yaw=angle??(nearest?heading(p,nearest):p.yaw);
    p.attack={kind,age:0,duration:kind==='storm'?.94:.56,landed:false};
  }
  cast(slot){
    if(this.spellCd>0||this.ended||this.hero.dash>0)return;
    const id=this.path.arts[slot];if(!Number.isInteger(id))return;
    const a=art(this.path.school,id);
    if(a.level>this.path.level)return;
    if(this.path.qi<6){this.emit('note',{text:'Chưa đủ 6 linh lực'});return;}
    this.path.qi-=6;this.spellCd=a.cd;this.manual=.52;
    const p=this.hero,e=this.closest();
    if(e)p.yaw=heading(p,e)+(a.i===7?Math.PI:a.i===4?.62:0);
    p.attack={age:0,duration:.67,kind:'school',spell:a,landed:false};
  }
  detonate(){
    const p=this.hero,pt=p.puppet;if(!pt||pt.end<1000*this.time)return;
    p.puppet=null;
    this.emit('burst',{...pt,r:1.32});
    for(const foe of this.foes)if(distance(foe,pt)<=3)this.damage(foe,Math.ceil(this.power*1.8));
    this.foes=this.foes.filter(e=>e.hp>0);
  }
  land(){
    const a=this.hero.attack.spell;
    if(a){
      const p=this.hero;
      this.emit('spell',{x:p.x,z:p.z,yaw:p.yaw,a});
      for(const foe of this.foes){
        if(!inside(a,foe.x-p.x,foe.z-p.z,p.yaw))continue;
        const dmg=applyArt(a,p,foe,1000*this.time,(e,x,z,t)=>step(e,x*t,z*t));
        this.damage(foe,Math.ceil(this.power*dmg/14));
      }
      this.foes=this.foes.filter(e=>e.hp>0);return;
    }
    const p=this.hero;
    const storm=p.attack.kind==='storm';
    this.emit(storm?'storm':'slash',storm?{...p,r:this.art[1]}:p);
    if(storm){
      p.inv=.37;
      this.shots=this.shots.filter(s=>distance(s,p)>this.art[1]);
      if(family(p.id)==='bamboo')p.hp=Math.min(this.maxLife,p.hp+Math.ceil(.06*this.maxLife));
    }
    for(const foe of this.foes){
      const dist=distance(p,foe);
      const alignment=Math.cos(heading(p,foe)-p.yaw);
      if(storm?dist>this.art[1]:dist>2.15*foe.scale||alignment<.15)continue;
      let amount=Math.ceil(this.power*(storm?this.art[2]:1)*(1+.055*this.level));
      if(!storm&&++this.combo%4===0)amount=Math.round(amount*1.65);
      if(storm&&family(p.id)==='ice')foe.freeze=foe.elite?.57:1.27;
      if(p.beast>1000*this.time)amount=Math.ceil(amount*1.35);
      this.damage(foe,amount);
    }
    this.foes=this.foes.filter(e=>e.hp>0);
  }
  damage(foe,amount){
      if(foe.hp<=0||this.ended)return;
      foe.hp-=amount;foe.stagger=.15;
      this.emit('hit',{...foe,amount});
      if(foe.hp>0)return;
      this.path.xp+=foe.elite?55:6+this.data.zone;
      if(this.data.total%3===0)this.path.herbs+=this.path.school===5?2:1;
      const reward=foe.elite?125+125*this.data.zone:6+this.data.zone*4+(foe.id==='brute'?3:0);
      this.data.stones+=reward;this.data.total++;this.down++;
      this.emit('down',{...foe,reward});
      // Trấn thủ luôn rơi pháp bảo; yêu thú thường rơi hiếm.
      if(foe.elite||Math.random()<.04){
        const t=dropTreasure(this.path,this.data.zone);
        if(t)this.emit('note',{text:'Nhặt được '+rarities[t.rarity].name+' · '+t.name});
      }
      if(foe.elite){
        this.data.wins[this.data.zone]++;
        this.data.unlocked=Math.min(2,Math.max(this.data.unlocked,this.data.zone+1));
        this.ended='win';save(this.data);
      }
  }
  hurt(n){
    const p=this.hero;
    if(p.inv>0||this.ended)return;
    if(p.shield>1000*this.time)n=Math.ceil(n*.65);
    if(this.path.school===2)n=Math.ceil(n*.8);
    p.hp=Math.max(0,p.hp-n);p.inv=.42;p.stagger=.16;
    this.emit('wound',{...p,amount:n});
    if(p.hp>0)return;
    if(this.fightingBoss||!this.data.auto){this.ended='lost';save(this.data);return;}
    p.x=0;p.z=0;p.hp=this.maxLife;p.inv=2;
    this.shots=[];this.zones=[];this.emit('note',{text:'Hồi phục tại trận'});
  }
  startEnemy(e){
    const p=this.hero;
    e.yaw=heading(e,p);
    const period=e.elite?1.37:e.id==='brute'?1.52:1.15;
    e.attack={age:0,duration:period,landed:false};
    const fire=(x,z,r,wait,n)=>this.zones.push({x,z,r,wait,life:wait,n:Math.ceil(n*(e.weaken||1))});
    const stage=this.data.zone;
    e.weaken=e.charm>1000*this.time?.7:1;
    if(e.elite){
      e.cycle++;
      if(e.cycle%2===0||stage===2){
        fire(p.x,p.z,1.68,.95,32+stage*8);
        if(stage===2)for(let i of [-1,1])fire(p.x+Math.cos(e.yaw)*2.55*i,p.z-Math.sin(e.yaw)*2.55*i,1.39,1.17,37);
      }
    }else if(e.id!=='mage'){
      fire(e.x+Math.sin(e.yaw)*.85,e.z+Math.cos(e.yaw)*.85,e.id==='brute'?1.55:1.04,period*.42,(e.id==='brute'?17:11)+stage*4);
    }
  }
  release(e){
    const stage=this.data.zone;
    if(!e.elite&&e.id!=='mage'){this.emit('slash',e);return;}
    const n=e.elite?[5,12,16][stage]:1;
    for(let i=0;i<n;i++){
      const a=e.yaw+(n<=5?(i-(n-1)/2)*.28:i*tau/n);
      const speed=e.elite?4.2+stage*.6:3.7;
      this.shots.push({id:e.id,x:e.x,z:e.z,vx:Math.sin(a)*speed,vz:Math.cos(a)*speed,n:Math.ceil(((e.elite?19:12)+stage*5)*(e.weaken||1))});
    }
    this.emit('bolt',e);
  }
  updateActor(a,dt){
    for(const k of ['inv','stagger','cd','dash'])a[k]=Math.max(0,a[k]-dt);
    a.run=Math.max(0,a.run-dt*7);
    if(a.attack){
      const f=a.attack;
      f.age+=dt;
      if(!f.landed&&f.age>=f.duration*.42){
        f.landed=true;
        if(a===this.hero)this.land();else this.release(a);
      }
      if(f.age>=f.duration)a.attack=null;
    }
  }
  updateHero(dt,input){
    const p=this.hero;
    this.updateActor(p,dt);
    for(const k of ['dash','storm'])this.cooldowns[k]=Math.max(0,this.cooldowns[k]-dt);
    this.manual-=dt;this.spellCd=Math.max(0,this.spellCd-dt);
    const target=this.closest();
    let dx=input.x,dz=input.z;
    if(dx||dz)this.manual=.85;
    if(this.data.auto&&this.manual<=0&&target){
      const threat=this.zones.find(q=>q.wait<.38&&distance(p,q)<q.r+.15);
      const shot=this.shots.find(s=>distance(p,s)<1.16);
      const a=heading(p,target),gap=distance(p,target);
      if(!p.attack)p.yaw=turn(p.yaw,a,dt*18);
      if((threat||shot)&&this.cooldowns.dash<=0){
        const away=threat?heading(threat,p):Math.atan2(shot.vx,shot.vz)+Math.PI/2;
        this.strike('dash',away);
      }else if(gap>1.53){
        dx=Math.sin(a);dz=Math.cos(a);
      }
      if(gap<this.art[1]-.37&&(this.fightingBoss||this.foes.length>1))this.strike('storm');
      if(gap<1.99)this.strike('cut');
    }
    if(p.dash>0){
      step(p,Math.sin(p.dir)*dt*14.3,Math.cos(p.dir)*dt*14.3);
    }else if(dx||dz){
      const velocity=(p.attack?1.35:4.25)*speed[this.path.ride]*(this.path.school===4?1.18:this.path.school===2?.88:1)*((p.fast>this.time*1000||p.beast>this.time*1000)?1.32:1);
      const length=Math.max(1,Math.hypot(dx,dz));
      step(p,dx/length*velocity*dt,dz/length*velocity*dt);
      if(!p.attack)p.yaw=turn(p.yaw,Math.atan2(dx,dz),dt*19);
      p.run=1;p.walkTime+=dt;
    }
  }
  tick(dt,input){
    if(this.ended)return;
    this.time+=dt;this.elapsed+=dt;
    if(this.elapsed>=1){trace(this.data,this.elapsed,this.hero);this.elapsed=0;}
    if(this.hero.puppet?.end<1000*this.time)this.hero.puppet=null;
    this.updateHero(dt,input);
    if(this.ended)return;
    const p=this.hero;
    // Linh thú tự đánh kẻ địch gần nhất theo chu kỳ.
    const beast=activeBeast(this.path);
    if(beast&&this.foes.length){
      this.beastCd-=dt;
      if(this.beastCd<=0){
        this.beastCd=beast.period;
        const t=this.closest();
        if(t&&distance(p,t)<=beast.range)this.damage(t,Math.ceil(this.power*beast.hit));
      }
    }
    if(!this.fightingBoss){
      if(this.wait>0){
        this.wait-=dt;
        if(this.wait<=0)this.newWave();
      }else if(this.spawned<this.remaining){
        this.nextEnemy-=dt;
        if(this.nextEnemy<=0&&this.foes.length<4)this.spawn();
      }else if(!this.foes.length){
        p.hp=Math.min(this.maxLife,p.hp+this.maxLife*.3);
        if(this.wave<3)this.wave++;
        else if(!this.bossReady){
          this.bossReady=true;this.emit('note',{text:'Trấn thủ đã xuất hiện'});
        }
        this.wait=1.95;
      }
    }
    for(const e of this.foes){
      if(e.burn>this.time*1000&&e.tick<=this.time*1000){e.tick+=1000;this.damage(e,2);if(e.hp<=0)continue;}
      if(e.freeze>0){e.freeze-=dt;e.run=0;continue;}
      this.updateActor(e,dt);
      if(e.attack)continue;
      const a=heading(e,p),gap=distance(e,p);
      e.yaw=turn(e.yaw,a,dt*11);
      const stop=e.id==='mage'?4.6:e.elite?1.94:1.24;
      if(gap>stop&&!(e.bind>this.time*1000)){
        const v=(e.id==='shade'?2.53:e.elite?2.29:1.72)*(e.slow>this.time*1000?.5:1);
        step(e,Math.sin(a)*dt*v,Math.cos(a)*dt*v);e.run=1;e.walkTime+=dt;
      }
      if(e.cd<=0&&!(e.silence>this.time*1000)&&(gap<stop+.28||e.elite)){
        this.startEnemy(e);e.cd=e.elite?(e.hp<e.max*.4?1.55:2.05):2.28;
      }
    }
    this.foes=this.foes.filter(e=>e.hp>0);
    const all=[p,...this.foes];
    for(let i=1;i<all.length;i++)for(let j=0;j<i;j++){
      const a=all[i],b=all[j],gap=distance(a,b),r=.4*(a.scale+b.scale);
      if(gap>=r)continue;
      const angle=heading(b,a);
      step(a,Math.sin(angle)*(r-gap),Math.cos(angle)*(r-gap));
    }
    for(const q of this.zones){
      q.wait-=dt;
      if(q.wait<=0){if(distance(p,q)<q.r)this.hurt(q.n);this.emit('burst',q);}
    }
    for(const s of this.shots){
      s.x+=s.vx*dt;s.z+=s.vz*dt;
      if(distance(p,s)<.44){this.hurt(s.n);s.spent=true;}
    }
    this.shots=this.shots.filter(s=>!s.spent&&Math.hypot(s.x,s.z)<9);
    this.zones=this.zones.filter(q=>q.wait>0);
  }
}
