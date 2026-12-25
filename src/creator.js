import {makeFighter,colorsFor} from './characters.js';
import {loadActor,studio,limit,readModel,rememberModel} from './avatar.js';
import {roster,arts,clamp} from './battle.js';

const $=id=>document.getElementById(id);
const preset='lac-thanh-suong';
const values=[['height','Chiều cao',91,109],['jaw','Đường hàm',86,114],['nose','Dáng mũi',78,122]];
const dyes=[['coat','Áo',0],['lining','Lót áo',1],['trim','Viền',3],['hair','Tóc',6],['jade','Ngọc',5]];
const faces=[
 {iris:'#2a9587',eyes:95,brows:66,smile:37,tilt:21,jaw:97,nose:98},
 {iris:'#7894df',eyes:90,brows:80,smile:7,tilt:54,jaw:90,nose:110},
 {iris:'#bf6938',eyes:104,brows:58,smile:79,tilt:-22,jaw:105,nose:88}
];
const animeFields=[['eyes','Cỡ mắt',80,110],['tilt','Đuôi mắt',-85,85],['brows','Dáng mày',34,116],['smile','Nụ cười',0,100]];
values.push(...animeFields);
dyes.push(['iris','Mắt',5]);
const inputs={};
const libraryKey='nttt.avatar.library.1';
function records(){try{const list=JSON.parse(localStorage.getItem(libraryKey)||'[]');return list.filter(r=>r?.look?.name&&Object.hasOwn(roster,r.id))}catch{return []}}
const hex=x=>'#'+x.toString(16).padStart(6,'0').slice(-6);
const nameOf=str=>String(str||'').replace(/[<>\u0000-\u001F]/g,'').trim().slice(0,26);
function normalize(source,id){
 const look={name:nameOf(source?.name)||roster[id][0]},palette=colorsFor(id);
 if(source?.key===preset||/^glb-[a-z0-9-]{8,60}$/.test(source?.key||''))look.key=source.key;
 if(!look.key&&source?.humanoit===true)look.humanoit=true;
 for(const [k,label,min,max] of values){
   if(!look.humanoit&&animeFields.some(row=>row[0]===k))continue;
   look[k]=clamp(Number.isFinite(source?.[k])?source[k]:100,min,max);
 }
 for(const [k,label,index] of dyes){
   if(k==='iris'&&!look.humanoit)continue;
   const standard=look.key?({hair:'#202437',trim:'#ffcf76',jade:'#43dfbe',coat:'#ffffff'}[k]||'#ffffff'):hex(palette[index]);
   look[k]=/^#[\da-f]{6}$/i.test(source?.[k])?source[k]:standard;
 }
 return look;
}
export function creator({data,view,show,start,message,perform}){
 let splash=null,waiting=null;
 let saved=null,preview=null,draft=null,id=data.selected,mode='quick',active=false,job=0,pending=null,editor=null,busy=false;
 const recent=document.createElement('select');
 recent.id='myLooks';recent.setAttribute('aria-label','Mẫu đã tạo trên máy này');
 $('bodyPreset').closest('label').before(recent);
 function refreshLibrary(){
   const list=records();
   recent.replaceChildren(new Option('Chọn mẫu đã lưu trên máy ('+list.length+')',''));
   list.forEach((r,i)=>recent.add(new Option(nameOf(r.look.name)+' · '+arts[r.id][0],String(i))));
   recent.hidden=!list.length;
 }
 function archive(look){
   const list=records().filter(r=>r.look.name!==look.name||r.look.key!==look.key);
   try{localStorage.setItem(libraryKey,JSON.stringify([{id,look},...list]))}catch{}
 }
 recent.onchange=async()=>{
   if(recent.value==='')return;
   const record=records()[Number(recent.value)];
   if(!record)return;
   const look=normalize(record.look,record.id);
   if(look.key){
     await useModel(null,look.key,look.name);
     if(draft.key!==look.key)return;
   }else{mode=look.humanoit?'anime':'quick';bind(makeFighter(record.id,look))}
   id=record.id;draft=look;pending=null;preview.style?.(look);fields();homeCamera();status('Đang xem '+look.name+'.');
 };
 const status=(text,error=false)=>{$('makerStatus').textContent=text;$('makerStatus').dataset.error=String(error)};
 const release=actor=>{if(actor&&actor!==saved)actor.dispose()};
 function bind(actor){
   const last=preview;preview=actor;view.setAvatar(actor);
   if(last!==actor&&last!==splash)release(last);
 }
 function loading(on){
   busy=on;
   for(const k of ['confirmCreate','resetLook','testActor','bodyPreset','lac','useAnime','useBase','useGLB','importActor','openEditor','cancelCreate'])$(k).disabled=on;
   $('heroName').disabled=recent.disabled=on;
   $('faceLooks').inert=$('features').inert=$('dyes').inert=on;
   $('confirmCreate').disabled=on||(mode==='glb'&&!draft?.key);
 }
 for(const [key,r] of Object.entries(roster))$('bodyPreset').add(new Option(r[0]+'　·　'+arts[key][0],key));
 for(const [k,title,lo,hi] of values){
   const label=document.createElement('label'),el=document.createElement('input'),number=document.createElement('output');
   el.type='range';el.min=lo;el.max=hi;el.id='look-'+k;el.setAttribute('aria-label',title);
   label.append(title,el,number);$('features').append(label);inputs[k]=el;
   el.oninput=()=>{number.textContent=el.value;draft[k]=Number(el.value);restyle(k)};
 }
 for(const [k,title] of dyes){
   const label=document.createElement('label'),el=document.createElement('input');
   el.type='color';el.id='look-'+k;el.setAttribute('aria-label',title);label.append(el,title);$('dyes').append(label);inputs[k]=el;
   el.oninput=()=>{draft[k]=el.value;restyle(k)};
 }
 let dirty=0;
 function restyle(k){
   if(draft.humanoit&&preview?.sculpt&&(k==='iris'||values.some(row=>row[0]===k))){preview.sculpt(draft);return}
   if(draft.key){preview?.style?.(draft);return}
   if(dirty)return;
   dirty=requestAnimationFrame(()=>{dirty=0;if(active&&!draft.key&&!busy)bind(makeFighter(id,draft))});
 }
 function fields(){
   const glb=mode==='glb',anime=mode==='anime';
   $('faceLooks').hidden=!anime;
   $('useAnime').setAttribute('aria-pressed',anime);
   $('useGLB').setAttribute('aria-pressed',glb);$('useBase').setAttribute('aria-pressed',mode==='quick');
   $('humanoidOptions').hidden=!glb;
   $('lac').hidden=!studio;
   $('importHelp').textContent=studio?'Chỉnh trong thẻ Humanoit, chọn “Đưa vào game” rồi quay lại đây. Mô hình được lưu trên máy này.':'Trong Humanoit, chọn Export → Rigged model rồi nhập tệp GLB tại đây. Mô hình chỉ lưu trên máy này.';
   $('heroName').value=draft.name;$('bodyPreset').value=id;
   $('baseLabel').textContent=glb?'Kỹ năng chiến đấu':'Ngoại hình và kỹ năng';
   for(const [k] of values){
     const input=inputs[k];input.value=draft[k]??100;input.nextElementSibling.textContent=input.value;
     input.parentElement.hidden=!(k in draft)||glb&&!preview?.hasFace&&k!=='height';
   }
   for(const [k] of dyes){
     inputs[k].value=draft[k]||'#ffffff';
     inputs[k].parentElement.hidden=!(k in draft)||glb&&(!preview?.canDye||k==='lining');
   }
   $('features').hidden=glb&&!draft.key;
   $('dyes').hidden=glb&&!preview?.canDye;
   loading(false);
 }
 function homeCamera(){view.cam.inspectZoom=1;view.cam.inspectYaw=0;zoomLabel()}
 function zoomLabel(){$('zoomActor').textContent=view.cam.inspectZoom<.61?'Toàn thân':'Cận mặt'}
 function quick(resetName=true){
   mode='quick';pending=null;id=$('bodyPreset').value||data.selected;
   draft=normalize({name:resetName?'':$('heroName').value},id);
   bind(makeFighter(id,draft));fields();homeCamera();status('');
 }
 function anime(n=0,keep=false,reset=false){
   mode='anime';pending=null;
   const source=keep?draft:{name:reset?'':$('heroName').value};
   draft=normalize({...source,...faces[n],humanoit:true,key:null},id);
   bind(makeFighter(id,draft));fields();homeCamera();view.cam.inspectZoom=.276;zoomLabel();status('');
 }
 $('useAnime').onclick=()=>{if(mode!=='anime')anime()};
 $('faceLooks').onclick=e=>{if(e.target.dataset.face!==undefined)anime(Number(e.target.dataset.face),true)};
 function displaySaved(){
   draft=normalize(data.appearance,data.selected);id=data.selected;
   mode=draft.key?'glb':draft.humanoit?'anime':'quick';pending=null;
   if(saved&&draft.key){saved.style(draft);bind(saved)}
   else bind(makeFighter(id,draft));
   fields();homeCamera();status('');
 }
 async function useModel(bytes,key,name){
   if(busy||!active)return;
   const seq=++job;loading(true);status('Đang dựng mô hình 3D…');
   try{
     if(key===preset&&waiting)await waiting;
     const actor=key===preset&&splash?splash:await loadActor(bytes||await readModel(key));
     if(seq!==job||!active){actor.dispose();return}
     mode='glb';draft=normalize({key,name},id);pending=bytes;
     actor.style(draft);bind(actor);fields();homeCamera();
     status('Mẫu đã sẵn sàng. '+(actor.hasFace?'Kéo để xoay hoặc chọn Cận mặt.':'Bạn có thể đổi đạo hiệu và kỹ năng.'));
   }catch(e){
     status(e.message||'Không đọc được mô hình. Hãy xuất lại GLB.',true);
   }finally{if(job===seq)loading(false)}
 }
 async function restore(){
   if(!data.appearance){
     if(studio&&!data.started){
       waiting=readModel(preset).then(loadActor).then(actor=>{
         if(data.started){actor.dispose();return}
         splash=actor;
         if(!active)view.setAvatar(actor);
       }).catch(()=>{}).finally(()=>{waiting=null});
     }
     return;
   }
   const look=normalize(data.appearance,data.selected),seq=++job;
   data.appearance=look;
   if(!look.key){saved=makeFighter(data.selected,look);view.setAvatar(saved);return}
   $('go').disabled=true;$('create').disabled=true;
   try{
     const actor=await loadActor(await readModel(look.key));
     if(seq!==job){actor.dispose();return}
     actor.style(look);saved=actor;view.setAvatar(saved);
   }catch(e){message(e.message)}
   finally{$('go').disabled=false;$('create').disabled=false}
 }
 function open(){
   if(active||$('create').disabled)return;
   active=true;show('creator');refreshLibrary();displaySaved();
   if(!studio&&!data.appearance){anime();return}
   if(draft.key&&!saved){const key=draft.key;draft=normalize(null,id);fields();useModel(null,key,data.appearance.name)}
   else if(studio&&!data.appearance&&!data.started){mode='glb';fields();useModel(null,preset,'Lạc Thanh Sương')}
 }
 function close(){
   if(busy)return;
   active=false;job++;pending=null;
   if(saved?.style)saved.style(normalize(data.appearance,data.selected));
   if(splash)splash.style(normalize({key:preset},'hero'));
   bind(saved||splash);preview=null;show('home');
 }
 function clear(){
   job++;view.setAvatar(null);splash?.dispose();splash=null;saved?.dispose();saved=null;delete data.appearance;
 }
 $('create').onclick=open;$('cancelCreate').onclick=close;
 $('heroName').oninput=e=>draft.name=e.target.value;
 $('useBase').onclick=()=>{if(mode!=='quick')quick()};
 $('useGLB').onclick=()=>{
   if(mode==='glb')return;
   if(data.appearance?.key&&saved?.style){displaySaved();return}
   mode='glb';fields();status(studio?'Chọn Lạc Thanh Sương hoặc tạo mẫu mới.':'Nhập mô hình từ Humanoit để bắt đầu.');
 };
 $('bodyPreset').onchange=e=>{
   const prev=id;id=e.target.value;
   if(mode==='quick')quick(!draft.name||draft.name===roster[prev][0]);
   if(mode==='anime'){
     const {eyes,brows,smile,iris,tilt,jaw,nose,height}=draft;
     draft=normalize({humanoit:true,eyes,brows,smile,iris,tilt,jaw,nose,height,name:draft.name===roster[prev][0]?'':draft.name},id);
     bind(makeFighter(id,draft));fields();homeCamera();
   }
 };
 $('lac').onclick=()=>useModel(null,preset,'Lạc Thanh Sương');
 $('resetLook').onclick=()=>{
   if(!draft.key&&mode==='glb'){displaySaved();return}
   if(mode==='anime'){anime(0,false,true);return}
   if(!draft.key){quick();return}
   draft=normalize({name:draft.name,key:draft.key},id);preview.style(draft);fields();homeCamera();status('');
 };
 $('importActor').onclick=()=>$('modelFile').click();
 $('modelFile').onchange=async e=>{
   const f=e.target.files[0];e.target.value='';if(!f)return;
   if(!/\.glb$/i.test(f.name)||f.size>limit)return status('Chọn tệp .glb, tối đa 160 MB.',true);
   try{const bytes=await f.arrayBuffer();if(active&&!busy)await useModel(bytes,'glb-'+crypto.randomUUID(),f.name.replace(/\.glb$/i,''))}
   catch{status('Không thể mở tệp đã chọn.',true)}
 };
 $('openEditor').onclick=()=>{
   if(!studio){window.open('https://humanoit.dev/','_blank','noopener,noreferrer');return}
   if(editor&&!editor.closed){editor.focus();return}
   editor=window.open('/editor?tutien=1','_blank');
   if(!editor)status('Hãy cho phép trình duyệt mở thẻ Humanoit.',true);
 };
 window.addEventListener('message',e=>{
   if(!studio||!editor||e.origin!==location.origin||e.source!==editor||e.data?.type!=='nttt.humanoit')return;
   const raw=e.data.buffer,ok=active&&!busy&&raw instanceof ArrayBuffer&&raw.byteLength<=limit;
   e.ports[0]?.postMessage(ok);
   if(ok)useModel(raw,'glb-'+crypto.randomUUID(),(e.data.name==='Untitled'?'Vân Du':e.data.name));
 });
 $('zoomActor').onclick=()=>{view.cam.inspectZoom=view.cam.inspectZoom<.61?1:(draft.humanoit?.276:.255);view.cam.inspectYaw=0;zoomLabel()};
 $('rotateLeft').onclick=()=>view.cam.inspectYaw-=Math.PI/4;
 $('rotateRight').onclick=()=>view.cam.inspectYaw+=Math.PI/4;
 $('testActor').onclick=()=>{perform();zoomLabel()};
 $('confirmCreate').onclick=async()=>{
   if(busy||!active)return;
   const name=nameOf($('heroName').value);
   if(!name){status('Hãy nhập đạo hiệu cho nhân vật.',true);$('heroName').focus();return}
   loading(true);
   if(pending)try{await rememberModel(draft.key,pending)}catch{
     loading(false);status('Trình duyệt không lưu được GLB. Kiểm tra dung lượng và quyền lưu dữ liệu.',true);return
   }
   if(!draft.key&&dirty){cancelAnimationFrame(dirty);dirty=0;bind(makeFighter(id,draft))}
   if(saved!==preview)saved?.dispose();
   if(splash!==preview)splash?.dispose();splash=null;
   saved=preview;preview=null;data.selected=id;data.appearance=normalize({...draft,name},id);
   archive(data.appearance);pending=null;active=false;loading(false);start(data.zone);

 };
 return {restore,open,close,clear,zoomLabel,get id(){return id},get height(){return (draft?.height||100)/100}};
}
