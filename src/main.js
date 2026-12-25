import {creator} from './creator.js';
import {dao} from './dao.js';
import {family,lineages} from './lineages.js';
import {art} from './van-kiep/arts.js';
import {press} from './van-kiep/combo.js';
import {stage} from './stage.js';
import {Battle,freshRecord,accrue,save,realms,rankNames,roster,arts,rate,price,upgradeNames,clamp} from './battle.js';
import {soundscape} from './sound.js';
import {register,login,logout,session,fetchSave,queue,flush,SAVE_KEY} from './cloud.js';
import {LEVELS,getLevel,getLevelKey,setLevelKey,getCustom,setCustom,getFpsCap,setFpsCap,getShowFps,setShowFps} from './quality.js';

const $=id=>document.getElementById(id);
const query=new URLSearchParams(location.search);
const proof=query.get('ui')==='0'||query.has('t');
const pass=['wire','clay'].includes(query.get('pass'))?query.get('pass'):'final';
const soundtrack=soundscape(),users=Object.keys(roster);
const data=proof?{...freshRecord(),zone:clamp(Math.floor(Number(query.get('zone'))||0),0,2)}:freshRecord();
const away=proof?0:accrue(data);
let screen='home',dialog='',profile=0,clock=0,actionStart=-10;
let noticeUntil=0,previous=0,accumulator=0,lastSaved=0;
const held=new Set(),stick={x:0,z:0};
const view=stage($('scene'),pass,proof),{cam}=view;
const labels=[],damage=[];
const number=value=>value.toLocaleString('vi-VN');
function message(text){
  $('notice').hidden=false;$('notice').textContent=text;
  noticeUntil=performance.now()+2500;
}
function cue(kind,source){
  if(kind==='upgrade'||kind==='note'&&!source.text.startsWith('Đợt '))message(source.text);
  if(kind==='summon')$('notice').hidden=true;
  if(kind==='hit'||kind==='wound'){
    const tag=document.createElement('div');tag.className='number';
    tag.textContent=(kind==='wound'?'−':'')+source.amount;
    if(kind==='wound')tag.style.color='#ff997c';
    $('tags').append(tag);damage.push({tag,x:source.x,z:source.z,start:battle.time});
  }
  view.fx.event(kind,source,battle.time);
  if(data.sound)soundtrack.play(kind==='spell'?'bolt':kind);
}
const battle=new Battle(data,cue);
const maker=creator({data,view,show,start,message,perform(){actionStart=clock;view.fx.clear();cam.inspectZoom=1.14;}});
if(!proof)maker.restore();
const legacy=dao({battle,data,modal,choice,close,hud,message,start,sync});
$('schoolMenu').onclick=legacy.show;
$('inherit').onclick=legacy.inherit;
$('puppet').onclick=()=>battle.detonate();
for(const i of [0,1,2])$('skill'+i).onclick=()=>battle.cast(i);
for(const [i,id] of users.entries())$('library').add(new Option(String(i+1).padStart(2,'0')+' · '+roster[id][0],id));
$('library').onchange=e=>select(e.target.selectedIndex);
function resetLabels(){
  $('tags').replaceChildren();damage.length=0;labels.length=0;
}
function renderLabels(){
  while(labels.length<battle.foes.length){
    const tag=document.createElement('div');
    tag.className='tag';tag.append(document.createElement('i'));
    $('tags').append(tag);labels.push(tag);
  }
  labels.forEach((tag,i)=>{
    const f=battle.foes[i];
    if(!f||f.elite){tag.hidden=true;return;}
    const p=view.project(f.x,f.scale*2.12,f.z);
    tag.hidden=!p.visible;tag.style.transform='translate('+(p.x-25)+'px,'+p.y+'px)';
    tag.firstChild.style.width=f.hp/f.max*100+'%';
  });
  for(let i=damage.length-1;i>=0;i--){
    const d=damage[i],age=battle.time-d.start;
    if(age>.68){d.tag.remove();damage.splice(i,1);continue;}
    const p=view.project(d.x,1.85+age,d.z);
    d.tag.hidden=!p.visible;d.tag.style.opacity=1-age;
    d.tag.style.transform='translate('+p.x+'px,'+p.y+'px)';
  }
}
function hud(){
  const region=realms[data.zone],leader=battle.boss;
  const life=battle.hero.hp;
  const s=battle.path;
  $('schoolMenu').textContent=(s.karma.pending?'Kỳ ngộ':'Đạo đồ')+' · '+Math.floor(s.qi);
  $('puppet').hidden=!battle.hero.puppet;
  for(let i=0;i<3;i++){
    const b=$('skill'+i);
    b.disabled=battle.spellCd>0||s.qi<6;
    b.textContent=battle.spellCd>0?battle.spellCd.toFixed(1):String(i+1);
    if(b.dataset.identity!==s.school+'-'+s.arts[i]){
      b.dataset.identity=s.school+'-'+s.arts[i];b.title=art(s.school,s.arts[i]).name;
    }
  }
  $('rank').textContent=rankNames[battle.level];
  $('storm').querySelector('span').textContent=battle.art[0];
  $('life').textContent=Math.ceil(life)+' / '+battle.maxLife;
  $('health').style.width=100*life/battle.maxLife+'%';
  $('exp').textContent='Hạ '+number(data.total);
  $('reward').textContent='◈ '+number(data.stones);
  $('chapter').textContent='ẢI '+region.chapter+' · '+region.title;
  $('place').textContent=leader?roster[leader.id][0]:region.name;
  $('wave').textContent=leader?'Trấn thủ':battle.bossReady?'Đang luyện lại':'Đợt '+battle.wave+' / 3';
  $('bossbar').hidden=!leader;
  if(leader)$('bossbar').firstChild.style.width=leader.hp/leader.max*100+'%';
  $('boss').hidden=!battle.bossReady;
  $('auto').setAttribute('aria-pressed',data.auto);
  $('auto').textContent=data.auto?'Tự chiến · Bật':'Tự chiến · Tắt';
  const canBuy=data.lv.some((n,i)=>(i!==2||n<9)&&data.stones>=price(i,n));
  $('upgrade').textContent='Tu luyện'+(canBuy?' ↑':'');
  for(const id of ['dash','storm']){
    const left=battle.cooldowns[id];
    $(id).querySelector('em').textContent=left>0?left.toFixed(1):'';
  }
}
function sync(){
  for(const name of ['home','combat','codex','creator'])$(name).hidden=screen!==name;
  $('shade').hidden=screen==='combat';
  $('camera').hidden=$('menu').hidden=screen!=='combat';
  $('sound').textContent=data.sound?'Âm thanh · Bật':'Âm thanh · Tắt';
  $('go').textContent=data.started?'Tiếp tục tu luyện':'Tạo nhân vật';
  $('create').hidden=!data.started;
  $('create').textContent=data.appearance?'Chỉnh nhân vật':'Tạo nhân vật';
  $('heroTitle').hidden=!data.appearance;$('heroTitle').textContent=data.appearance?.name||'';
  if(screen==='home'&&data.appearance)$('welcome').textContent=data.appearance.name+'　·　'+rankNames[battle.level]+'　·　'+number(data.stones)+' linh thạch';
  if(screen==='codex'){
    const [name,role,weapon,bio]=roster[users[profile]];
    $('role').textContent=role;$('name').textContent=name;
    const art=arts[users[profile]];
    $('weapon').textContent=weapon;
    $('bio').textContent=bio+' '+art[0]+' · '+Math.round(art[2]*100)+'% sát thương trong '+art[1].toLocaleString('vi-VN')+' m.';
    $('index').textContent=String(profile+1).padStart(2,'0')+'　/　'+users.length;
    $('library').selectedIndex=profile;
    $('face').textContent=cam.inspectZoom<.6?'Toàn thân':'Cận mặt';
  }
  if(screen==='combat')hud();
}
function close(){
  dialog='';$('veil').hidden=true;previous=performance.now();held.clear();
}
function show(next){
  close();screen=next;resetLabels();view.fx.clear();actionStart=-10;
  cam.inspectZoom=1;cam.inspectYaw=0;
  $('notice').hidden=true;sync();
}
function start(zone){
  data.zone=zone;data.started=true;
  battle.reset();cam.yaw=0;cam.zoom=1;cam.mode=0;cam.pitch=.49;
  $('camera').textContent='Góc nhìn · C';
  show('combat');
  if(data.sound)soundtrack.play('wind');
  if(!save(data))message('Trình duyệt đã chặn lưu trên máy.');
}
function modal(type,title,caption,body){
  dialog=type;held.clear();stopStick();
  $('veil').hidden=false;$('dismiss').hidden=type==='end';
  $('dialogTitle').textContent=title;$('dialogType').textContent=caption;
  $('content').innerHTML=body;
}
function choice(text,callback,style=''){
  const button=document.createElement('button');button.className=style;
  button.innerHTML=text;button.onclick=callback;
  $('content').append(button);return button;
}
function upgrade(){
  modal('upgrade','Tu luyện',rankNames[battle.level]+' · '+number(data.stones)+' linh thạch',
    '<p>Đột phá sau mỗi 4 lần nâng cấp. Mỗi cảnh giới cộng 5,5% sát thương.</p>');
  const desc=['Sát thương cơ bản '+battle.power+' → '+(battle.power+11),'Sinh lực '+battle.maxLife+' → '+(battle.maxLife+32),battle.art[0]+' hồi sau '+battle.recharge.toFixed(2)+' giây'];
  data.lv.forEach((lv,i)=>{
    const cost=price(i,lv),maxed=i===2&&lv===9;
    const item=choice('<span>'+(maxed?'Tối đa':number(cost)+' ◈')+'</span><b>'+upgradeNames[i]+' · '+lv+'</b><small>'+desc[i]+'</small>',()=>{
      battle.upgrade(i);hud();upgrade();
    },'item');
    item.disabled=maxed||data.stones<cost;
  });
  choice('Trở lại trận',close,'gold');
}
function graphics(){
  const current=getLevelKey(),q=getLevel(),custom=Object.keys(getCustom()).length>0;
  modal('graphics','Đồ họa',custom?'Tùy chỉnh · đã đè lên preset':'Chọn cấp hiển thị',
    '<p>Cấp Thấp giảm độ phân giải và tắt bóng, hợp máy yếu. Cấp Cao giữ chất lượng đầy đủ. Đổi chống răng cưa cần tải lại trang.</p>');
  for(const [key,level] of Object.entries(LEVELS)){
    const active=key===current&&!custom;
    choice((active?'✓ ':'')+level.name+' · '+level.desc,()=>{
      setLevelKey(key);graphics();
      message('Đã chọn '+level.name+'. Tải lại trang để áp dụng đầy đủ.');
    },active?'gold':'');
  }
  choice('Bóng · '+(q.shadows?'bật':'tắt'),()=>{
    setCustom({shadows:!q.shadows});graphics();message('Đã lưu. Tải lại trang để áp dụng.');
  });
  choice('Cỡ bóng · '+q.shadowSize+' px',()=>{
    const order=[512,1024,2048];
    setCustom({shadowSize:order[(order.indexOf(q.shadowSize)+1)%order.length]});
    graphics();message('Đã lưu. Tải lại trang để áp dụng.');
  });
  choice('Tỉ lệ hiển thị · '+Math.round(q.scale*100)+'%',()=>{
    const order=[.6,.85,1];
    const i=order.findIndex(v=>Math.abs(v-q.scale)<.01);
    setCustom({scale:order[(i+1)%order.length]});
    graphics();message('Đã lưu. Tải lại trang để áp dụng.');
  });
  choice('Khử răng cưa · '+(q.aa?'bật':'tắt'),()=>{
    setCustom({aa:!q.aa});graphics();message('Đã lưu. Tải lại trang để áp dụng.');
  });
  const cap=getFpsCap(),showFps=getShowFps();
  choice('Giới hạn FPS · '+(cap?cap+' FPS':'không giới hạn'),()=>{
    const order=[0,30,60];
    setFpsCap(order[(order.indexOf(cap)+1)%order.length]);graphics();
  });
  choice((showFps?'✓ ':'')+'Hiện bộ đếm FPS',()=>{setShowFps(!showFps);graphics();},showFps?'gold':'').disabled=false;
  choice('VSync · luôn bật trên bản web, trình duyệt quản lý',()=>{}).disabled=true;
  choice('Trở lại',close);
}
function instructions(){
  modal('help','Cách chơi','Nghịch Thiên Tu Tiên',
  '<p><b>Treo máy.</b> Tự chiến tự tìm địch, né và đánh. Qua ba đợt, bạn có thể tiếp tục luyện hoặc thách đấu trấn thủ. Dùng linh thạch để nâng kiếm ý và mở cảnh giới.</p>'+
  '<p><b>Đánh tay.</b> WASD hoặc phím mũi tên để đi, J chém, K lướt, L tung tuyệt kỹ. Chạm vào sân để chém theo hướng đó. Né vòng đỏ trước khi nó đầy. Trên điện thoại, dùng cần bên trái.</p>'+
  '<p><b>Góc nhìn.</b> Kéo để xoay, lăn chuột để thu phóng. C đổi camera, U mở tu luyện, Esc tạm dừng.</p>'+
  '<p><b>Vạn Kiếp.</b> Bấm B để mở Đạo đồ, chọn môn phái và luyện đan. M đổi tọa kỵ. Phím 1, 2, 3 dùng chiêu từ Bí các. Giữ Shift để nhập chuỗi sáu phím, cách nhau 65–460 ms. G kích nổ khôi lỗi. Cảnh giới trong Đạo đồ tăng sinh lực và sức đánh, độc lập với bậc công pháp.</p>'+
  '<p>Tiến độ và công pháp lưu trên trình duyệt. Khi vắng mặt nhận '+rate(data)+' linh thạch/phút, tối đa 72 giờ. Trận mới bắt đầu từ đợt đầu.</p>');
  choice('Đã hiểu',close,'gold');
}
function pause(){
  modal('pause','Tạm dừng',realms[data.zone].name,'<p>Chọn ải để bắt đầu lại từ đợt đầu. Linh thạch và công pháp được giữ.</p>');
  choice('Tiếp tục trận',close,'gold');
  realms.forEach((r,j)=>{choice(r.name+(data.wins[j]?'　✓':j>data.unlocked?' · Chưa mở':''),()=>start(j)).disabled=j>data.unlocked;});
  choice('Về sơn môn',()=>{save(data);show('home');$('welcome').textContent='';});
}
function end(){
  const win=battle.ended==='win',last=win&&data.zone===2;
  modal('end',last?'Đăng tiên':win?'Đã phá ải':'Kiếm tâm chưa tàn',realms[data.zone].name,
  '<p>'+(win?'Hạ '+roster[realms[data.zone].boss][0]+', nhận '+(125+data.zone*125)+' linh thạch.':'Bạn vẫn giữ công pháp và linh thạch vừa thu được.')+'</p>');
  if(win&&!last)choice('Đến '+realms[data.zone+1].name,()=>start(data.zone+1),'gold');
  choice('Luyện lại ải này',()=>start(data.zone),win&&!last?'':'gold');
  choice('Về sơn môn',()=>{show('home');$('welcome').textContent='';});
}
function cycleCamera(){
  cam.mode=(cam.mode+1)%3;cam.zoom=1;cam.pitch=.49;
  $('camera').textContent=['Bám theo','Toàn cảnh','Cận chiến'][cam.mode]+' · C';
}
function select(i){
  profile=(i+users.length)%users.length;cam.inspectYaw=0;cam.inspectZoom=1;actionStart=-10;
  view.fx.clear();sync();
}
$('gallery').onclick=()=>{show('codex');select(Math.max(0,users.indexOf(data.selected)));};
$('choose').onclick=()=>{maker.clear();data.selected=users[profile];start(data.zone);};
$('go').onclick=()=>data.started?start(data.zone):maker.open();

