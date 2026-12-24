import * as T from 'three';
import {family,tint} from './lineages.js';
import {technique} from './van-kiep/technique.js';
import {bladeTrail,flyingSword} from './geometry.js';
import {glowTexture} from './materials.js';

export function effects(scene){
  const root=new T.Group();scene.add(root);
  const textures=glowTexture(),ancient=technique(root);let lastT=0;
  const pools=new Map();
  const assets={
    trail:bladeTrail(),sword:flyingSword(),ring:new T.RingGeometry(.964,1,72),
    disk:new T.CircleGeometry(1,52),orb:new T.IcosahedronGeometry(1,1),
    streak:new T.OctahedronGeometry(1,0),dust:new T.PlaneGeometry(1,1)
  };
  const particles=[];
  const accent={hero:0x87ffe6,mage:0xea95ff,brute:0xffb25a,shade:0xf4628d,bamboo:0xb0ef62,ice:0x92e0ff,fire:0xff721d};
  function piece(key,x,y,z,color,opacity=1){
    if(!pools.has(key))pools.set(key,{all:[],i:0});
    const pool=pools.get(key);
    if(pool.i===pool.all.length){
      const mat=new T.MeshBasicMaterial({color,side:T.DoubleSide,transparent:true,depthWrite:false,toneMapped:false,
        map:key==='dust'?textures:null,vertexColors:key==='trail',
        blending:['ring','disk','orb','sword'].includes(key)?T.NormalBlending:T.AdditiveBlending});
      const item=new T.Mesh(assets[key],mat);
      root.add(item);pool.all.push(item);
    }
    const m=pool.all[pool.i++];
    m.position.set(x,y,z);m.visible=true;m.scale.setScalar(1);m.rotation.set(0,0,0);
    m.material.color.set(color);m.material.opacity=opacity;
    return m;
  }
  function ground(x,z,r,color,opacity=.9,kind='ring'){
    const m=piece(kind,x,.044,z,color,opacity);
    m.scale.setScalar(r);m.rotation.x=-Math.PI/2;return m;
  }
  function event(kind,source,clock){
    if(kind==='spell'){ancient.cast(source.a,new T.Vector3(source.x,0,source.z),source.yaw);lastT=clock;return;}
    if(['slash','storm','burst','hit','down','dash','summon','wound','bolt'].includes(kind)){
      particles.push({kind,id:source.id,x:source.x,z:source.z,yaw:source.yaw,at:clock,range:source.r||1});
    }
  }
  function draw(t,battle,camera){
    pools.forEach(p=>{p.i=0;});
    ancient.update(Math.max(0,t-lastT));lastT=t;
    let flash=0;
    if(battle){
      const hero=battle.hero;
      ground(hero.x,hero.z,.48,0x9dffec,.7);
      if(hero.puppet){
        const p=hero.puppet;
        ground(p.x,p.z,.51,0x4ffcd9);
        const spirit=piece('orb',p.x,.53+.07*Math.sin(t*4),p.z,0x67f9f1,.86);spirit.scale.set(.165,.34,.165);
      }
      for(const m of battle.zones){
        ground(m.x,m.z,m.r,0xb82a1f,.34,'disk');
        ground(m.x,m.z,m.r,0xff673c);
        ground(m.x,m.z,m.r*(1-m.wait/m.life),0xffdfa0);
      }
      for(const shot of battle.shots){
        const color=accent[shot.id]??0xffc795;
        const orb=piece('orb',shot.x,.94,shot.z,color);orb.scale.setScalar(.127);
        const glow=piece('dust',shot.x,.94,shot.z,color);glow.scale.setScalar(1.56);glow.quaternion.copy(camera.quaternion);
        const shard=piece('streak',shot.x-shot.vx*.057,.94,shot.z-shot.vz*.057,color);
        shard.rotation.y=Math.atan2(shot.vx,shot.vz);shard.scale.set(.1,.1,.38);
      }
    }
    for(let i=particles.length-1;i>=0;i--){
      const p=particles[i],u=t-p.at;
      if(u<0||u>.95){particles.splice(i,1);continue;}
      const school=family(p.id||'hero'),color=tint(p.id)??accent[school]??0xffd284;
      if(p.kind==='slash'||p.kind==='bolt'){
        if(u>.55)continue;
        const spell=school==='mage'||school==='ice'||school==='fire';
        if(!spell&&u<.32){
        const m=piece('trail',p.x,0,p.z,color,(1-u/.32)**1.5);
        m.rotation.y=p.yaw-.24+u*3.25;
        m.scale.setScalar((battle?.93:.66)+u*.95);m.position.y=battle?.04:.34;
        }
        const n=spell?16:school==='bamboo'?5:school==='brute'?13:8;
        if(spell||school==='brute')ground(p.x,p.z,.24+u*(battle?4.2:2.55),color,1-u*1.8);
        for(let j=0;j<n;j++){
          const f=j/(n-1)-.5;
          const a=p.yaw+(spell?Math.PI*2:2.38)*f+.18;
          const r=(spell?.32:.72)+u*(spell?2.1:1.6);
          const x=p.x+r*Math.sin(a),z=p.z+r*Math.cos(a);
          const y=school==='fire'?.19+u*1.1:school==='brute'?.09+.32*Math.sin(u*5.72):.77+.27*Math.sin(j*2.4+u*6);
          const alpha=Math.min(1,1.28-u*2.29);
          const shard=piece('streak',x,y,z,j%3?color:0xffe1ab,alpha);
          shard.rotation.set(school==='fire'?.22:spell?1.6:1.18,a,0,'YXZ');
          shard.scale.set(.022,school==='fire'?.43:school==='ice'?.31:school==='bamboo'?.17:.097,.026);
          if(j%2===0){
            const aura=piece('dust',x,y,z,color,.48*alpha);aura.scale.setScalar(spell?.61:.26);aura.quaternion.copy(camera.quaternion);
          }
        }
        flash=Math.max(flash,5*(1-u/.34));
      }else if(p.kind==='storm'||p.kind==='summon'){
        const r=Math.min(1,u*3.6)*(p.kind==='storm'?p.range:2.3);
        ground(p.x,p.z,r,color,1-u);
        ground(p.x,p.z,r*.87,0xffe6ae,.8-u*.8);
        const count=({bamboo:15,mage:9,fire:19,shade:8,ice:24,brute:12})[school]||12;
        const height=Math.max(0,Math.sin(u*3.21));
        for(let j=0;j<count;j++){
          const a=j*Math.PI*2/count+u*(school==='shade'?4:.66);
          const x=p.x+r*Math.sin(a),z=p.z+r*Math.cos(a);
          const tint=j%3?color:school==='ice'?0xecffff:0xffdd87;
          let y=.65+1.33*height;
          if(school==='brute'||school==='fire')y=.1+height*(.5+.35*Math.cos(j*2.1));
          if(school==='ice')y=.72+.48*Math.cos(j*1.7)+height*.52;
          const sword=piece(school==='hero'||school==='shade'?'sword':'streak',x,y,z,tint,1-u);
          sword.rotation.y=a;sword.rotation.x=-.38-u*1.5;
          if(school==='fire'||school==='brute'){
            sword.rotation.x=school==='fire'?.05:.49;
            sword.scale.set(.145,.38+y*1.55,.14);
          }
          if(school==='ice')sword.scale.set(.082,.88,.084);
          if(school==='mage')sword.scale.set(.19,.36,.19);
          if(school==='bamboo')sword.scale.set(.092,.52,.025);
          if(j%2===0){
            const halo=piece('dust',x,y,z,tint,.67*(1-u));halo.quaternion.copy(camera.quaternion);
            halo.scale.setScalar(1.8);
          }
        }
        flash=Math.max(flash,18*(1-u)**3);
      }else if(p.kind==='dash'){
        ground(p.x,p.z,.4+u,0xafefe2,Math.max(0,1-u*3));
      }else{
        const bright=p.kind==='hit'||p.kind==='down';
        const n=p.kind==='down'?16:8;
        for(let j=0;j<n;j++){
          const a=j*2.39+p.at,r=u*(1.8+Math.sin(j))*p.range;
          const y=(p.kind==='burst'?.1:1.03)+(1.7+Math.cos(j))*u-5*u*u;
          if(y<0)continue;
          const m=piece('streak',p.x+Math.sin(a)*r,y,p.z+Math.cos(a)*r,bright?0xffd482:0xfc6943,1-u);
          m.rotation.set(a,u*3,2*a);m.scale.set(.019,.111*(1-u),.024);
        }
      }
    }
    pools.forEach(p=>{for(let i=p.i;i<p.all.length;i++)p.all[i].visible=false;});
    return flash;
  }
  return {root,event,draw,clear(){particles.length=0;ancient.update(1);}};
}
