import * as T from 'three';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {makeFighter} from './characters.js';
import {roster,arts} from './battle.js';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {strict as assert} from 'node:assert';
const dir=fileURLToPath(new URL('models/',import.meta.url));
await mkdir(dir,{recursive:true});
if(typeof FileReader==='undefined')globalThis.FileReader=class{
  async readAsArrayBuffer(blob){this.result=await blob.arrayBuffer();this.onloadend?.();}
};
const weaponMaterial=new T.MeshStandardMaterial({name:'Sword - gilt fittings',side:T.DoubleSide,vertexColors:true,metalness:.49,roughness:.32});
const surfaces=[
  ['Cloth',.74,.045],['Ornament',.32,.58],['Skin',.67,0],['Hair and stitching',.43,.15],['Jade',.25,.21]
].map(([name,roughness,metalness])=>new T.MeshStandardMaterial({name,side:T.DoubleSide,roughness,metalness,vertexColors:true}));
const entries=[];
const items=Object.keys(roster);
for(const [order,id] of items.entries()){
  if(process.argv[2]&&process.argv[2]!==id)continue;
  const code='VK'+String(order+1).padStart(2,'0')+'_'+id;
  const model=makeFighter(id),nodes=[],bones=[],body=[],graph=new T.Group();
  graph.name=code;
  model.root.updateMatrixWorld(true);
  const add=(node,parent)=>{
    const bone=new T.Bone();
    bone.name=node.name.replace('.-1','_R').replace('.1','_L').replaceAll(/[^a-zA-Z0-9_]/g,'_');
    bone.position.copy(node.position);bone.quaternion.copy(node.quaternion);
    const index=bones.length;
    nodes.push(node);bones.push(bone);parent.add(bone);
    for(const child of node.children){
      if(child.isGroup){add(child,bone);continue;}
      const geom=child.geometry.clone();
      if(bone.name==='Blade_socket'){
        geom.deleteAttribute('finish');
        const weapon=new T.Mesh(geom,weaponMaterial);weapon.name='Weapon_'+id;
        bone.add(weapon);continue;
      }
      const count=geom.attributes.position.count;
      const weights=new Float32Array(count*4),indices=new Uint16Array(count*4);
      for(let i=0;i<count;i++){weights[i*4]=1;indices[i*4]=index;}
      geom.applyMatrix4(child.matrixWorld);
      geom.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4));
      geom.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
      body.push(geom);
    }
  };
  add(model.root,graph);
  const g=mergeGeometries(body),f=g.attributes.finish;
  const bins=surfaces.map(()=>[]);
  for(let i=0;i<g.index.count;i+=3){
    const v=g.index.getX(i);
    const which=f.getZ(v)>.5?4:f.getY(v)>.35?1:f.getY(v)===0?2:f.getX(v)<.49?3:0;
    bins[which].push(v,g.index.getX(i+1),g.index.getX(i+2));
  }
  g.deleteAttribute('finish');
  const all=[];
  bins.forEach((bin,i)=>{if(bin.length)g.addGroup(all.length,bin.length,i);for(const v of bin)all.push(v)});
  g.setIndex(all);
  graph.updateMatrixWorld(true);
  const mesh=new T.SkinnedMesh(g,surfaces);mesh.name='Body_'+id;
  graph.add(mesh);mesh.bind(new T.Skeleton(bones));
  // Rigid skinning per pivot preserves the original procedural joint shapes.
  function clip(title,seconds,samples,sample,loop=false){
    const frames=bones.map(()=>({p:[],q:[]})),time=[];
    for(let j=0;j<=samples;j++){
      const u=j/samples;
      sample(u,seconds*u);time.push(u*seconds);
      for(let k=0;k<nodes.length;k++){
        const n=nodes[k];
        frames[k].p.push(...n.position);
        const a=n.quaternion.toArray(),qs=frames[k].q;
        const flip=j&&a.reduce((v,i,m)=>v+i*qs[qs.length-4+m],0)<0;
        qs.push(...(flip?a.map(x=>-x):a));
      }
    }
    const tracks=[];
    for(let k=0;k<nodes.length;k++){
      let {q,p}=frames[k];
      if(loop){
        const first=new T.Quaternion().fromArray(q),last=new T.Quaternion().fromArray(q,q.length-4);
        const diff=first.multiply(last.invert());
        for(let i=1;i<=samples;i++){
          const u=i/samples,w=u*u*(3-2*u);
          const corrected=new T.Quaternion().fromArray(q,i*4).premultiply(new T.Quaternion().slerp(diff,w));
          corrected.toArray(q,i*4);
        }
      }
      tracks.push(new T.QuaternionKeyframeTrack(bones[k].name+'.quaternion',time,q));
      if(nodes[k].name==='Pelvis')tracks.push(new T.VectorKeyframeTrack(bones[k].name+'.position',time,p));
    }
    return new T.AnimationClip(title,seconds,tracks).optimize();
  }
  const cuts=[
    clip('Idle',3.6,108,u=>model.pose(Math.sin(u*2*Math.PI)*1.05,0,-1),true),
    clip('Run',2*Math.PI/10.65,32,(u,t)=>model.pose(t,1,-1),true),
    clip('Strike',1,100,u=>model.pose(Math.sin(u*Math.PI),0,u),true),
    clip('Dash',.36,18,u=>model.pose(0,0,-1,Math.sin(Math.PI*u)),true)
  ];
  graph.userData={character:roster[id][0],art:arts[id][0],markerSeconds:.42,units:'metres'};
  const binary=await new GLTFExporter().parseAsync(graph,{animations:cuts,binary:true,trs:true});
  const dest=dir+code+'.glb';
  await writeFile(dest,new Uint8Array(binary));
  const data=await readFile(dest),loaded=await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.length),'');
  assert.equal(loaded.animations.length,4);
  let jointCount=0,skinned=0;
  loaded.scene.traverse(n=>{if(n.isBone)jointCount++;if(n.isSkinnedMesh){assert.ok(n.geometry.attributes.color);skinned++;}});
  assert.ok(skinned&&jointCount===bones.length&&loaded.scene.getObjectByName('Weapon_'+id));
  const mixer=new T.AnimationMixer(loaded.scene),action=mixer.clipAction(loaded.animations[2]);action.play();
  const before=new T.Vector3(),after=new T.Vector3(),socket=loaded.scene.getObjectByName('Blade_socket');
  mixer.setTime(0);socket.getWorldPosition(before);mixer.setTime(.42);socket.getWorldPosition(after);
  assert.ok(before.distanceTo(after)>.22);
  const record={code,name:roster[id][0],art:arts[id][0],file:code+'.glb',bones:jointCount,clips:loaded.animations.map(a=>a.name),impactSeconds:.42,bytes:binary.byteLength};
  entries.push(record);
  console.log(record.file,jointCount,'joints',binary.byteLength,'bytes, strike motion',Math.round(before.distanceTo(after)*1000),'mm');
}
if(!process.argv[2])await writeFile(dir+'manifest.json',JSON.stringify(entries,null,2));
