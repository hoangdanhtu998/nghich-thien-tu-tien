// Adapted from the user’s Vạn Kiếp Tu Tiên source at aa569741.
import * as T from 'three';
import {colors} from './arts.js';
import {getSoftGlowTex} from './vfx_tutien.js';

// Reusable 3D particles and shards. Each school traces a different path.
export function technique(scene){
 const root=new T.Group(),dummy=new T.Object3D(),attr=new T.BufferAttribute(new Float32Array(3*96),3);
 const geo=new T.BufferGeometry();geo.setAttribute('position',attr);
 const mist=new T.Points(geo,new T.PointsMaterial({map:getSoftGlowTex(),size:.24,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
 const blades=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false}),96);
 mist.frustumCulled=blades.frustumCulled=false;
 root.add(mist,blades);scene.add(root);root.visible=false;
 let spec,life=1;
 function cast(a,p,yaw,low=false){
   root.visible=true;root.position.copy(p);root.rotation.y=yaw+(a.i===7?Math.PI:0);
   life=0;spec=a;
   blades.count=low?24:64+2*a.j;geo.setDrawRange(0,blades.count);
   mist.material.color.setHex(colors[a.s]);blades.material.color.copy(mist.material.color).lerp(new T.Color(0xffffff),.28);
 }
 function update(dt){
   if(!root.visible)return;
   life+=dt/.76;
   if(life>=1){root.visible=false;return}
   const t=life,s=spec.s,w=spec.range,p=1-(1-t)**3,n=blades.count;
   mist.material.opacity=.8*Math.sin(t*Math.PI);blades.material.opacity=.92*(1-t*t);
   for(let i=0;i<n;i++){
     const u=i/n,b=i%4,a=u*6.283,q=a*3+t*7,h=.5+.5*Math.sin(i*88.1);
     let theta=(u-.5)*2*Math.acos(spec.cone),r=w*p*(.65+.35*h),y=.75,sx=.035,sy=.15,sz=.035;
     if(spec.i===4)theta=(i%2?1:-1)*(.38+.59*u);
     if(spec.i===9)theta+=i%2?Math.PI:0;
     if(s===0){sy=.2+.34*h;y=.65+Math.sin(q)*.44}
     if(s===1){y=.1+(t*2.7+.35)*h;sy=.07+.24*(1-t);sx=.07;r*=.66+.34*h}
     if(s===2){y=.45+.28*Math.sin(q)+.24*b;r*=1-.1*b;sx=.15;sy=.04}
     if(s===3){theta=theta*.65+Math.sin(q)*.13;y=.25+1.6*h;sy=.06;sz=.14}
     if(s===4){r*=.7+.3*Math.cos(a*5);y=1.1+.7*Math.sin(q);sx=.08;sy=.14;theta+=.12*Math.sin(t*10)}
     if(s===5){theta=(b-1.5)*.22;y=.6+1.3*(1-u);r*=.5+.5*u;sy=.28}
     dummy.position.set(Math.sin(theta)*r,y,Math.cos(theta)*r);
     dummy.rotation.set(s===1?.1:1.36,theta,s===4?q:0,'YXZ');
     dummy.scale.set(sx,sy,sz);dummy.updateMatrix();blades.setMatrixAt(i,dummy.matrix);
     attr.setXYZ(i,dummy.position.x,y,dummy.position.z);
   }
   attr.needsUpdate=blades.instanceMatrix.needsUpdate=true;
 }
 return {cast,update};
}
