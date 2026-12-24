import {art,traits,paths} from './van-kiep/arts.js';
import {phrase} from './van-kiep/combo.js';
import {schools} from './van-kiep/schools.js';
import {realms,duration,requirement,fmt} from './van-kiep/realms.js';
import {eventById,initKarma,fmtEffects} from './van-kiep/karma.js';
import {readProgress,steeds,trace,transcend} from './heritage.js';
import {save} from './battle.js';
import {elements,herbNames,beasts,rarities,slots,maxTreasures,rootGrade,reconcile,brew,usePill,bonuses,unequipSlot,equipTreasure} from './cultivation.js';

export function dao({battle,data,modal,choice,close,hud,message,start,sync}){
  const el=id=>document.getElementById(id);
  const add=(type,txt='',cls='')=>{
    const q=document.createElement(type);q.className=cls;q.textContent=txt;el('content').append(q);return q;
  };
  function selector(name,options,index,onchange){
    const label=add('label',name,'daoLabel'),s=document.createElement('select');
    for(const text of options)s.add(new Option(text));s.selectedIndex=index;
    s.onchange=()=>onchange(s.selectedIndex);label.append(s);return s;
  }
  const store=()=>{save(data);hud();};
  function cycle(){
    const s=data.path;s.ride=(s.ride+1)%steeds.length;
    message(steeds[s.ride]);store();
  }
  function transition(title){
    const s=data.path;
    modal('dao',title,schools[s.school].name+' · '+realms[s.level],'');
    const tabs=add('div','','daoTabs');
    for(const [t,fn] of [['Đạo đồ',show],['Bí các',book],['Nhân quả',fate],['Căn cơ',roots],['Pháp bảo',gear]]){
      const b=document.createElement('button');b.textContent=t;b.onclick=fn;b.disabled=t===title;tabs.append(b);
    }
  }
  function show(){
    transition('Đạo đồ');
    const s=data.path,b=battle,limits=duration(s.level),need=requirement(s.level);
    const k=initKarma(s);
    add('p',s.level===199?'Vạn Kiếp viên mãn':'Tầng '+(s.level+1)+' / 200 · Tu vi '+Math.floor(s.xp)+' / '+need+' · Còn '+fmt(limits-s.practice)+' tĩnh tu.');
    choice('Đột phá cảnh giới',()=>{
      if(transcend(data)){
        b.hero.hp=b.hero.max=b.maxLife;
        b.emit('upgrade',{text:'Đột phá · '+realms[s.level]});store();
      }show();
    },'gold').disabled=s.level>=199||s.xp<need||s.practice<limits;
    selector('Môn phái',schools.map(c=>c.name),s.school,i=>{s.school=i;store();show();});
    add('p',schools[s.school].role+' · '+traits[s.school]+'.','hintText');
    selector('Tọa kỵ · M',steeds,s.ride,i=>{s.ride=i;store();});
    add('p',Math.floor(s.qi)+' / '+(60+s.level*18)+' linh lực　·　'+s.herbs+' thảo　·　'+s.pills+' đan　·　'+rootGrade(s).name);
    add('p','Linh thảo, đan, linh thú và linh căn xem ở tab Căn cơ. Pháp bảo ở tab Pháp bảo.','hintText');
    if(k.pending)choice('Có kỳ ngộ mới',fate);
    choice('Trở lại trận',close,'gold');
  }
  let activeSlot=0;
  function book(){
    const s=data.path;
    transition('Bí các');
    add('p',paths[s.school]+' · '+Math.floor(s.qi)+' linh lực. Bấm 1, 2, 3 hoặc chạm ô kỹ năng trong trận. Mỗi lần dùng mất 6 linh lực. Giữ Shift khi gõ chuỗi sáu phím.');
    const slot=selector('Ô trang bị',s.arts.map((id,i)=>(i+1)+' · '+art(s.school,id).name),activeSlot,i=>{activeSlot=i;book()});
    const entries=Array.from({length:170},(_,i)=>art(s.school,i));
    const sel=selector('Chiêu thức',entries.map(a=>a.name+(a.level>s.level?' · Tầng '+(a.level+1):'')),s.arts[activeSlot],update);
    const info=add('p'),params=add('p','','hintText');
    const equip=choice('Trang bị',()=>{if(entries[sel.selectedIndex].level<=s.level){
      const old=s.arts.indexOf(sel.selectedIndex);if(old!==-1)s.arts[old]=s.arts[activeSlot];
      s.arts[activeSlot]=sel.selectedIndex;store();book();
    }},'gold');
    function update(i){
      const a=entries[i];
      info.textContent=a.desc+' · '+a.range+' m · '+a.cd+' giây. '+a.info+'.';
      params.textContent='Shift + '+phrase(a.s,a.id).toUpperCase().split('').join(' ')+'　·　'+a.damage+' lực cơ bản';
      equip.disabled=a.level>s.level;equip.textContent=equip.disabled?'Mở ở tầng '+(a.level+1):'Trang bị vào ô '+(activeSlot+1);
    }
    update(sel.selectedIndex);choice('Trở lại trận',close);
  }
  function fate(){
    transition('Nhân quả');const s=data.path;
    trace(data,0,battle.hero);
    const k=initKarma(s),pending=eventById(k.pending?.id);
    add('p','Năm '+Math.floor(s.worldAge)+' · '+k.merit+' ân duyên · '+k.debt+' oán duyên');
    if(pending){
      add('h3',pending.title);add('p',pending.desc);
      add('p','Còn '+fmt((k.pending.deadline-Date.now())/1000)+' để chọn. Hết hạn sẽ tự quyết.','hintText');
      pending.choices.forEach((c,i)=>{
        const button=choice('',()=>{trace(data,0,battle.hero,i);store();fate()});
        button.textContent=c.label+' · '+c.hint;
      });
    }else add('p','Kỳ ngộ tiếp theo sau khoảng '+fmt((k.next-s.worldAge)*1800)+'. Mỗi năm trong thế giới này kéo dài 30 phút.');
    for(const log of k.history.slice(-4).reverse())add('p',log.title+' · '+log.text+' '+fmtEffects(log.effects),'hintText');
    choice('Trở lại trận',close);
  }
  const pct=x=>Math.round(x*100)+'%';
  function roots(){
    transition('Căn cơ');
    const s=data.path,b=battle,qty=s.school===1?2:3;
    reconcile(s);
    const g=rootGrade(s);
    add('h3',g.name+' · tốc độ tu vi ×'+g.speed);
    add('p',s.roots.elements.map(e=>elements[e]).join(' · ')+'. Đan luyện từ linh thảo cùng hệ với linh căn sẽ mạnh hơn 50%.','hintText');
    add('p','Linh thảo: '+herbNames.map((n,i)=>n+' '+s.herbBag[i]).join(' · '));
    add('p','Đan: '+elements.map((n,i)=>n+' '+s.pillBag[i]).join(' · '));
    choice('Luyện đan · '+qty+' linh thảo',()=>{
      const r=brew(s,qty);
      if(r)message('Luyện được '+elements[r.element]+' đan'+(r.boosted?' · hợp linh căn':''));
      store();roots();
    }).disabled=s.herbs<qty;
    choice('Dùng đan · hồi sinh lực và linh lực',()=>{
      const r=usePill(s);
      if(r){
        const mult=r.boosted?1.5:1;
        b.hero.hp=Math.min(b.maxLife,b.hero.hp+Math.ceil(b.maxLife*(s.school===1?.48:.4)*mult));
        s.qi=Math.min(60+s.level*18,s.qi+Math.round(30*mult));
        store();
      }
      roots();
    }).disabled=!s.pills||(s.qi>=60+s.level*18&&b.hero.hp>=b.maxLife);
    add('h3','Linh thú');
    beasts.forEach((beast,i)=>{
      const open=s.level>=beast.unlock,on=s.beast===i;
      choice(on?'Đang theo · '+beast.name+' (bấm để thả)':open?'Triệu hồi '+beast.name:beast.name+' · mở ở '+realms[beast.unlock],()=>{
        s.beast=on?-1:i;store();roots();
      },on?'gold':'').disabled=!open;
      add('p',beast.desc+' '+elements[beast.element]+'. Sức đánh +'+pct(beast.power)+', sinh lực +'+pct(beast.life)+', tu vi +'+pct(beast.xp)+'. Tự đánh kẻ địch gần mỗi '+beast.period+' giây.','hintText');
    });
    choice('Trở lại trận',close,'gold');
  }
  function gear(){
    transition('Pháp bảo');
    const s=data.path;
    reconcile(s);
    const list=s.treasures||[];
    for(const sl of slots){
      const uid=s.equipped?.[sl.id],t=list.find(x=>x.id===uid);
      add('p',sl.name+': '+(t?rarities[t.rarity].name+' '+t.name+' · +'+pct(t.pct)+' '+sl.label:'trống'));
    }
    const bn=bonuses(s);
    add('p','Tổng từ pháp bảo và linh thú: sức đánh +'+pct(bn.power)+' · sinh lực +'+pct(bn.life)+' · tu vi +'+pct(bn.xp)+'.','hintText');
    if(!list.length)add('p','Chưa có pháp bảo. Trấn thủ luôn rơi pháp bảo; yêu thú thường thỉnh thoảng rơi.','hintText');
    for(const t of list){
      const sl=slots.find(x=>x.id===t.slot),on=s.equipped?.[t.slot]===t.id;
      choice((on?'Đang đeo · ':'')+sl.name+' · '+rarities[t.rarity].name+' · '+t.name+' · +'+pct(t.pct)+' '+sl.label,()=>{
        if(on)unequipSlot(s,t.slot);else equipTreasure(s,t.id);
        store();gear();
      },on?'gold':'');
    }
    add('p',list.length+' / '+maxTreasures+' pháp bảo','hintText');
    choice('Trở lại trận',close,'gold');
  }
  function inherit(){
    modal('legacy','Nhập tiến độ','Vạn Kiếp Tu Tiên','');
    add('p','Chọn tệp JSON chứa dữ liệu vankiep-save trên máy. Game chỉ đọc chỉ số tu luyện, tài nguyên và môn phái. Không gửi tệp lên mạng.');
    const file=add('input');file.type='file';file.accept='.json,application/json';file.setAttribute('aria-label','Bản lưu Vạn Kiếp');
    const status=add('p');
    let result;
    const apply=choice('Dùng tiến độ này',()=>{
      if(!result)return;
      try{localStorage.setItem('van-kiem.truoc-khi-nhap',JSON.stringify(data));}catch{status.textContent='Không thể lưu dự phòng. Đã giữ bản đang chơi.';return;}
      data.path=result.path;data.stones=result.stones;data.total=Math.max(data.total,result.total);
      battle.path=data.path;start(data.zone);
    },'gold');apply.disabled=true;
    file.onchange=async()=>{
      result=null;apply.disabled=true;
      try{
        if(!file.files[0]||file.files[0].size>8e6)throw Error();
        result=readProgress(await file.files[0].text());const s=result.path;
        status.textContent=realms[s.level]+' · '+schools[s.school].name+' · '+result.stones+' linh thạch. Xác nhận để thay phần tu luyện và linh thạch. Vẫn giữ ải và các nâng cấp Nghịch Thiên Tu Tiên.';
        apply.disabled=false;
      }catch{status.textContent='Tệp không đúng định dạng vankiep-save hoặc lớn hơn 8 MB.';}
    };
    let previous;
    try{previous=JSON.parse(localStorage.getItem('van-kiem.truoc-khi-nhap'));}catch{}
    if(previous?.path&&Array.isArray(previous.lv))choice('Khôi phục lần trước khi nhập',()=>{
      Object.assign(data,previous);battle.path=data.path;start(data.zone);
    });
    choice('Hủy',close);
  }
  return {show,book,fate,cycle,inherit};
}
