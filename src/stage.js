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

export function stage(canvas,pass,clean){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:clean,powerPreference:'high-performance'});
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFShadowMap;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=.88;
  const camera=new T.PerspectiveCamera(39,1,.045,295),scene=new T.Scene();
  const light=createLightRig(scene,renderer),fx=effects(scene);
  const focus=lens(renderer,scene),foreground=new T.Group();scene.add(foreground);foreground.add(fx.root);
  let world,zone=-1;
  function setZone(next){
    if(zone===next)return;
    world?.dispose();zone=next;
    world=createWorld(scene,zone);
    scene.traverse(o=>{
      if(o.isDirectionalLight&&o.castShadow)o.shadow.mapSize.set(1024,1024);
      if(pass!=='final'&&o.isPoints)o.visible=false;
    });
    scene.overrideMaterial=inspectionMaterial(pass);
    if(pass==='wire'){scene.background=new T.Color(0x061215);scene.fog=null;}
  }
  const pool=new Map(),mountPool=new Map();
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
    renderer.setPixelRatio(clean?1:Math.min(1.55,devicePixelRatio,Math.sqrt(2350000/(w*h))));
    renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
  }
  resize();new ResizeObserver(resize).observe(canvas);
  function draw({t,arena,live=false,profile='hero',phase=-1,battle,portrait=false}){
    setZone(arena);
    pool.forEach(p=>p.foot.visible=p.root.visible=false);mountPool.forEach(m=>m.visible=false);
    camera.clearViewOffset();
    const narrow=camera.aspect<.92;
    let heroRoot;
    if(live){
      const taken={};
      for(const a of [battle.hero,...battle.foes]){
        const i=taken[a.id]??0;taken[a.id]=i+1;
        const model=showActor(a.id,i,a.x,a.z,a.yaw,a.scale,t+i*.51,a.run,a.attack?a.attack.age/a.attack.duration:-1,a.dash/.19);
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
      heroRoot=showActor(profile,0,x,0,cam.inspectYaw+angle,1,t,0,phase,0);
      camera.fov=portrait?31:33;
      const distance=(portrait?3.87:clean?4.37:3.93)*cam.inspectZoom;
      const close=clamp((1-cam.inspectZoom)*2,0,1);
      const h=(portrait?.958+.657*close:.979+.622*close)+(portrait?Math.max(0,cam.inspectZoom-1)*.76:0);
      target.set(x,h+(narrow&&!clean?.075:0),0);
      if(!clean)camera.setViewOffset(canvas.width,canvas.height,narrow?0:-.178*canvas.width,narrow?canvas.height*(.065+.097*close):0,canvas.width,canvas.height);
      camera.position.set(x+Math.sin(angle)*distance,1.28+.35*close,Math.cos(angle)*distance);
    }
    camera.lookAt(target);camera.updateProjectionMatrix();camera.updateMatrixWorld();
    world.update(t,camera);
    const flash=fx.draw(t,live?battle:null,camera);
    light(camera,target,flash,!live);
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
  return {draw,cam,fx,project,aim,renderer};
}
