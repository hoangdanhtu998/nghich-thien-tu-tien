import {art} from './van-kiep/arts.js';
import {practice,duration,requirement} from './van-kiep/realms.js';
import {advanceKarma,initKarma,chooseKarma,eventById} from './van-kiep/karma.js';
import {initCultivation,xpRate} from './cultivation.js';
export const mounts=['','sword','white_tiger','flame_tiger','dragon'];
export const steeds=['Đi bộ','Cửu Tiêu Tiên Kiếm','Bạch Hổ','Huyết Diễm Hổ','Thanh Long'];
export const speed=[1,1.42,1.32,1.38,1.48];
const limit=(x,max=1e9)=>Math.min(max,Math.max(0,Number.isFinite(+x)?Math.floor(+x):0));
export function init(data){
  const state=data.path??={};
  state.level=limit(state.level,199);state.school=limit(state.school,5);
  state.arts=[0,1,2].map(i=>{
    const v=limit(state.arts?.[i]??i,169);
    return art(state.school,v).level<=state.level?v:i;
  });
  state.ride=limit(state.ride,4);
  for(const k of ['practice','xp','herbs','pills'])state[k]=limit(state[k]??(k==='pills'?2:0));
  state.hp=155;state.qi=limit(state.qi??60,60+state.level*18);
  state.coins=data.stones;initKarma(state);
  initCultivation(state);
  return state;
}
export function trace(data,seconds,player,option){
  const state=data.path||init(data);
  const limits={hp:player?.max||155,qi:60+state.level*18};
  state.hp=player?.hp??limits.hp;
  state.coins=data.stones;
  if(seconds>0){
    practice(state,seconds);
    state.xp+=seconds*(state.school===5?.36:.43)*xpRate(state);
    state.qi=Math.min(limits.qi,state.qi+seconds*(state.school===3?3:2));
  }
  const logs=advanceKarma(state,seconds,limits);
  if(option!=null&&state.karma.pending)chooseKarma(state,option,limits);
  if(player)player.hp=state.hp;
  data.stones=state.coins;
  return logs;
}
export function transcend(data){
 const state=data.path;
 if(state.level>=199||state.xp<requirement(state.level)||state.practice<duration(state.level))return false;
 state.xp-=requirement(state.level);state.practice=0;state.level++;state.qi=60+state.level*18;
 return true;
}
export function readProgress(raw){
 const obj=JSON.parse(raw),s=obj?.save??obj;
 if(!s||typeof s!=='object'||!Number.isInteger(s.level)||s.level<0||s.level>199||!Number.isFinite(s.coins)||!Number.isFinite(s.xp))throw Error('Cần tệp JSON tiến độ Vạn Kiếp có level, coins và xp.');
 const d={stones:limit(s.coins),total:limit(s.kills),path:{}};
 for(const k of ['school','level','practice','pills','herbs','qi','xp'])d.path[k]=limit(s[k]);
 d.path.arts=Array.isArray(s.arts)?s.arts.slice(0,3):[0,1,2];
 const knownMount=mounts.indexOf(s.mountId??s.mount);
 d.path.ride=Math.max(0,knownMount);
 init(d);
 d.path.worldAge=limit(s.worldAge,1e7)||1;
 const k=s.karma;
 if(k&&typeof k==='object'){
   d.path.karma.merit=limit(k.merit);d.path.karma.debt=limit(k.debt);
   d.path.karma.next=d.path.worldAge+1.5;
   if(Array.isArray(k.seen))d.path.karma.seen=k.seen.filter(id=>eventById(id)).slice(0,64);
   if(Array.isArray(k.marks))d.path.karma.marks=k.marks.filter(x=>typeof x==='string'&&/^[a-z-]{1,40}$/.test(x)).slice(0,64);
 }
 return d;
}