function accountView(msg=''){
  const s=session();
  $('acStatus').textContent=s?'Đang đăng nhập: '+s.username:'Chưa đăng nhập. Đăng nhập để lưu tiến độ lên máy chủ.';
  $('acForm').hidden=!!s;
  $('acLoggedIn').hidden=!s;
  $('acMsg').textContent=msg;
}
async function enterAccount(action){
  const u=$('acUser').value.trim().toLowerCase(),p=$('acPass').value;
  accountView('Đang xử lý…');
  try{
    await action(u,p);
    $('acPass').value='';
    const remote=await fetchSave();
    if(remote&&remote.revision===1){
      localStorage.setItem(SAVE_KEY,JSON.stringify(remote));
      location.reload();
      return;
    }
    queue(data);await flush();
    accountView('Đã đăng nhập. Tiến độ hiện tại đã được lưu lên máy chủ.');
  }catch(e){accountView(e.message);}
}
$('account').onclick=()=>{$('accountBox').hidden=!$('accountBox').hidden;accountView('');};
$('acLogin').onclick=()=>enterAccount(login);
$('acRegister').onclick=()=>enterAccount(register);
$('acLogout').onclick=()=>{logout();accountView('Đã đăng xuất. Tiến độ vẫn nằm trên máy này.');};
$('prev').onclick=()=>select(profile-1);
$('next').onclick=()=>select(profile+1);
$('back').onclick=()=>show('home');
$('face').onclick=()=>{cam.inspectZoom=cam.inspectZoom<.6?1:.285;cam.inspectYaw=0;sync();};
$('perform').onclick=()=>{actionStart=clock;view.fx.clear();cam.inspectZoom=({ice:1.55,mage:1.54,fire:1.68,brute:1.58,bamboo:1.42}[family(users[profile])]??1.31);sync();};
$('sound').onclick=()=>{data.sound=!data.sound;if(data.sound)soundtrack.play('wind');else soundtrack.stop();save(data);sync();};
$('guide').onclick=instructions;$('menu').onclick=pause;
$('graphics').onclick=graphics;
$('dismiss').onclick=close;$('upgrade').onclick=upgrade;$('camera').onclick=cycleCamera;
$('auto').onclick=()=>{data.auto=!data.auto;battle.manual=0;save(data);hud();};
$('boss').onclick=()=>{resetLabels();view.fx.clear();battle.summon();hud();};
function act(id,angle){
  if(dialog||screen!=='combat')return;
  battle.manual=.48;battle.strike(id,angle);
}
for(const id of ['cut','dash','storm'])$(id).onclick=()=>act(id);
const codes={KeyJ:'cut',KeyK:'dash',KeyL:'storm'};
window.addEventListener('keydown',e=>{
  if(e.repeat)return;
  const code=e.code;
  if(screen==='creator'){if(code==='Escape'&&!$('photoDialog').open&&!$('studioDialog').open)maker.close();return;}
  if(code==='Escape'){
    if(dialog){if(dialog!=='end')close();}
    else if(screen==='combat')pause();else show('home');
    return;
  }
  if(dialog)return;
  if(e.target.tagName==='SELECT')return;
  if(screen==='codex'){
    if(code==='ArrowLeft')select(profile-1);
    if(code==='ArrowRight')select(profile+1);
    return;
  }
  if(screen!=='combat')return;
  if(code==='KeyB'){legacy.show();return;}
  if(code==='KeyM'){legacy.cycle();return;}
  if(code==='KeyG'){battle.detonate();return;}
  if(code==='Digit1'||code==='Digit2'||code==='Digit3'){battle.cast(+code.at(-1)-1);return;}
  if(e.shiftKey&&/^Key[UIOJKL]$/.test(code)){
    const s=battle.path;
    const id=press(battle.hero,code.slice(3).toLowerCase(),performance.now(),s.school,s.arts,s.level);
    if(id!=null)battle.cast(s.arts.indexOf(id));
    return;
  }
  held.add(code);
  if(codes[code])act(codes[code]);
  if(code==='KeyU')upgrade();
  if(code==='KeyC')cycleCamera();
});
window.addEventListener('keyup',e=>held.delete(e.code));
window.addEventListener('blur',()=>{held.clear();stopStick();});
let drag;
$('scene').onpointerdown=e=>{
  if(dialog)return;
  drag={x:e.clientX,y:e.clientY,a:screen==='combat'?cam.yaw:cam.inspectYaw,p:cam.pitch};
  $('scene').setPointerCapture(e.pointerId);
};
$('scene').onpointermove=e=>{
  if(!drag)return;
  const delta=(e.clientX-drag.x)*.009;
  if(screen==='combat'){
    cam.yaw=drag.a-delta;cam.pitch=clamp(drag.p+(e.clientY-drag.y)*.005,.16,1.14);
  }else cam.inspectYaw=drag.a+delta;
};
$('scene').onpointercancel=()=>drag=null;
$('scene').onpointerup=e=>{
  if(drag&&screen==='combat'&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7){
    const pt=view.aim(e.clientX,e.clientY);
    if(pt)act('cut',Math.atan2(pt.x-battle.hero.x,pt.z-battle.hero.z));
  }
  drag=null;
};
$('scene').onwheel=e=>{
  e.preventDefault();
  if(screen==='combat')cam.zoom=clamp(cam.zoom*Math.exp(e.deltaY*.001),.52,1.65);
  else{cam.inspectZoom=clamp(cam.inspectZoom*Math.exp(e.deltaY*.001),.22,1.5);sync();if(screen==='creator')maker.zoomLabel();}
};
function stopStick(){
  stick.x=stick.z=0;$('stick').firstChild.style.transform='';
}
function moveStick(e){
  const b=$('stick').getBoundingClientRect();
  const x=e.clientX-b.left-b.width/2,z=e.clientY-b.top-b.height/2;
  const r=Math.max(Math.hypot(x,z),b.width*.35);
  stick.x=x/r;stick.z=z/r;
  $('stick').firstChild.style.transform='translate('+stick.x*26+'px,'+stick.z*26+'px)';
}
$('stick').onpointerdown=e=>{$('stick').setPointerCapture(e.pointerId);moveStick(e);};
$('stick').onpointermove=e=>{if($('stick').hasPointerCapture(e.pointerId))moveStick(e);};
$('stick').onlostpointercapture=stopStick;
function input(){
  const down=(a,b)=>Number(held.has(a)||held.has(b));
  const x=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft')+stick.x;
  const z=down('KeyS','ArrowDown')-down('KeyW','ArrowUp')+stick.z;
  return {x:x*Math.cos(cam.yaw)+z*Math.sin(cam.yaw),z:z*Math.cos(cam.yaw)-x*Math.sin(cam.yaw)};
}
function sleep(){
  held.clear();stopStick();soundtrack.stop();
  if(data.started)save(data);
}
window.addEventListener('pagehide',()=>{if(!document.hidden)sleep();});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){sleep();return;}
  previous=performance.now();
  const amount=accrue(data);
  if(amount)message('Bế quan · +'+number(amount)+' linh thạch');
  if(data.sound&&data.started)soundtrack.play('wind');
});
let lastFrame=0,fpsSince=0,fpsCount=0;
function loop(now){
  requestAnimationFrame(loop);
  if(document.hidden)return;
  const cap=getFpsCap();
  if(cap&&lastFrame&&now-lastFrame<1000/cap-2)return;
  lastFrame=now;
  fpsCount++;
  if(now-fpsSince>=1000){
    const show=getShowFps();$('fps').hidden=!show;
    if(show)$('fps').textContent=Math.round(fpsCount*1000/(now-fpsSince))+' FPS';
    fpsCount=0;fpsSince=now;
  }
  const dt=previous?clamp((now-previous)/1000,0,.38):0;previous=now;
  if(now>noticeUntil)$('notice').hidden=true;
  if(dialog)return;
  const old=clock;clock+=dt;
  if(screen==='combat'){
    const direction=input();
    accumulator+=dt;
    while(accumulator>=1/60){battle.tick(1/60,direction);accumulator-=1/60;}
    if(clock>lastSaved+5){save(data);lastSaved=clock;}
    if(!data.auto&&held.has('KeyJ'))battle.strike('cut');
    view.draw({t:battle.time,arena:data.zone,live:true,battle});
    renderLabels();hud();
    if(battle.ended)end();
  }else{
    const creating=screen==='creator';
    const id=screen==='codex'?users[profile]:creating?maker.id:data.selected;
    const t=clock-actionStart;
    if(t>=.42&&old-actionStart<.42){
      view.fx.event('slash',{x:0,z:0,yaw:cam.inspectYaw-.485,id},clock);
      if(data.sound)soundtrack.play(({ice:'bolt',mage:'bolt',fire:'storm',bamboo:'dash',brute:'hit'})[family(id)]||'slash');
    }
    view.draw({t:clock,arena:screen==='codex'?({ice:1,fire:2}[family(id)]??0):data.zone,profile:id,phase:t<=1?t:-1,portrait:screen==='codex'||creating,custom:screen!=='codex',creating,stature:creating?maker.height:1});
  }
}
if(proof){
  const t=Math.max(0,Number(query.get('t'))||0);
  const id=users.includes(query.get('actor'))?query.get('actor'):'hero';
  cam.inspectYaw=Number(query.get('yaw'))||0;
  cam.inspectZoom=clamp(Number(query.get('zoom'))||1,.22,2);
  view.draw({t,arena:data.zone,profile:id,phase:t>=1&&t<=2?t-1:-1});
  $('boot').hidden=true;
}else{
  $('welcome').textContent=away?'Bế quan · +'+number(away)+' linh thạch':data.started?rankNames[battle.level]+'　·　'+number(data.stones)+' linh thạch':'';
  sync();$('ui').hidden=false;$('boot').hidden=true;
  requestAnimationFrame(loop);
}
if(query.has('inspect'))window.inspection={battle,view,data,screen:()=>screen,select,loop};
