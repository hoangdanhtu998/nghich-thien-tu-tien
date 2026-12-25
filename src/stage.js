import * as T from 'three';
import {createMountMesh} from './van-kiep/mounts_tutien.js';
import {mounts} from './heritage.js';
import {lens,makeFootprint} from './focus.js';
import {createWorld} from './world.js';
import {makeFighter} from './characters.js';
import {createLightRig} from './lighting.js';
import {inspectionMaterial} from './materials.js';
import {effects} from './motion.js';
import {inspect} from './qa.js';
import {clamp} from './battle.js';
import {getLevel,pixelRatio} from './quality.js';
import {daoVan} from './mechanics.js';

export function stage(canvas,pass,clean){
  const quality=getLevel();
  const renderer=new T.WebGLRenderer({canvas,antialias:quality.aa,preserveDrawingBuffer:clean,powerPreference:'high-performance'});
  renderer.shadowMap.enabled=quality.shadows;
  renderer.shadowMap.type=T.PCFShadowMap;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=.88;
  const camera=new T.PerspectiveCamera(39,1,.045,295),scene=new T.Scene();
  const light=createLightRig(scene,renderer),fx=effects(scene);
  const focus=lens(renderer,scene),foreground=new T.Group();scene.add(foreground);foreground.add(fx.root);
  let world,zone=-1,dao=-1,daoKey=1;
  // Đạo vận: màu sương và hệ số đèn chính theo môn phái. Chỉ cập nhật khi môn phái đổi hoặc vùng đổi.
  function applyDao(school){
    if(school===dao||!scene.fog)return;
    dao=school;const d=daoVan(school);
    scene.fog.color.setHex(d.sky);scene.fog.density=d.fog;daoKey=d.key;
    world?.tint?.(d.sky);
  }
  function setZone(next){
    if(zone===next)return;
    world?.dispose();zone=next;
    world=createWorld(scene,zone);dao=-1;daoKey=1;
    scene.traverse(o=>{
      if(o.isDirectionalLight&&o.castShadow)o.shadow.mapSize.set(quality.shadowSize,quality.shadowSize);
      if(pass!=='final'&&o.isPoints)o.visible=false;
    });
    scene.overrideMaterial=inspectionMaterial(pass);
    if(pass==='wire'){scene.background=new T.Color(0x061215);scene.fog=null;}
  }
  const pool=new Map(),mountPool=new Map();
  let avatar=null;
  const portraitLight=new T.DirectionalLight(0xfff6f0,0);
  scene.add(portraitLight,portraitLight.target);
  const customFoot=makeFootprint();customFoot.visible=false;foreground.add(customFoot);
  function setAvatar(person){
    if(avatar===person)return;
    if(avatar)avatar.root.removeFromParent();
    avatar=person;
    if(person){person.root.visible=false;foreground.add(person.root)}
  }
  function player(id,x,z,yaw,size,t,run,phase,dash){
    if(!avatar)return showActor(id,0,x,z,yaw,size,t,run,phase,dash);
    const {root}=avatar;
    customFoot.visible=pass==='final';customFoot.position.set(x,.004,z);customFoot.rotation.set(-Math.PI/2,yaw,0,'YXZ');
    customFoot.scale.setScalar(size);root.visible=true;root.position.set(x,0,z);root.rotation.y=yaw;
    avatar.pose(t,run,phase,dash);
    return root;
  }
  function ride(actor,p,id,t){
    if(!id)return;
    if(!mountPool.has(id)){
      const rig=createMountMesh(mounts[id]);
      mountPool.set(id,rig);foreground.add(rig);
    }
    const rig=mountPool.get(id),scale=id===1?.83:id===4?.74:.8;
    rig.visible=true;rig.scale.setScalar(scale);rig.rotation.y=p.yaw;
    rig.position.set(p.x,id===1||id===4?.17+.056*Math.sin(t*2.8):0,p.z);
    rig.userData.animate(t,p.run>.1,p.run>.85);
    actor.position.copy(rig.userData.riderOffset).multiplyScalar(scale).applyAxisAngle(new T.Vector3(0,1,0),p.yaw).add(rig.position);
    if(id!==1)actor.position.y-=.12;
  }
  function showActor(id,index,x,z,rot,scale,t,run,phase,dash){
    const name=id+'-'+index;
    if(!pool.has(name)){
      if(pool.size>=10){
        const old=[...pool].find(([k,m])=>!m.root.visible);
        if(old){const [key,m]=old;m.root.removeFromParent();m.dispose();m.foot.removeFromParent();m.foot.geometry.dispose();m.foot.material.dispose();pool.delete(key);}
      }
      const person=makeFighter(id);
      pool.set(name,person);
      person.foot=makeFootprint();foreground.add(person.root,person.foot);
    }
    const model=pool.get(name);
    model.foot.visible=pass==='final';model.foot.position.set(x,.004,z);
    model.foot.rotation.set(-Math.PI/2,rot,0,'YXZ');model.foot.scale.setScalar(scale);
    model.root.visible=true;model.root.position.set(x,0,z);
    model.root.rotation.y=rot;model.root.scale.setScalar(scale);
    model.pose(t,run,phase,dash);
    return model.root;
  }
  const target=new T.Vector3(),offset=new T.Vector3();
  const cam={yaw:0,pitch:.49,zoom:1,mode:0,inspectYaw:0,inspectZoom:1};
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    renderer.setPixelRatio(clean?1:pixelRatio(quality,w,h));
    renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
  }
  resize();new ResizeObserver(resize).observe(canvas);
  function draw({t,arena,live=false,profile='hero',phase=-1,battle,portrait=false,custom=false,creating=false,stature=1}){
    setZone(arena);
    if(battle?.path)applyDao(battle.path.school);
    pool.forEach(p=>p.foot.visible=p.root.visible=false);mountPool.forEach(m=>m.visible=false);
    camera.clearViewOffset();
    customFoot.visible=false;if(avatar)avatar.root.visible=false;
    const narrow=camera.aspect<.92;
    let heroRoot;
    if(live){
      const taken={};
      for(const a of [battle.hero,...battle.foes]){
        const i=taken[a.id]??0;taken[a.id]=i+1;
        const args=[a.x,a.z,a.yaw,a.scale,t+i*.51,a.run,a.attack?a.attack.age/a.attack.duration:-1,a.dash/.19];
        const model=a===battle.hero?player(a.id,...args):showActor(a.id,i,...args);
        if(a===battle.hero){heroRoot=model;ride(model,a,battle.path.ride,t);}
      }
      const p=battle.hero;
      const preset=cam.mode;
      const radius=[9.7,20.5,5.75][preset]*cam.zoom*Math.max(1,.94/camera.aspect);
      const pitch=clamp(cam.pitch+[.05,.53,-.22][preset],.14,1.33);
      const follow=[.87,0,1][preset];
      target.set(p.x*follow,preset===2?1.03:1.08,p.z*follow);
      if(preset===0&&battle.boss){
        const lead=battle.boss;
        target.x+=(lead.x-p.x)*.27;target.z+=(lead.z-p.z)*.27;target.y+=.42;
      }
      target.y+=heroRoot.position.y*.67;
      offset.set(Math.sin(cam.yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(cam.yaw)*Math.cos(pitch));
      camera.position.copy(target).addScaledVector(offset,radius);
      camera.fov=44;
    }else{
      const x=0, angle=clean?0:-.485;
      heroRoot=custom?player(profile,x,0,cam.inspectYaw+angle,1,t,0,phase,0):showActor(profile,0,x,0,cam.inspectYaw+angle,1,t,0,phase,0);
      camera.fov=portrait?31:33;
      const compact=creating&&narrow;
      const distance=(portrait?3.87:clean?4.37:3.93)*cam.inspectZoom*(compact?2.10:1)*(creating?Math.max(1,stature)*(compact?1.05:1.06):1);
      const close=clamp((1-cam.inspectZoom)*2,0,1);
      const h=(portrait?.958+.657*close:.979+.622*close)+(portrait?Math.max(0,cam.inspectZoom-1)*.76:0);
      target.set(x,creating?(.933+.656*close)*stature:h+(narrow&&!clean?.075:0),0);
      if(!clean)camera.setViewOffset(canvas.width,canvas.height,narrow?0:(creating?-.195:-.178)*canvas.width,compact?canvas.height*.247:narrow?canvas.height*(.065+.097*close):0,canvas.width,canvas.height);
      camera.position.set(x+Math.sin(angle)*distance,creating?target.y+.21-.19*close:1.28+.35*close,Math.cos(angle)*distance);
    }
    camera.lookAt(target);camera.updateProjectionMatrix();camera.updateMatrixWorld();
    world.update(t,camera);
    const flash=fx.draw(t,live?battle:null,camera);
    light(camera,target,flash,!live,daoKey);
    portraitLight.intensity=!live&&custom&&avatar?.style?1.44:0;
    portraitLight.position.copy(camera.position).sub(target).normalize().multiplyScalar(2).add(target);
    portraitLight.position.y+=.45;portraitLight.position.x-=.35;
    portraitLight.target.position.copy(target);
    focus(world,camera,foreground,!live&&pass==='final',zone,cam.inspectZoom);
    if(pass!=='final')world.far.visible=false;
    if(pass==='wire')world.close.visible=false;
    renderer.render(scene,camera);
    if(clean)window.__sceneQA=inspect(heroRoot,camera);
    window.__frameReady=true;
  }
  const point=new T.Vector3();
  function project(x,y,z){
    point.set(x,y,z).project(camera);
    return {x:(point.x*.5+.5)*canvas.clientWidth,y:(.5-point.y*.5)*canvas.clientHeight,visible:point.z<1&&point.z>0};
  }
  const ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),0);
  function aim(x,y){
    ray.setFromCamera(new T.Vector2(x/canvas.clientWidth*2-1,1-y/canvas.clientHeight*2),camera);
    return ray.ray.intersectPlane(plane,new T.Vector3());
  }
  return {draw,cam,fx,project,aim,renderer,scene,setAvatar};
}
