import {portrait} from './portrait.js';
import {makeFighter,colorsFor} from './characters.js';
import {loadActor,studio,limit,readModel,rememberModel} from './avatar.js';
import {roster,arts,clamp} from './battle.js';

const $=id=>document.getElementById(id);
const preset='lac-thanh-suong';
const values=[['height','Chiều cao',91,109],['jaw','Đường hàm',86,114],['nose','Sống mũi',78,122]];
const dyes=[['coat','Áo',0],['lining','Lót áo',1],['trim','Viền',3],['hair','Tóc',6],['jade','Ngọc',5]];
const faces=[
 {iris:'#2a9587',eyes:95,brows:66,smile:37,tilt:21,jaw:97,nose:98},
 {iris:'#7894df',eyes:90,brows:80,smile:7,tilt:54,jaw:90,nose:110},
 {iris:'#bf6938',eyes:104,brows:58,smile:79,tilt:-22,jaw:105,nose:88}
];
const animeFields=[['eyes','Cỡ mắt',80,110],['tilt','Đuôi mắt',-85,85],['brows','Dáng mày',34,116],['smile','Nụ cười',0,100]];
animeFields.push(['faceWidth','Bề ngang mặt',92,107],['eyeSpace','Khoảng mắt',91,109],['eyeOpen','Độ mở mắt',80,115],['noseWidth','Cánh mũi',80,120],['browLift','Cao mày',-60,60],['mouth','Độ rộng môi',77,128],['fullness','Độ dày môi',70,145],['frame','Vóc người',88,113],['shoulders','Ngang vai',88,114],['waist','Vòng eo',89,111],['length','Độ dài tóc',65,122],['fringe','Tóc mai',63,137]);
const hairFields=['length','fringe'],bodyFields=['height','frame','shoulders','waist'];
const facePaint=['iris','skin','lip','browTint'];
const haircutOptions=['auto','flow','bun','twin','fringe'];
const faceDefaults={...faces[0],faceWidth:100,eyeSpace:100,eyeOpen:100,noseWidth:100,browLift:0,mouth:100,fullness:100};
const extended=['faceWidth','eyeSpace','eyeOpen','noseWidth','browLift','mouth','fullness'];
const partOf=k=>bodyFields.includes(k)?'body':hairFields.includes(k)||k==='hair'?'hair':['coat','lining','trim','jade'].includes(k)?'robe':'face';
const themes=[['#e2f2e8','#137473','#f7ce7b','#64edc8'],['#8f2138','#361527','#ffcca4','#ff8275'],['#1a2034','#38415c','#ffd27b','#acb1ff']];
values.push(...animeFields);
dyes.push(['iris','Mắt',5],['skin','Da',7],['lip','Môi',7],['browTint','Mày',6]);
const inputs={};
const libraryKey='nttt.avatar.library.1';
function records(){try{const list=JSON.parse(localStorage.getItem(libraryKey)||'[]');return list.filter(r=>r?.look?.name&&Object.hasOwn(roster,r.id))}catch{return []}}
const hex=x=>'#'+x.toString(16).padStart(6,'0').slice(-6);
const nameOf=str=>String(str||'').replace(/[<>\u0000-\u001F]/g,'').trim().slice(0,26);
function normalize(source,id){
 const look={name:nameOf(source?.name)||roster[id][0]};
 if(source?.key===preset||/^glb-[a-z0-9-]{8,60}$/.test(source?.key||''))look.key=source.key;
 if(!look.key&&source?.humanoit===true)look.humanoit=true;
 if(look.humanoit){
   look.haircut=haircutOptions.includes(source.haircut)?source.haircut:'auto';
   look.outfit=Object.hasOwn(roster,source.outfit)?source.outfit:id;
 }
 const palette=colorsFor(look.outfit||id);
 for(const [k,label,min,max] of values){
   if(!look.humanoit&&animeFields.some(row=>row[0]===k))continue;
   look[k]=clamp(Number.isFinite(source?.[k])?source[k]:faceDefaults[k]??100,min,max);
 }
 for(const [k,label,index] of dyes){
   if(facePaint.includes(k)&&!look.humanoit)continue;
   const standard=look.key?({hair:'#202437',trim:'#ffcf76',jade:'#43dfbe',coat:'#ffffff'}[k]||'#ffffff'):({iris:'#2a9587',lip:'#a05255',browTint:'#523333'}[k]||hex(palette[index]));
   look[k]=/^#[\da-f]{6}$/i.test(source?.[k])?source[k]:standard;
 }
 return look;
}
export function creator({data,view,show,start,message,perform}){
 let splash=null,waiting=null;
 let saved=null,preview=null,draft=null,id=data.selected,mode='quick',active=false,job=0,pending=null,editor=null,busy=false;
 let part='face',reference=null,beforePhoto=null,scan=null,animeDraft=null;
 const panel=$('features').closest('.makerFields');
 const advanced=document.createElement('details'),summary=document.createElement('summary');
 summary.textContent='Chỉnh chi tiết mắt, mũi và môi';advanced.append(summary);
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
   animeDraft=null;forgetPhoto();part='face';const look=normalize(record.look,record.id);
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
   for(const k of ['confirmCreate','resetLook','testActor','bodyPreset','lac','showStudio','useAnime','useBase','useGLB','importActor','openEditor','cancelCreate'])$(k).disabled=on;
   $('heroName').disabled=recent.disabled=on;
   $('pickPortrait').disabled=on;
   for(const key of ['referenceSummary','atelierTabs','garbTools','hairTools'])$(key).inert=on;
   $('faceLooks').inert=$('features').inert=$('dyes').inert=on;
   $('confirmCreate').disabled=on||(mode==='glb'&&!draft?.key);
 }
 for(const [key,r] of Object.entries(roster))$('bodyPreset').add(new Option(r[0]+'　·　'+arts[key][0],key));
 for(const [key,r] of Object.entries(roster))$('dress').add(new Option(r[0]+' · '+r[2],key));
 for(const [k,title,lo,hi] of values){
   const label=document.createElement('label'),el=document.createElement('input'),number=document.createElement('output');
   el.type='range';el.min=lo;el.max=hi;el.id='look-'+k;el.setAttribute('aria-label',title);
   label.append(title,el,number);(extended.includes(k)?advanced:$('features')).append(label);inputs[k]=el;
   el.oninput=()=>{number.textContent=el.value;draft[k]=Number(el.value);restyle(k)};
 }
 $('features').append(advanced);
 for(const [k,title] of dyes){
   const label=document.createElement('label'),el=document.createElement('input');
   el.type='color';el.id='look-'+k;el.setAttribute('aria-label',title);label.append(el,title);$('dyes').append(label);inputs[k]=el;
   el.oninput=()=>{draft[k]=el.value;restyle(k)};
 }
 let dirty=0;
 function restyle(k){
   if(draft.humanoit&&preview?.sculpt&&(k==='iris'||k==='lip'||k==='browTint'||k==='height'||(partOf(k)==='face'&&values.some(row=>row[0]===k)))){preview.sculpt(draft);return}
   if(draft.key){preview?.style?.(draft);return}
   if(dirty)return;
   dirty=requestAnimationFrame(()=>{dirty=0;if(active&&!draft.key&&!busy)bind(makeFighter(id,draft))});
 }
 function fields(){
   const glb=mode==='glb',anime=mode==='anime';
   const face=anime&&part==='face';
   $('atelierTabs').hidden=!anime;$('photoPane').hidden=!face;$('faceLooks').hidden=!face;
   $('hairTools').hidden=!anime||part!=='hair';$('garbTools').hidden=!anime||part!=='robe';
   $('haircut').value=draft.haircut||'auto';$('dress').value=draft.outfit||id;
   for(const el of $('atelierTabs').children)el.setAttribute('aria-pressed',String(el.dataset.part===part));
   $('bodyPreset').closest('label').hidden=anime&&part!=='body';
   $('heroName').closest('label').hidden=anime&&part!=='face';
   recent.hidden=(!records().length||anime&&part!=='face');
   advanced.hidden=!face;
   photoState();
   $('useAnime').setAttribute('aria-pressed',anime);
   $('useGLB').setAttribute('aria-pressed',glb);$('useBase').setAttribute('aria-pressed',mode==='quick');
   $('humanoidOptions').hidden=!glb;
   $('lac').hidden=!studio;
   $('importHelp').textContent=studio?'Chỉnh trong Xưởng 3D rồi chọn “Đưa vào game”. Mô hình được lưu trên máy này.':'Trong Humanoit, chọn Export → Rigged model rồi nhập tệp GLB tại đây. Mô hình chỉ lưu trên máy này.';
   $('heroName').value=draft.name;$('bodyPreset').value=id;
   $('baseLabel').textContent=glb||anime?'Kỹ năng chiến đấu':'Ngoại hình và kỹ năng';
   for(const [k] of values){
     const input=inputs[k];input.value=draft[k]??100;input.nextElementSibling.textContent=input.value;
     const noHair=anime&&(k==='length'&&!preview?.hasTail||k==='fringe'&&!preview?.hasSideLocks);
     input.parentElement.hidden=noHair||!(k in draft)||anime&&partOf(k)!==part||glb&&(!draft.key||!preview?.hasFace&&k!=='height');
   }
   for(const [k] of dyes){
     inputs[k].value=draft[k]||'#ffffff';
     inputs[k].parentElement.hidden=!(k in draft)||anime&&partOf(k)!==part||glb&&(!draft.key||!preview?.canDye||k==='lining');
   }
   $('features').hidden=glb&&!draft.key;
   $('dyes').hidden=glb&&!preview?.canDye||anime&&part==='body';
   loading(false);
 }
 function framePart(){
   panel.scrollTop=0;
   view.cam.inspectYaw=part==='hair'?.55:0;
   view.cam.inspectZoom=part==='face'?.276:part==='hair'?.46:1;
   zoomLabel();
 }
 function photoHint(message,state=''){
   $('photoHint').textContent=message;$('photoHint').dataset.state=state;
 }
 function photoState(){
   $('pickPortrait').hidden=!!reference;
   $('referenceSummary').hidden=!reference;
   $('photoCancel').hidden=!scan;
   if(!scan)photoHint(reference?'Ảnh chỉ dùng trong lần chỉnh này.':'Ảnh được xử lý trên thiết bị của bạn.');
 }
 function forgetPhoto(){
   if($('photoDialog').open)$('photoDialog').close();
   reference=beforePhoto=null;
   for(const key of ['photoSmall','photoMap']){
     const c=$(key);c.getContext('2d').clearRect(0,0,c.width,c.height);
   }
   $('faceFile').value='';photoState();
 }
 function cancelScan(){
   if(!scan)return;
   scan.abort();scan=null;loading(false);photoState();
 }
 function showPoints(marks=true){
   if(!reference)return;
   reference.draw($('photoMap'),marks);
   $('togglePoints').setAttribute('aria-pressed',String(marks));
   $('togglePoints').textContent=marks?'Ẩn điểm':'Hiện điểm';
   if(!$('photoDialog').open)$('photoDialog').showModal();
 }
 $('photoCancel').onclick=cancelScan;
 $('photoClear').onclick=forgetPhoto;
 $('viewPoints').onclick=$('photoInspect').onclick=()=>showPoints();
 $('togglePoints').onclick=()=>showPoints($('togglePoints').getAttribute('aria-pressed')!=='true');
 $('closePhoto').onclick=()=>$('photoDialog').close();
 $('photoDialog').onclose=()=>{const c=$('photoMap');c.getContext('2d').clearRect(0,0,c.width,c.height)};
 $('photoUndo').onclick=()=>{
   if(!beforePhoto)return;
   draft=normalize({...draft,...beforePhoto},id);forgetPhoto();bind(makeFighter(id,draft));fields();framePart();
 };
 $('photoChange').onclick=$('pickPortrait').onclick=()=>{if(!busy)$('faceFile').click()};
 $('faceFile').onchange=async e=>{
   const file=e.target.files[0];e.target.value='';
   if(!file||busy||!active||mode!=='anime')return;
   const controller=scan=new AbortController();
   const notify=msg=>{if(scan===controller)photoHint(msg,'busy')};
   loading(true);photoState();status('');notify('Đang mở ảnh…');
   const timeout=setTimeout(()=>{if(scan===controller){cancelScan();photoHint('Kết nối chậm. Hãy chọn lại ảnh để thử lần nữa.','error')}},60000);
   try{
     const {controls,photo}=await portrait(file,controller.signal,notify);
     if(controller!==scan||!active)return;
     const next=normalize({...draft,...controls},id);
     const actor=makeFighter(id,next);
     beforePhoto??=Object.fromEntries([...Object.keys(faceDefaults),...facePaint].map(k=>[k,draft[k]]));
     draft=next;reference=photo;scan=null;
     bind(actor);fields();framePart();
     $('matchCount').textContent='Đã nhận '+photo.count+' điểm';
     photo.draw($('photoSmall'),false);
   }catch(error){
     if(controller!==scan)return;
     scan=null;photoState();loading(false);
     photoHint(!(error instanceof Error)||error.message.startsWith('INVALID_')||!/[À-ỹ]/.test(error.message)?
       'Chưa phân tích được ảnh. Thử chọn ảnh khác hoặc tải lại trang.':error.message,'error');
   }finally{clearTimeout(timeout)}
 };
 $('atelierTabs').onclick=e=>{
   const target=e.target.dataset.part;if(!target||busy||mode!=='anime')return;
   part=target;fields();framePart();status('');
 };
 function rebuild(updates){
   draft=normalize({...draft,...updates},id);
   bind(makeFighter(id,draft));fields();status('');
 }
 $('haircut').onchange=e=>rebuild({haircut:e.target.value});
 $('dress').onchange=e=>{
   const outfit=e.target.value,p=colorsFor(outfit);
   rebuild({outfit,coat:hex(p[0]),lining:hex(p[1]),trim:hex(p[3]),jade:hex(p[5])});
 };
 $('hairTints').onclick=e=>{if(e.target.dataset.tint)rebuild({hair:e.target.dataset.tint})};
 $('themes').onclick=e=>{
   const theme=themes[e.target.dataset.theme];if(!theme)return;
   const [coat,lining,trim,jade]=theme;rebuild({coat,lining,trim,jade});
 };
 function homeCamera(){view.cam.inspectZoom=1;view.cam.inspectYaw=0;zoomLabel()}
 function zoomLabel(){$('zoomActor').textContent=view.cam.inspectZoom<.61?'Toàn thân':'Cận mặt'}
 function quick(resetName=true){
   forgetPhoto();mode='quick';pending=null;id=$('bodyPreset').value||data.selected;
   panel.scrollTop=0;draft=normalize({name:resetName?'':$('heroName').value},id);
   bind(makeFighter(id,draft));fields();homeCamera();status('');
 }
 function anime(n=0,keep=false,reset=false){
   forgetPhoto();part='face';mode='anime';pending=null;
   const source=keep?{...draft,skin:null,lip:null,browTint:null}:{name:reset?'':$('heroName').value};
   draft=normalize({...source,...faceDefaults,...faces[n],humanoit:true,key:null},id);
   bind(makeFighter(id,draft));fields();framePart();status('');
 }
 // Keep the fitted appearance when visiting the other tabs, never the image.
 function stashAnime(){
   if(mode==='anime')animeDraft={id,look:{...draft},part};
 }
 $('useAnime').onclick=()=>{
   if(mode==='anime'||busy)return;
   if(!animeDraft){anime();return}
   id=animeDraft.id;part=animeDraft.part;mode='anime';pending=null;
   draft=normalize(animeDraft.look,id);animeDraft=null;
   bind(makeFighter(id,draft));fields();framePart();status('');
 };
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
     stashAnime();forgetPhoto();mode='glb';draft=normalize({key,name},id);pending=bytes;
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
   animeDraft=null;active=true;part='face';panel.scrollTop=0;show('creator');refreshLibrary();displaySaved();
   if(draft.humanoit)framePart();
   if(!data.appearance){anime();return}
   if(draft.key&&!saved){const key=draft.key;draft=normalize(null,id);fields();useModel(null,key,data.appearance.name)}
 }
 function close(){
   if(scan)cancelScan();
   if(busy)return;
   animeDraft=null;forgetPhoto();active=false;job++;pending=null;
   if(saved?.style)saved.style(normalize(data.appearance,data.selected));
   if(splash)splash.style(normalize({key:preset},'hero'));
   bind(saved||splash);preview=null;show('home');
 }
 function clear(){
   forgetPhoto();job++;view.setAvatar(null);splash?.dispose();splash=null;saved?.dispose();saved=null;delete data.appearance;
 }
 $('create').onclick=open;$('cancelCreate').onclick=close;
 $('heroName').oninput=e=>draft.name=e.target.value;
 $('useBase').onclick=()=>{if(mode!=='quick'){stashAnime();quick()}};
 $('useGLB').onclick=()=>{
   if(mode==='glb')return;
   stashAnime();forgetPhoto();
   if(data.appearance?.key&&saved?.style){displaySaved();return}
   mode='glb';panel.scrollTop=0;fields();status(studio?'Chọn Lạc Thanh Sương hoặc tạo mẫu mới.':'Nhập mô hình từ Humanoit để bắt đầu.');
 };
 $('bodyPreset').onchange=e=>{
   const prev=id;id=e.target.value;
   if(mode==='quick')quick(!draft.name||draft.name===roster[prev][0]);
   if(mode==='anime'){
     draft=normalize({...draft,name:draft.name===roster[prev][0]?'':draft.name},id);
     bind(makeFighter(id,draft));fields();homeCamera();
   }
 };
 $('lac').onclick=()=>useModel(null,preset,'Lạc Thanh Sương');
 $('resetLook').onclick=()=>{
   if(!draft.key&&mode==='glb'){displaySaved();return}
   if(mode==='anime'){
     if(part==='face'){forgetPhoto();rebuild({...faceDefaults,skin:null,lip:null,browTint:null});framePart()}
     else if(part==='body')rebuild({height:100,frame:100,shoulders:100,waist:100});
     else if(part==='hair')rebuild({haircut:'auto',hair:null,fringe:100,length:100});
     else rebuild({outfit:id,coat:null,lining:null,trim:null,jade:null});
     return
   }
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
 if(studio){
   $('showStudio').hidden=false;
   $('openEditor').textContent='Xưởng 3D';
 }
 $('leaveStudio').onclick=()=>$('studioDialog').close();
 $('showStudio').onclick=$('openEditor').onclick=()=>{
   if(busy||!active)return;
   if(!studio){window.open('https://humanoit.dev/editor.html','_blank','noopener,noreferrer');return}
   const frame=$('studioFrame');
   $('studioDialog').showModal();
   if(!editor){
     frame.src='/tu-tien-studio?tutien=1';
     editor=frame.contentWindow;
   }
   frame.focus();
 };
 window.addEventListener('message',e=>{
   if(!studio||!editor||!$('studioDialog').open||e.origin!==location.origin||e.source!==editor||e.data?.type!=='nttt.humanoit')return;
   const raw=e.data.buffer,ok=active&&!busy&&raw instanceof ArrayBuffer&&raw.byteLength<=limit;
   e.ports[0]?.postMessage(ok);
   if(ok){
     $('studioDialog').close();
     useModel(raw,'glb-'+crypto.randomUUID(),(e.data.name==='Untitled'?'Vân Du':e.data.name));
   }
 });
 $('zoomActor').onclick=()=>{view.cam.inspectZoom=view.cam.inspectZoom<.61?1:(draft.humanoit?.276:.255);view.cam.inspectYaw=0;zoomLabel()};
 $('rotateLeft').onclick=()=>view.cam.inspectYaw-=Math.PI/4;
 $('rotateRight').onclick=()=>view.cam.inspectYaw+=Math.PI/4;
 $('testActor').onclick=()=>{perform();zoomLabel()};
 $('confirmCreate').onclick=async()=>{
   if(busy||!active||mode==='glb'&&!draft?.key)return;
   const name=nameOf($('heroName').value);
   if(!name){if(mode==='anime'){part='face';fields();framePart()}status('Hãy nhập đạo hiệu cho nhân vật.',true);$('heroName').focus();return}
   loading(true);
   if(pending)try{await rememberModel(draft.key,pending)}catch{
     loading(false);status('Trình duyệt không lưu được GLB. Kiểm tra dung lượng và quyền lưu dữ liệu.',true);return
   }
   if(!draft.key&&dirty){cancelAnimationFrame(dirty);dirty=0;bind(makeFighter(id,draft))}
   if(saved!==preview)saved?.dispose();
   if(splash!==preview)splash?.dispose();splash=null;
   saved=preview;preview=null;data.selected=id;data.appearance=normalize({...draft,name},id);
   animeDraft=null;forgetPhoto();archive(data.appearance);pending=null;active=false;loading(false);start(data.zone);

 };
 return {restore,open,close,clear,zoomLabel,get id(){return id},get height(){return (draft?.height||100)/100}};
}
