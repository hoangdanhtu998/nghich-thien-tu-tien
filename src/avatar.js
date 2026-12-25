import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

export const studio=document.documentElement.dataset.atelier==='local';
export const limit=160*1024*1024;
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const dbName='nttt-humanoit-1';
async function store(mode,fn){
 const db=await new Promise((resolve,reject)=>{
   const request=indexedDB.open(dbName,1);
   request.onupgradeneeded=()=>request.result.createObjectStore('models');
   request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);
 });
 try{return await new Promise((resolve,reject)=>{
   const tx=db.transaction('models',mode),r=fn(tx.objectStore('models'));
   tx.oncomplete=()=>resolve(r.result);tx.onabort=()=>reject(tx.error);
 });}finally{db.close()}
}
export const rememberModel=(key,bytes)=>store('readwrite',s=>s.put(bytes,key));
export async function readModel(key){
 if(key==='lac-thanh-suong'&&studio){
   const response=await fetch('/tutien/model.glb');
   if(response.ok)return response.arrayBuffer();
 }
 const bytes=await store('readonly',s=>s.get(key));
 if(!bytes)throw Error('Máy này chưa có mẫu đã lưu. Hãy nhập lại GLB hoặc chọn mẫu khác.');
 return bytes;
}
function disposeGroup(root){
 const unique=new Set();
 root.traverse(o=>{
  if(o.geometry)unique.add(o.geometry);
  if(o.skeleton)unique.add(o.skeleton);
  for(const m of [].concat(o.material||[])){
   unique.add(m);
   for(const v of Object.values(m))if(v?.isTexture)unique.add(v);
  }
 });
 unique.forEach(o=>{o.dispose();if(o.isTexture)o.image?.close?.()});
}
export async function loadActor(bytes){
 if(!(bytes instanceof ArrayBuffer)||bytes.byteLength>limit||bytes.byteLength<24)throw Error('Chọn tệp GLB có kích thước tối đa 160 MB.');
 const header=new DataView(bytes);
 if(header.getUint32(0,true)!==0x46546c67||header.getUint32(4,true)!==2||
    header.getUint32(8,true)!==bytes.byteLength||header.getUint32(16,true)!==0x4e4f534a)throw Error('Tệp này không phải GLB 2.0.');
 const doc=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,header.getUint32(12,true))));
 if([...(doc.images||[]),...(doc.buffers||[])].some(a=>a.uri&&!a.uri.startsWith('data:')))throw Error('Hãy xuất GLB với tùy chọn Embedded để kèm vật liệu.');
 const manager=new T.LoadingManager();
 manager.setURLModifier(url=>{if(!/^(blob:|data:)/.test(url))throw Error('GLB cần chứa đầy đủ tài nguyên.');return url});
 const gltf=await new GLTFLoader(manager).parseAsync(bytes,'');
 const model=gltf.scene,root=new T.Group(),body=new T.Group();
 root.name='Player • Humanoit';body.add(model);root.add(body);
 const map=new Map(),mats=[],skinParts=[];
 let sword=null,geometry=0;
 const normalize=s=>s.toLowerCase().replace(/mixamorig|[^a-z0-9]/g,'');
 model.traverse(o=>{
   if(o.isBone)map.set(normalize(o.name),o);
   if(o.name==='Phi_kiem')sword=o;
   if(!o.isMesh)return;
   geometry++;
   o.castShadow=!o.material.transparent;o.receiveShadow=false;o.frustumCulled=false;
   if(o.material.transparent)o.material.depthWrite=false;
   const m=o.material;
   if(m.name==='Character surface')skinParts.push(o);
   if(m.color&&!mats.some(x=>x.mat===m))mats.push({mat:m,color:m.color.clone()});
 });
 model.updateMatrixWorld(true);
 const box=new T.Box3().setFromObject(model),height=box.max.y-box.min.y;
 if(!geometry||!Number.isFinite(height)||height<=.001){disposeGroup(root);throw Error('GLB không có mô hình hợp lệ.')}
 const scale=clamp(1.83/height,.00001,1000);
 body.scale.setScalar(scale);body.position.y=-box.min.y*scale;
 const mixer=new T.AnimationMixer(model),clip=gltf.animations.find(a=>/idle|tinh.tam/i.test(a.name))||gltf.animations[0];
 if(clip)mixer.clipAction(clip).play();
 const rest=new Map();
 const axisX=new T.Vector3(1,0,0),axisY=new T.Vector3(0,1,0),axisZ=new T.Vector3(0,0,1);
 function joint(...keys){
   const node=keys.map(k=>map.get(normalize(k))).find(Boolean);
   if(!node)return null;
   const base=node.parent.getWorldQuaternion(new T.Quaternion()).invert();
   rest.set(node,node.quaternion.clone());
   return (x,y=0,z=0)=>{
     for(const [axis,angle] of [[axisX,x],[axisY,y],[axisZ,z]])if(angle){
       node.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(axis.clone().applyQuaternion(base),angle));
     }
   };
 }
 const spine=joint('spine_04','spine2','chest','spine'),neck=joint('neck_01','neck');
 const limbs=['r','l'].map((k,i)=>{
   const s=i?1:-1,side=i?'left':'right';
   const upper=joint('upperarm_'+k,side+'arm',side+'upperarm'),hand=map.get('hand'+k)||map.get(side+'hand');
   const sh=map.get('upperarm'+k)||map.get(side+'arm')||map.get(side+'upperarm');
   const delta=sh&&hand?hand.getWorldPosition(new T.Vector3()).sub(sh.getWorldPosition(new T.Vector3())):null;
   return {s,upper,drop:delta?Math.max(0,Math.atan2(Math.abs(delta.x),-delta.y)-.37):0,
     fore:joint('lowerarm_'+k,side+'forearm',side+'lowerarm'),thigh:joint('thigh_'+k,side+'upleg',side+'upperleg'),shin:joint('calf_'+k,side+'leg',side+'lowerleg')};
 });
 const brush=[];
 for(const {mat,color} of mats){
   if(mat.name==='Silk' || mat.name==='Ink hair'||mat.name==='Jade'||mat.name==='Champagne gold')brush.push({mat,color});
 }
 const original=skinParts.map(o=>o.geometry.attributes.position.array.slice());
 let playerHeight=1;
 function style(cfg){
   playerHeight=cfg.height/100;
   for(const {mat,color} of brush){
     const key={'Silk':'coat','Ink hair':'hair','Jade':'jade','Champagne gold':'trim'}[mat.name];
     mat.color.copy(color);
     if(cfg[key]){const tint=new T.Color(cfg[key]);if(key==='hair'){mat.color.copy(tint).multiplyScalar(39);mat.color.addScalar(.18)}
       else mat.color.copy(tint)}
   }
   if(doc.asset.generator?.includes('Lac Thanh Suong'))skinParts.forEach((o,i)=>{
     const pos=o.geometry.attributes.position,base=original[i];
     for(let j=0;j<pos.count;j++){
       let x=base[j*3],y=base[j*3+1],z=base[j*3+2];
       if(y<1.45||Math.abs(x)>.088)continue;
       const chin=Math.exp(-(((y-1.507)/.033)**2))*clamp((z-.025)/.05,0,1);
       pos.setX(j,x*(1+chin*(cfg.jaw-100)/100));
       const nose=Math.exp(-(((y-1.551)/.014)**2)-((x/.014)**2))*clamp((z-.105)/.024,0,1);
       pos.setZ(j,z+nose*(cfg.nose-100)*.0002);
     }
     pos.needsUpdate=true;
   });
 }
 const swordOrigin=sword&&sword.position.clone(),baseQ=sword&&sword.quaternion.clone();
 function pose(t,run=0,phase=-1,dash=0){
   for(const [bone,rotation] of rest)bone.quaternion.copy(rotation);
   if(sword){sword.position.copy(swordOrigin);sword.quaternion.copy(baseQ)}
   if(clip)mixer.setTime(t%clip.duration||0);
   const step=Math.sin(t*10.6)*run,attack=phase<0?0:Math.sin(Math.PI*phase);
   const cut=phase<0?0:Math.sin(Math.PI*clamp((phase-.19)/.62,0,1));
   body.scale.set(scale,scale*playerHeight,scale);
   body.position.y=-box.min.y*scale*playerHeight+Math.abs(step)*.038;
   body.rotation.x=.06*run+.13*dash;
   spine?.(.048*run+.06*cut+.009*Math.sin(2.3*t),.32*attack-.63*cut);
   neck?.(-.04*run,.22*cut-.1*attack);
   for(const {s,upper,drop,fore,thigh,shin} of limbs){
     const swing=s*step;
     thigh?.(.34*swing-.11*run);shin?.(.37*Math.max(0,-swing));
     upper?.(-.28*swing-(s<0?.93:.35)*attack,0,-s*(clip?0:drop)+s*.15*attack);
     fore?.(-.18*run-.32*attack);
   }
   if(sword&&attack>0){
     sword.position.x-=1.03*cut;sword.position.z+=.92*attack;sword.position.y+=.29*attack;
     sword.rotateX(-1.25*attack);sword.rotateZ(1.63*cut);
   }
 }
 return {root,style,pose,hasFace:doc.asset.generator?.includes('Lac Thanh Suong'),canDye:brush.length>0,dispose(){mixer.stopAllAction();mixer.uncacheRoot(model);disposeGroup(root)}};
}
