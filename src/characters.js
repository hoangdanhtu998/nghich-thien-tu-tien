// Nghịch Thiên Tu Tiên · sculpted in metres, Y up. Each joint carries one batched surface.
// The 4th–6th colour channels encode roughness, metalness and colour emission.
import * as T from 'three';
import {createAnimeRig} from './humanoit/anime.js';
import {lineages,family} from './lineages.js';
const PI=Math.PI, TAU=PI*2, {sin,cos,sqrt,abs,pow,exp}=Math;
const mix=(a,b,t)=>a+(b-a)*t, clamp=x=>Math.max(0,Math.min(1,x)), G=x=>exp(-x*x);
const vec=a=>new T.Vector3(...a), lerp=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
const presets={
 // brocade, lining, shadows, trim, silk, stone, hair, complexion, size, weapon
 hero:   [0xe3f7ef,0x138d94,0x102b40,0xf6bd5c,0x51e2cc,0x48fff5,0x141625,0xffc2ab,1,.98],
 shade:  [0x30304e,0x7b224e,0x171326,0xc3a1a8,0xd0425f,0xff4779,0x21142a,0xc88468,1.04,.82],
 mage:   [0x633f88,0xb274c7,0x271c42,0xe7af80,0xd792fd,0xea75ff,0xe6c6e0,0xf2bca8,.99,.91],
 brute:  [0x492d36,0x933924,0x261a21,0xbf8759,0xdf8247,0xff5712,0x231712,0xaf6041,1.32,1.02],
 bamboo: [0x206959,0x899442,0x132c2c,0xf9ce78,0xc6ea7a,0xb7ff62,0x273a33,0xbb7a50,1.15,1.21],
 ice:    [0xd2eaff,0x738de1,0x232e61,0xd5e3ff,0x49c5fa,0x7ffaff,0xe0ebff,0xf7ccca,1.02,1.13],
 fire:   [0x78211f,0xe44516,0x281621,0xffb143,0xff8737,0xff530c,0x421215,0xc17a51,1.28,1.24]
};
const paint=(hex,r=.65,m=.04,e=0)=>[...new T.Color(hex).toArray(),r,m,e];
const shade=(c,l)=>[c[0]*l,c[1]*l,c[2]*l,...c.slice(3)];
const alloy=paint(0xd9edff,.26,.58,.15), black=paint(0x0e0915), pearl=paint(0xfffdf1,.24,.1,.23);
const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide});
material.onBeforeCompile=s=>{
 s.vertexShader='attribute vec3 finish; varying vec3 surfaceData;\n'+s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nsurfaceData=finish;');
 s.fragmentShader='varying vec3 surfaceData;\n'+s.fragmentShader
 .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=surfaceData.x;')
 .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=surfaceData.y;')
 .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vColor.rgb*surfaceData.z;');
};
class Batch extends T.Group {
 constructor(parent,name,x=0,y=0,z=0){
  super();this.name=name;this.position.set(x,y,z);if(parent)parent.add(this);
  this.p=[];this.c=[];this.f=[];this.i=[];
 }
 grid(w,h,point,color,closed=false){
   const first=this.p.length/3, step=w+(closed?0:1);
   for(let j=0;j<=h;j++)for(let i=0;i<step;i++){
     const u=i/w,v=j/h,P=point(u,v),C=typeof color==='function'?color(u,v,P):color;
     this.p.push(...P);this.c.push(C[0],C[1],C[2]);this.f.push(C[3],C[4],C[5]);
     if(i<w&&j<h){const a=first+j*step+i,b=first+j*step+(i+1)%step;this.i.push(a,b,a+step,b,b+step,a+step)}
   }
 }
 finish(){
   if(this.p.length){
     const g=new T.BufferGeometry();
     for(let [key,data] of [['position',this.p],['color',this.c],['finish',this.f]])g.setAttribute(key,new T.Float32BufferAttribute(data,3));
     g.setIndex(this.i);g.computeVertexNormals();g.computeBoundingSphere();
     const model=new T.Mesh(g,material);model.name=this.name+' · silk & metal';model.castShadow=true;model.receiveShadow=false;this.add(model);
   }
   delete this.p;delete this.c;delete this.i;delete this.f;
   for(let b of this.children)if(b instanceof Batch)b.finish();
 }
 // Horizontal contours specified by height, half-width, depth and optional offsets.
 lathe(rows,c,n=20,fold=0){
   this.grid(n,rows.length-1,(u,v)=>{
    const [y,x,z=x,oz=0,ox=0]=rows[Math.round(v*(rows.length-1))],a=u*TAU,d=1+fold*cos(8*a+v*.95);
    return [ox+sin(a)*x*d,y,oz+z*cos(a)*d];
   },c,true)
 }
 ball(p,r,c,n=10,h=7){
   this.grid(n,h,(u,v)=>{const q=(v-.5)*PI,a=u*TAU;return [p[0]+r[0]*sin(a)*cos(q),p[1]+r[1]*sin(q),p[2]+r[2]*cos(a)*cos(q)]},c,true);
 }
 // Swept tapered cross sections, parallel transported. Fourth component is radius.
 sweep(points,c,n=7,aspect=1,steps=0,guide=[1,0,0]){
   const path=new T.CatmullRomCurve3(points.map(p=>vec(p.slice(0,3))),false,'catmullrom',.47);
   const h=steps||points.length-1,frames=[];let x=vec(guide);
   for(let j=0;j<=h;j++){
     const v=j/h,t=v*(points.length-1),i=Math.min(points.length-2,Math.floor(t)),d=path.getTangent(v);
     if(abs(x.dot(d))>.97)x=abs(d.z)<.9?vec([0,0,1]):vec([0,1,0]);
     x=x.clone().addScaledVector(d,-d.dot(x)).normalize();
     frames.push([path.getPoint(v),x,x.clone().cross(d),mix(points[i][3],points[i+1][3],t-i)]);
   }
   this.grid(n,h,(u,v)=>{const [p,x,z,r]=frames[Math.round(v*h)],a=TAU*u;return p.clone().addScaledVector(x,r*sin(a)).addScaledVector(z,r*aspect*cos(a)).toArray()},c,true);
 }
 tube(points,r,c,n=6,h=0){this.sweep(points.map(p=>[...p,r]),c,n,1,h)}
}
export const colorsFor=key=>(lineages[key]?.palette??presets[family(key)]).slice();
function build(key,look){
 const id=family(key),custom=lineages[key],gene=i=>custom?custom.seed(i):0;
 const palette=colorsFor(key);
 if(look)for(const [i,field] of [[0,'coat'],[1,'lining'],[3,'trim'],[5,'jade'],[6,'hair'],[7,'skin']]){
   if(/^#[\da-f]{6}$/i.test(look[field]))palette[i]=parseInt(look[field].slice(1),16)
 }
 const [a,b,d,g,h,j,k,s,W,L]=palette;
 const hero=id==='hero',ice=id==='ice',fire=id==='fire',brute=id==='brute',mage=id==='mage',bamboo=id==='bamboo',rogue=id==='shade';
 const female=hero||ice||mage,heavy=fire||brute,high=hero||ice||bamboo||fire;
 const robe=paint(a,.6,.05,.025), trim=paint(g,.28,.65,.14), hem=paint(h,.42,.2,.09), cloth=paint(b,.52,.1,.04),dark=paint(d,.56,.16,.035);
 const leather=shade(dark,.68),jade=paint(j,.22,.24,.8),hair=paint(k,.38,.09,.045),lock=lerp(hair,paint(ice?0xc6d9ed:mage?0xbe6b8d:fire?0xab3520:0x4a5369,.29,.15),.34);
 const skin=paint(s,.64,0,.132),rose=lerp(skin,paint(0xd65562),.52),lips=paint(female?0xc2394b:0x844335,.46,0,.07);
 const root=new Batch(null,'Fighter-'+key),hip=new Batch(root,'Pelvis',0,.94,0),chest=new Batch(hip,'Spine'),head=new Batch(chest,'Head',0,.685,.016),tail=new Batch(head,'Hair tie',0,.078,-.097);
 const signs=[-1,1];
 const cutStyle=look?.humanoit?look.haircut||'auto':'auto';
 // Facial planes. Every profile has independent jaw width/depth, brow,
 // orbital recesses, alae, philtrum, mouth and a sculpted lower lip.
 const jaw=(look?.jaw/100||1)*(custom?clamp(custom.jaw/122+.036*gene(1))*1.22:({hero:.94,shade:.97,brute:1.27,fire:1.2,ice:.865,mage:1.069,bamboo:1.03})[id]);
 const fx=custom?custom.width/100+.045*gene(2):ice?.96:mage?1.037:hero?.995:brute?1.165:fire?1.095:rogue?.982:1.05;
 const slope=custom?.003+gene(3)*.0036:ice?.0055:mage?.0012:hero?.003:brute?.0048:fire?.005:rogue?.0038:.001;
 const sections=[
 [-.112,.001,.057,.053],[-.109,.015,.070,.031],[-.098,.032*jaw,.077,-.008],[-.081,.048*jaw,.079,-.043],[-.060,.064*jaw,.08,-.068],[-.038,.072,.081,-.090],[-.022,.077,.083,-.098],[0,.078,.082,-.102],[.021,.078,.086,-.105],[.048,.080,.087,-.105],[.078,.075,.077,-.098],[.102,.060,.055,-.081],[.12,.033,.021,-.050],[.126,.001,-.013,-.015]];
 function profile(y){
   let i=0;while(i<sections.length-2&&y>sections[i+1][0])i++;
   let p=sections[i],q=sections[i+1],t=clamp((y-p[0])/(q[0]-p[0]));
   return p.map((x,m)=>{const prev=sections[Math.max(0,i-1)][m],next=sections[Math.min(sections.length-1,i+2)][m];return mix(x,q[m],t)+.5*t*(1-t)*((1-t)*(2*x-prev-q[m])+t*(x+next-2*q[m]))});
 }
 const faceXY=(x,y)=>{
   const X=abs(x),eye=G((X-.034)/.023);
   return (look?.nose/100||1)*(custom?custom.nose/100+gene(4)*.14:mage?.91:ice?1.1:female?1:bamboo?1.32:brute?1.09:1.2)*(.011*G(x/.011)*G((y+.012)/.037)+.0137*G(x/.0116)*G((y+.034)/.011)+.0051*G((X-.01)/.006)*G((y+.038)/.006))
    +.0038*G((X-.04)/.023)*G((y+.025)/.021)-.0038*eye*G((y-.001)/.012)+.0033*eye*G((y-.018)/.012)
    +.0038*G(x/.026)*G((y+.061)/.019)+.002*G(x/.017)*G((y+.093)/.009);
 };
 const zface=(x,y)=>{const [,w,front,back]=profile(y),r=clamp(abs(x)/(fx*w));return .5*(front+back+(front-back)*pow(1-pow(r,2.24),.5))+faceXY(x,y)};
 const rig=look?.humanoit?createAnimeRig():null;
 let blink=-1;
 function sculpt(style){
   const b=blink<0?0:blink;
   rig.group.scale.x=.211*fx*(style.faceWidth??100)/100;
   rig.update({smile:style.smile/100,width:style.jaw/100,nose:style.nose/100,noseWidth:(style.noseWidth??100)/100,
    mouthWidth:(style.mouth??100)/100,fullness:(style.fullness??100)/100,lipColor:style.lip,blinkLeft:b,blinkRight:b},s,
    {iris:style.iris,eyeSize:style.eyes/100,tilt:style.tilt/100,eyeOpen:(style.eyeOpen??100)/100,
    eyeSpace:(style.eyeSpace??100)/100,browLift:(style.browLift??0)/100,browColor:style.browTint||(heavy?'#40272a':'#523333'),browDensity:style.brows});
   root.scale.y=style.height/100;
 }
 if(rig){
   rig.group.position.set(0,-.105,-.005);
   rig.group.scale.set(.211*fx,.23,.214);
   head.add(rig.group);
   rig.shading({animeShading:{softness:75,faceLight:32,ink:37,warmth:55}});
   sculpt(look);
   for(const side of signs)if(!heavy){
     const x=side*.095*fx;
     head.ball([x,-.036,.006],[.0045,.0052,.0045],trim);
     head.tube([[x,-.036,.006],[x*1.16,-.068,.022],[x*1.16,-.084,.026]],.001,trim);
     head.sweep([[x*1.16,-.074,.026,0],[x*1.16,-.092,.026,.006],[x*1.16,-.12,.026,0]],jade,6);
   }
 }else{
 const faceN=high?120:76;
 head.grid(faceN,high?96:56,(u,v)=>{
  const y=mix(-.112,.126,v),[,w,f,r]=profile(y),q=u*TAU,x=w*fx*sin(q);
  return [x,y,cos(q)>0?zface(x,y):(f+r+(f-r)*cos(q))*.5];
 },(u,v,[x,y,z])=>{
  const X=abs(x),t=z>0?G((X-.047)/.025)*G((y+.024)/.017)*.7+G(x/.016)*G((y+.035)/.01)*.45+G((X-.033)/.022)*G((y-.009)/.012)*.75:0;
  return shade(lerp(skin,rose,t),1-.13*G((y+.048)/.005)*G(x/.015)-.17*G((y+.107)/.012)-.15*G((y-.051)/.017)-.17*G((X-.065)/.013)-.15*G((y-.011)/.008)*G((X-.034)/.023));
 },true);
 for(const side of signs){
   const pt=(x,y,z=0)=>[x*side,y,zface(x*side,y)+z];
   head.ball([.076*fx*side,-.017,-.002],[.013,.024,.013],rose);
   head.ball([.082*fx*side,-.014,.006],[.006,.015,.006],skin);
   const eye=(u,v)=>{
     const x=mix(.0142+.0023*gene(5),.0514+.0024*gene(6),u)*fx,y=-.0023+slope*u+(v-.393)*(1+gene(7)*.126)*(mage?.0134:ice?.0106:hero?.0119:bamboo?.0094:fire?.0101:.0108)*pow(Math.max(0,sin(PI*u)),.89);
     return pt(x,y,.001+sin(u*PI)*(.003+.002*sin(PI*v)));
   };
   head.grid(22,8,eye,(u,v)=>shade(pearl,(.61+.25*sin(v*PI))*(.67+.33*sin(u*PI))));
   // Iris and limbal ring are clipped to each eyelid.
   const irisColor=custom?paint([0x624934,0x304939,0x6c2d26,0x344968,0x71542b,0x493260][custom.school]):mage?paint(0xb67733):rogue?paint(0x99463f):ice?paint(0x4584bd):lerp(dark,hem,.32);
   head.grid(28,15,(u,v)=>{const [x,y,z]=eye(.217+.51*u,v);return [x,y,z+.00032]},(u,v,[x,y])=>{
     const dx=(abs(x)-.0318*fx)/.0073,dy=(y-.0009)/.00745,r=sqrt(dx*dx+dy*dy);
     return r>1?shade(pearl,.6+.17*sin(v*PI)):r>.88||r<.54?black:shade(irisColor,(.5-.45*dy)*(.82+.18*cos(Math.atan2(dx,dy)*23)));
   });
   const [ix,iy,iz]=eye(.46,.56);head.ball([ix-.002,iy+.0013,iz+.00099],[.0013,.0013,.001],paint(0xffffff,.25,0,.7),7,5);
   const top=[],bottom=[];
   for(let i=0;i<=14;i++){
     const u=i/14;let [x,y,z]=eye(u,1);top.push([x,y+.00065,z+.0008,.00037+.00113*sin(PI*pow(u,1.53)*.81)]);
     const lo=eye(u,0);bottom.push([lo[0],lo[1],lo[2]+.00028,.00014+.00029*u]);
   }
   top.push([...pt(.057*fx,.003+slope,.0009),.00003]);head.sweep(top,black,6);head.sweep(bottom,shade(lips,.44),5);
   head.sweep([[.012,female?.019:.015,.00038],[.023,female?.021:.019,.00166],[.041,.024+(female?0:.003),.00155],[.051,.024,.00113],[.061,.020,.0001]].map(([x,y,r])=>[...pt(x*fx,y+(mage?.004:ice?.002:0)+.0028*gene(8),.0013),r*(female?1:1.61)]),ice?paint(0x65567d):female?paint(0x391d1d):black,7,.64,16,[0,1,0]);
   if(female){
     const lid=[];
     for(let n=0;n<18;n++){
       const u=n/17,[x,y]=eye(.06+u*.91,1);
       lid.push([...pt(abs(x),y+.0028,.00053),.00034*sin(PI*u)]);
     }
     head.sweep(lid,lerp(rose,lips,.21),5);
     for(let n=0;n<6;n++){
       const [x,y,z]=eye(.72+.046*n,1);
       head.sweep([[x,y,z,.00049],[x+.002*side,y+.001,z+.001,.0003],[x+.0035*side,y+.0027,z+.002,.00001]],black,4);
     }
     const [x,y,z]=eye(.56,.20);
     head.ball([x,y,z+.00061],[.00057,.00047,.00025],pearl,6,4);
   }
   head.sweep([[.0038,-.041,.0001],[.0074,-.0415,.00095],[.0106,-.041,.00028]].map(([x,y,r])=>[...pt(x,y,.00038),r]),shade(lips,.18),5,1,5);
   if(!heavy){
    const ex=.101*side;head.ball([ex,-.035,.031],[.0045,.0052,.0045],trim);
    head.tube([[ex,-.036,.031],[ex*1.112,-.070,.043],[ex*1.13,-.099,.043]],.001,trim);
    head.sweep([[ex*1.13,-.075,.043,0],[ex*1.13,-.099,.043,.006],[ex*1.13,-.138,.043,0]],jade,6);
   }
 }
 const lipPoint=(u,v,l)=>{
   const q=2*u-1,x=.021*q*(1+.096*gene(9))*(mage?.924:ice?1.04:female?1:1.12),w=1-q*q;
   const y=.0024*gene(10)+(mage?-.0605:ice?-.0645:-.063)+(ice?.0007:mage?.0038:.0028)*q*q+v*w*(l>0?.0044+.002*G((abs(q)-.31)/.24):-.0056);
   return [x,y,zface(x,y)+.0004+w*(.0027*(1-v)+.0014*sin(v*PI))];
 };
 for(const side of signs)head.grid(26,4,(u,v)=>lipPoint(u,v,side),(u,v)=>lerp(lips,skin,.12*side+.13+.18*(1-sin(PI*u))+.04*v));
 head.sweep(Array.from({length:17},(_,i)=>{const [x,y,z]=lipPoint(i/16,0,1);return [x,y,z+.00029,.0006*sin(i*PI/16)]}),shade(lips,.24),5);
 }
 if(mage){
  const arc=Array.from({length:19},(_,i)=>{const q=i/18*3.67-.26;return [-.009*cos(q),.044-.01*sin(q),.093,.0002+.0024*sin(PI*i/18)];});
  head.sweep(arc,trim,6,.55);
  head.ball([0,.046,.093],[.0028,.0033,.0017],jade);
 }else if(female){head.sweep([[0,.051,.088,0],[0,.039,.090,.0038],[0,.031,.09,0]],hero?lips:jade,6,.5)}

 // Swept bangs and raised parting lead into a tied crown.
 const hairTint=(u,v)=>shade(hair,.7+.29*cos(u*TAU*13+v*3)+.17*sin(u*TAU*29-v*4));
 head.grid(high?64:36,18,(u,v)=>{
   let a=TAU*u,p=cos(a),q=v*(p>0?1.73-.64*pow(p,.72):1.73-.89*p);
   return [.092*fx*sin(q)*sin(a),.008+.13*cos(q),-.012+.112*sin(q)*cos(a)];
 },hairTint,true);
 for(const side of signs){
   for(let m=0;m<(high?8:5);m++){
     const a=m*.006,e=(side>0?.013:-.004);
     head.sweep([
       [e*side,.063+a,.081-a*.85,.005],
       [(.042+a*.38)*side*fx,.057+a,.082-a*.85,.0175],
       [(.071+a*.36)*side*fx,.034+1.28*a,.055-a,.017],
       [(.081-a*.65)*side*fx,.008+1.95*a,-.004-a,.014],
       [(.037-a*.41)*side*fx,.061+a,-.108,.009],
       [.006*side,.092,-.109,.001]
     ],m%3===1?lock:hair,7,.51,12,[0,1,0]);
   }
   if(!heavy||cutStyle!=='auto'){
     const strand=Math.max(.143,(mage?.37:hero?.31:.21)*(side<0?1:.83)*(look?.fringe??100)/100),dx=(hero?.008:0)*side;
     for(let m=0;m<3;m++){
       const off=(m-1)*.007;
       head.sweep([
       [(.024+off)*side,.091,.072,.004],
       [(.064+off)*fx*side,.046,.071,.012],
       [(.075+off)*fx*side,-.023,.051,.010],
       [(.071+off)*side,-.094,.061+dx,.008],
       [(.088+off)*side,-strand*.77,.093+.01*m,.006],
       [(.105+off*3)*side,-strand+.02*m,.104+dx,.0001]
       ],m===1?lock:hair,7,.53,15);
     }
   }
   if(!rig&&(rogue||brute)&&(!custom||custom.n%3===1)){
    // Black silk lower-face wrap and tied ends.
    head.sweep([[.08*side,-.015,-.03,.009],[.082*side,-.045,-.085,.012],[.151*side,-.11,-.19,.018],[.19*side,-.146,-.26,0]],cloth,6,.2,7);
   }
   if(!rig&&(bamboo||fire)&&(!custom||custom.age>=38)){
     for(let m=0;m<4;m++)head.sweep([[.016*side,-.051,.088,.004],[.044*side,-.069-.004*m,.07,.009],[(.079+.004*m)*side,-.12,.054,.005],[.087*side,-.18+.01*m,.008,.0001]],m%2?lock:hair,7,.48,9);
   }
 }
 if(!rig&&(rogue||brute)&&(!custom||custom.n%3===1)){
  head.grid(28,7,(u,v)=>{
    const q=(u-.5)*PI*1.1;
    return [sin(q)*fx*(.084-.022*v),-.018-.098*v-.015*abs(sin(q)),cos(q)*(.107-.028*v)+.002*cos(v*PI*5)]
  },(u,v)=>lerp(dark,cloth,.15+.12*sin(v*17)));
  head.sweep([[-.025,-.036,.101,.0001],[0,-.049,.104,.004],[.025,-.036,.101,.0001]],trim,5);
 }
 if(!rig&&brute&&(!custom||custom.n%3===1)){
   for(let i=-3;i<=3;i++){
     const a=i*.327,x=.085*fx*sin(a),z=.113*cos(a);
     head.sweep([[x,-.036,z,.011],[x*.89,-.066,z*.98,.013],[x*.64,-.111+.016*abs(i),z*.86,.001]],i===0?trim:i%2?shade(trim,.4):dark,5,.35);
   }
 }
 if(cutStyle==='fringe'){
   for(let i=-5;i<=5;i++){
     const a=i/5;
     head.sweep([[-.036*fx,.112,-.021,.008],[-.042*fx,.092,.061,.012],
       [(a*.041-.012)*fx,.066,.089-.009*a*a,.013],[(.02+a*.044)*fx,.045,.093-.015*a*a,.010],
       [(.035+a*.036)*fx,.008+.029*a*a,.092-.02*a,.00002]],i%3?hair:lock,8,.45,16);
   }
 }
 const pony=cutStyle==='auto'?(custom?custom.hair%3!==0:hero||ice||mage||fire):cutStyle==='flow'||cutStyle==='fringe';
 if(pony){
   head.ball([0,.101,-.084],[.069,.065,.071],hair,18,12);
   for(let n=0;n<7;n++){
     const q=(n-3)/3;
     head.sweep([[q*.04,.06,-.052,.012],[q*.053,.116,-.043,.015],[q*.041,.153,-.078,.013],[q*.049,.126,-.139,.016],[q*.031,.073,-.14,.001]],n%3?hair:lock,7,.63,11);
   }
   const len=(custom?.42+.083*custom.hair:hero?.90:ice?.99:mage?.71:.59)*(look?.length??100)/100;
   for(let n=0;n<(high?15:8);n++){
     const k=(n%7-3)/3,f=Math.floor(n/7),l=len*(.8+.17*cos(n*2.6));
     tail.sweep([
       [.025*k,.032,-.006,.012],[.041*k,.013,-.062,.021],
       [.066*k,-.098,-.097-.017*f,.021],
       [.085*k+.017,-l*.45,-.075-.037*f,.019],
       [.089*k-.039,-l*.72,-.106-.041*f,.015],
       [.123*k-.006,-l,-.23-.049*f,.0001]
     ],n%4?hair:lock,7,.69,17);
   }
   // Two ribbons are fastened under the clasp, on the outside of the hair.
   for(const side of signs){
     const strip=(u,v)=>[side*(.031+.094*v+.045*sin(7*v)+.026*(u-.5)*(1-v*v)),.023-v*(side>0?.81:.69)+.036*u*v,-.055-.075*sin(PI*v)-.22*v*v+.016*u];
     tail.grid(4,20,strip,side>0?hem:cloth);
     tail.tube(Array.from({length:18},(_,n)=>strip(0,n/17)),.0018,trim,5);
   }
 }else if(cutStyle==='twin'){
   for(const side of signs){
     const x=.09*fx*side;
     head.ball([x,.082,-.057],[.046,.048,.05],hair,24,16);
     for(let n=-2;n<=2;n++)head.tube(Array.from({length:25},(_,i)=>{
       const t=TAU*i/24;
       return [x+.04*cos(t),.082+.04*sin(t),-.057+.012*n];
     }),n===0?.0035:.006,n===0?trim:lock,6,25);
     const length=.52*(look.length??100)/100;
     for(let i=-1;i<=1;i++)tail.sweep([[x,.006,.04,.011],[x*1.21,-.08,.028,.016],
       [x*1.5,-length*.41,-.044+.014*i,.014],[x*1.65,-length*.72,-.072+.014*i,.009],
       [x*1.36+.022*i,-length,-.15,.0001]],i?hair:lock,7,.69,17);
   }
 }else if(!bamboo||cutStyle==='bun'){
   head.ball([0,.128,-.036],[.056,.049,.056],hair);
   head.lathe([[.132,.056,.056,-.036],[.138,.059,.059,-.036],[.154,.051,.051,-.036]],trim);
 }
 if(bamboo){
   head.lathe([[.026,.258,.258,-.018],[.036,.258,.258,-.018],[.108,.125,.125,-.018],[.174,.066,.066,-.018],[.177,.001,.001,-.018]],(u,v)=>lerp(dark,cloth,.31+.16*cos(u*64*PI)),64);
   head.lathe([[.026,.262,.262,-.018],[.034,.262,.262,-.018]],trim,60);
   for(let n=0;n<24;n++){const q=TAU*n/24;head.tube([[.259*sin(q),.036,.259*cos(q)-.018],[.129*sin(q),.11,.129*cos(q)-.018],[.067*sin(q),.176,.067*cos(q)-.018]],.0018,trim,4)}
   for(const side of signs)head.tube([[.106*side,.089,.009],[.081*side,-.028,.027],[.036*side,-.109,.044],[0,-.135,.048],[.02*side,-.236,.094]],.003,dark);
   if(!rig)for(let m=-3;m<=3;m++)head.sweep([[m*.012,-.076,.072,.011],[m*.009,-.12,.083,.012],[m*.006,-.207+.004*m,.087,.006],[m*.01,-.244,.073,.0001]],m%2?lock:hair,7,1,8);
 }else if(heavy&&(!custom||custom.n%2===1)){
   for(let side of signs){
    head.sweep([[.06*side,.031,.023,.037],[.108*side,.074,.008,.028],[.13*side,.12,.002,.022],[(fire?.17:.129)*side,fire?.219:.153,.055,.0001]],(u,v)=>lerp(leather,fire?jade:trim,pow(v,2)),8,1,11);
    head.sweep([[0,.047,.094,.011],[.081*side,.063,.062,.017],[.106*side,.04,.018,.028],[.103*side,-.058,.016,.009]],trim,6,.55);
   }
 }else{
   for(let side of signs){
    const length=ice?.127:mage?.09:.084;
    head.sweep([[0,.062,.089,.002],[.054*side,.066,.076,.003],[.096*side,.084,.02,.004],[.071*side,.106,-.054,.004],[0,.118,-.049,.002]],trim,7,1,12);
    for(let n=0;n<5;n++){
      const x=.061+.008*n,y=.088-.0075*n,z=.05-.015*n;
      head.sweep([[.046*side,.067,.061,.001],[x*side,y,z,.0075],[(x+length*(.23+.04*n))*side,y+length*(.84-.106*n),z-.032,.0001]],n%2?trim:hem,6,.36,8);
      head.ball([x*side,y,z+.004],[.004,.006,.004],jade,7,5);
    }
    head.tube([[0,.067,.089],[.037*side,.083,.083],[.064*side,.114,.052],[.011*side,.151,-.022]],.0023,trim,6,11);
   }
   head.sweep([[0,.049,.092,0],[0,.069,.094,.009],[0,.107,.077,.001]],trim,6,.61);
   head.sweep([[0,.052,.099,0],[0,.067,.102,.005],[0,.082,.098,0]],jade,6,.66);
   if((ice||mage)&&(!custom||custom.hat>2))for(let n=-3;n<=3;n++){
    head.sweep([[.018*n,.089,.037,.017],[.026*n,.137,.029,.012],[.045*n,.231-.017*abs(n),-.016,.00001]],n%2?trim:jade,5,.53);
   }
 }
 // Mandarin collar, shaped torso, folded textile wrap and layered waistpiece.
 const bust=female?.117:.125,torsoW=(female?.158:.18)*W;
 chest.lathe([[.415,.083,.072,.014],[.478,.068,.067,.003],[.548,.049,.051,0],[.626,.047,.047,-.002],[.664,.058,.055,.003]],skin,24);
 const bodice=[
  [-.095,.145*W,.114],[-.042,.16*W,.118],[.02,.154*W,.112],[.109,.123*W,.089],[.17,.115*W,.085],
  [.217,.122*W,.09],[.292,.145*W,.101,.006],[.35,torsoW,bust,.016],[.398,torsoW,.11,.014],[.453,torsoW,.092,.004],[.48,.157*W,.085,.002],[.492,.116*W,.075],[.503,.071*W,.061],[.507,.01,.02]];
 chest.lathe(bodice,(u,v)=>lerp(robe,cloth,.095+.07*cos(u*TAU*9+v*6)),36,.021);
 chest.lathe([[.455,.092,.084,.008],[.51,.076,.067],[.541,.06,.054]],dark);
 chest.lathe([[.53,.065,.057],[.54,.061,.055]],trim);
 for(let side of signs){
   const collarRow=[[.066,.506,.045],[.081,.469,.086],[.062,.431,.108],[.029,.386,.134],[-.015,.347,.139],[-.071,.289,.102],[-.105,.248,.074],[-.116,.197,.058]];
   const band=(u,v)=>{
     const we=(u-.5)*.045,[x,y,z]=collarRow[Math.round(v*7)];
     return [(x+we)*side*W,y-we*.65,z+(side>0?.011:.002)+.004*sin(PI*u)];
   };
   chest.grid(6,7,band,(u,v)=>u<.12||u>.89?trim:u>.65?robe:cloth);
   for(let q of [0,1]) chest.tube(collarRow.map((_,n)=>band(q,n/7)),.0028,trim,6);
   // Curved embroidery radiates from the clasp.
   for(let m=0;m<3;m++)chest.sweep([
     [.024*side,.204,.107,.002],[(.055+m*.019)*side*W,.249,.093-.01*m,.005],
     [(.098+m*.012)*side*W,.287+.018*m,.088-.012*m,.003],
     [(.141+m*.005)*side*W,.342+.033*m,.083-.012*m,.0001]
   ],m===1?hem:trim,6,.48,10);
   chest.sweep([[0,.2,-.098,.003],[.121*side*W,.279,-.066,.016],[.144*side*W,.399,-.056,.019],[.096*side*W,.487,-.068,.01]],cloth,7,.55,10);
   chest.tube([[0,.205,-.104],[.117*side*W,.283,-.074],[.138*side*W,.394,-.067],[.095*side*W,.485,-.077]],.0038,trim,6,11);
 }
 const girdle=[[.053,.153*W,.113],[.08,.145*W,.106],[.12,.13*W,.1],[.162,.128*W,.098],[.192,.132*W,.098],[.205,.134*W,.096]];
 chest.lathe(girdle,dark,28);
 for(const [y,w,r] of girdle)chest.lathe([[y-.004,w+.002,r+.004],[y+.004,w+.002,r+.004]],y===.12?hem:trim,28);
 const gem=(part,x,y,z,size,metal,stone)=>{
  part.sweep([[x,y-size,z,.00001],[x,y,z,size*.71],[x,y+size,z,.00001]],metal,5,.34);
  part.sweep([[x,y-size*.64,z+size*.186,.0001],[x,y,z+size*.26,size*.42],[x,y+size*.64,z+size*.186,.0001]],stone,5,.4);
 };
 gem(chest,0,.128,.106,.066,trim,jade);
 gem(chest,0,.127,-.118,.046,trim,hem);
 gem(chest,0,.365,.145,.031,trim,jade);
 for(let side of signs){
  for(let n=1;n<=5;n++){
   const angle=n*.31;
   gem(chest,sin(angle)*.136*W*side,.138,.105*cos(angle),.031,n%2?cloth:trim,n%2?trim:hem);
  }
  for(let m=0;m<2;m++){
    const ribbon=Array.from({length:17},(_,i)=>{const k=i/16,q=PI*k;return [side*W*(.042+.117*sin(q*.61)),.113-(.076+.035*m)*sin(q),.118*cos(q*.61)+.031*sin(q)]});
    chest.tube(ribbon,.0021,trim,4);
    for(let n of [3,6,9,12,15])chest.ball(ribbon[n],[.005,.006,.005],n===9?jade:trim,6,4);
  }
 }


 // Distinctive drapery anchored at the clavicles or the upper spine.
 if(rogue){
   for(let j=0;j<4;j++)chest.lathe([[.426+j*.026,.159-j*.018,.119-j*.012,.01],[.457+j*.026,.136-j*.017,.112-j*.012,.01]],(u,v)=>shade(j%2?cloth:dark,.74+.2*sin(TAU*u*4+v)),36,.09);
   for(const side of signs)chest.sweep([[0,.524,-.075,.044],[.164*side,.474,-.148,.036],[.223*side,.177,-.222,.027],[.334*side,.016,-.394,.001]],side>0?cloth:hem,7,.16,18);
 }
 if(mage&&(!custom||custom.n%2)){
   const halo=(a,r)=>[r*cos(a),.685+r*sin(a),-.204];
   for(const k of [.251,.267])chest.tube(Array.from({length:65},(_,i)=>halo(TAU*i/64,k)),.0028,trim,6);
   for(let j=0;j<12;j++){
     const a=TAU*j/12;
     chest.sweep([[...halo(a,.217),.0001],[...halo(a,.26),.011],[...halo(a,.283+(j%3?0:.031)),.0001]],j%3?trim:jade,6,.42);
     chest.ball(halo(a+.26,.26),[.005,.005,.005],jade,6,4);
   }
 }
 if(ice||bamboo){
   const r=bamboo?.318:.252;
   for(let j=0;j<2;j++){
     const mantle=(u,v)=>{
       const q=TAU*u,a=.074+(r-.074)*v-.046*j*v+.004*cos(q*34);
       return [sin(q)*a,.54-.108*v-(bamboo?.16:.092)*v*v*(1-.5*j)-.02*v*v*cos(q*(bamboo?41:11))+.03*j,cos(q)*a*.72+.008];
     };
     chest.grid(112,10,mantle,(u,v)=>shade(bamboo?(j?cloth:dark):(j?robe:cloth),.86+.14*cos(u*TAU*(bamboo?41:11))),true);
     chest.tube(Array.from({length:121},(_,i)=>mantle(i/120,1)),.0036,trim,5);
   }
   gem(chest,0,.415,bamboo?.172:.16,.048,trim,jade);
 }
 if(heavy){
   for(let j=0;j<4;j++){
     const row=(u,v)=>{
       const q=(u-.5)*PI,rad=torsoW*(1.12-.065*j);
       return [rad*sin(q),.461-j*.046-.061*v-.046*pow(cos(q),6),(.175-.011*j+.008*v)*cos(q)];
     };
     chest.grid(32,5,row,(u,v)=>v>.91?trim:shade(j%2?cloth:dark,.76+.2*cos(u*TAU*6)));
     chest.tube(Array.from({length:33},(_,i)=>row(i/32,1)),.004,trim);
   }
   gem(chest,0,.335,.179,.078,trim,jade);
 }
 const legs=[],arms=[],skirts=[];
 const length=custom?.58+.031*(custom.cut%10):hero?.88:ice?.94:mage?.85:brute?.5:rogue?.6:.77;
 const flare=(heavy?.32:ice?.393:mage?.367:hero?.34:rogue?.22:.28)*W;
 const widthAt=v=>mix(.158*W,flare,pow(v,1.65))+.022*sin(PI*v);
 const skirtSkin=(u,v,add=0)=>{
   const angle=u*TAU;
   const ripple=.012*cos(16*angle+2*v)+.006*cos(25*angle-v);
   const radius=widthAt(v)+add+.014*sin(PI*v)+ripple*(.33+.72*v);
   return [sin(angle)*radius,.077-length*v,.86*cos(angle)*radius-.036*v*v];
 };
 const coat=new Batch(hip,'Train',0,0,0);
 coat.grid(96,20,(u,v)=>skirtSkin(u,v,-.013),(u,v)=>shade(v>.963?cloth:dark,.86+.14*cos(32*PI*u+v*2)),true);
 for(const side of signs){
   const sidePart=new Batch(coat,'Skirt.'+side);
   skirts.push(sidePart);
   const panel=(u,v)=>{
     const phi=side*(.006+.062*v*v+u*(.495-.083*v*v));
     const [x,y,z]=skirtSkin(phi,v,.013);
     return [x,y+v*(.013+.066*pow(sin(u*PI*2),2)+.009*sin(28*u)),z];
   };
   sidePart.grid(60,20,panel,(u,v)=>{
     let base=hero?robe:heavy?dark:cloth;
     if(ice&&u<.32)base=lerp(robe,cloth,.1+.64*v);
     if(mage)base=lerp(robe,cloth,.26+.23*cos(u*TAU*5)+.33*v);
     if(rogue&&v>.6)base=leather;
     if(v>.926||u<.04||u>.949)base=dark;
     if(v>.98||u<.017||u>.978)base=trim;
     return shade(base,.84+.14*cos(u*TAU*8+v*2));
   });
   for(const u of [.018,.049,.956]){
     sidePart.tube(Array.from({length:19},(_,i)=>panel(u,i/18)),.0025,trim,5);
   }
   for(const v of [.91,.955,.99]){
     sidePart.tube(Array.from({length:52},(_,i)=>panel(i/51,v)),.0029,v===.955?hem:trim,5);
   }
   for(let j=0;j<6;j++){
     const a=j*.15+.075;
     const wave=Array.from({length:19},(_,i)=>{
       const v=i/18,uv=a+.048*sin(v*TAU+.3);
       const [x,y,z]=panel(uv,.91-.23*v);
       return [x*1.005,y,z*1.01,.0001+.003*sin(PI*v)];
     });
     sidePart.sweep(wave,j%2?hem:trim,5,.47);
   }
   const tabard=(u,v)=>{
     const w=(.055+.03*v)*W;
     const x=side*(u*w+.018*v*v);
     return [x,.059-v*(length*.86+.065*(1-u)),.155+.87*(widthAt(v)-.15*W)-.032*v*v+.008*sin(u*PI*3)];
   };
   sidePart.grid(12,15,tabard,(u,v)=>u>.89||v>.945?trim:hero?cloth:robe);
   for(let i=0;i<4;i++){
     const [x,y,z]=tabard(.41,.2+i*.163);
     gem(sidePart,x,y,z+.009,.017+i*.004,trim,hem);
   }
   const thigh=new Batch(hip,'Thigh.'+side,.096*side*W,0,0);
   const knee=new Batch(thigh,'Knee.'+side,0,-.444,.006);
   const foot=new Batch(knee,'Foot.'+side,0,-.417,-.006);
   legs.push({thigh,knee,foot,side});
   if(length<.7)thigh.lathe([[-.493,.058],[-.399,.071],[-.216,.087],[0,.095]],dark,16,.046);
   knee.lathe([[-.429,.048],[-.32,.058],[-.213,.064],[-.13,.061],[-.041,.071],[.025,.059]].slice(0,length>.76?3:6),leather,18);
   for(const y of length>.76?[-.336]:[-.336,-.176,-.148])knee.lathe([[y,.066],[y+.009,.066]],trim,16);
   foot.lathe([[-.079,.057,.125,.05],[-.063,.059,.127,.05],[-.043,.061,.126,.046],[-.017,.052,.099,.028],[.01,.05,.07,.013],[.066,.049,.05]],(u,v)=>v<.21?shade(leather,.5):leather);
   foot.lathe([[-.064,.059,.129,.049],[-.057,.059,.129,.049]],trim);
   foot.sweep([[0,.024,.051,.009],[0,-.007,.105,.011],[0,-.03,.179,.003]],trim,6,.53);
   const arm=new Batch(chest,'Arm.'+side,side*torsoW,.439,.001);
   const elbow=new Batch(arm,'Elbow.'+side,0,-.299,0);
   const hand=new Batch(elbow,'Wrist.'+side,0,-.256,0);
   arms.push({arm,elbow,hand,side});
   const r=heavy?.107:.072;
   arm.ball([0,-.031,0],[r*1.08,r*1.13,r*1.11],robe,20,14);
   if(hero||mage){
     // Overlapping petal-shaped shoulder pieces sit over the sleeve seam.
     const cap=(u,v)=>{
       const a=TAU*u,theta=.10+v*(1.92+.39*pow(abs(sin(a*2)),2)),radius=(r+.015+.004*cos(8*a))*sin(theta);
       return [radius*sin(a),-.025+(r+.008)*cos(theta),radius*cos(a)];
     };
     arm.grid(56,12,cap,(u,v)=>v>.90?dark:v>.75?cloth:shade(robe,.8+.18*cos(u*8*TAU)),true);
     for(const v of [.73,.89,.994])arm.tube(Array.from({length:57},(_,i)=>cap(i/56,v)),v<.8?.0019:.0028,trim,6);
     for(let i=0;i<8;i++){
       const u=i/8;
       arm.tube(Array.from({length:15},(_,j)=>cap(u,j/14*.78)),.0016,trim,5);
       const [x,y,z]=cap(u,.83);
       arm.ball([x,y,z],[.0043,.0057,.0043],i%2?trim:jade,7,5);
     }
   }
   arm.lathe([[-.343,r*1.11],[-.29,r*1.19],[-.208,r*1.05],[-.1,r],[-.034,r*1.04],[.014,r*.87]],(u,v)=>v<.16?cloth:robe,32,.07);
   const width=custom?.068+.014*(custom.cut%5)+.017*custom.sleeve:heavy?.085:mage?.166:ice?.147:hero?.127:rogue?.061:bamboo?.103:.098;
   const sleeve=(u,v)=>{
     const a=u*TAU,f=mix(r,width,v)*(.96+.067*cos(a*10+v*2));
     return [f*sin(a),.012-v*(.23+.024*cos(a*3)*v),f*cos(a)-v*v*(width-.06)];
   };
   if(heavy||rogue){
     for(let i=0;i<4;i++){
       const y=-.04-i*.041,radius=mix(r,width,i/4)+.007;
       elbow.lathe([[y-.033,radius],[y-.026,radius*1.14],[y,radius*1.08]],(u,v)=>v===0?trim:i%2?leather:dark,18);
     }
   }
   if(hero||mage||ice){
     for(let j=0;j<10;j++){
       const cx=.022+j*.10;
       for(const dir of signs){
         const leaf=[];
         for(let i=0;i<=12;i++){
           const t=i/12;
           const [x,y,z]=sleeve(cx+dir*(.032*sin(PI*t)+.008*t),.8-.43*t);
           leaf.push([x*1.023,y,z*1.023,.0002+.0024*sin(PI*t)]);
         }
         elbow.sweep(leaf,j%2?trim:cloth,5,.75);
       }
     }
   }
   elbow.grid(48,18,sleeve,(u,v)=>v>.93?trim:v>.8?dark:shade(hero||ice?robe:cloth,.83+.17*cos(u*TAU*10+v*2)),true);
   for(const v of [.13,.78,.88,.99])elbow.tube(Array.from({length:35},(_,j)=>sleeve(j/34,v)),.003,v===.88?hem:trim,5);
   elbow.lathe([[-.27,.035],[-.24,.04],[-.13,.055],[.026,r]],leather,14);
   elbow.lathe([[-.247,.04],[-.231,.042]],trim,14);
   if(heavy||bamboo||ice||rogue){
     for(let row=0;row<(heavy?5:3);row++){
       const base=.074-.036*row;
       const rad=r*(1.12+.08*row);
       arm.lathe([[base-.055,rad,rad,0,side*.022],[base-.045,rad,rad,0,side*.021],[base+.016,rad*.69,rad*.79]],(u,v)=>v===0?trim:row%2?dark:cloth,16);
     }
     gem(arm,0,.01,r+.008,.041,trim,jade);
   }
   if(ice||fire||brute){
     for(let j=0;j<4;j++){
       arm.sweep([[0,.01,0,.044],[side*(.083+.016*j),.041,-.048+j*.023,.036],[side*(.14+.03*j),.12+.024*j,-.079+j*.026,.0001]],ice?hem:j%2?trim:dark,6,.49);
     }
   }
   hand.ball([0,-.043,0],[.036,.056,.034],skin,13,8);
   for(let j=0;j<4;j++){
     const z=.026-.016*j;
     hand.sweep([[side*.012,-.062,z,.009],[side*.013,-.091,z,.0085],[-side*.015,-.098,z,.008],[-side*.024,-.074,z,.005]],skin,7,1,8);
   }
   hand.sweep([[-side*.019,-.038,.019,.013],[-side*.033,-.064,.021,.012],[-side*.027,-.082,.004,.008]],skin,8,1,6);
 }
 const grip=new Batch(arms[0].hand,'Blade socket',0,-.072,0);
 // Sword local +Y, grip runs through the curled fingers along the palm.
 grip.lathe([[-.18,.014],[-.168,.021],[-.145,.014],[.117,.015],[.132,.02]],leather,14);
 for(let i=0;i<12;i++)grip.lathe([[-.139+.021*i,.016],[-.134+.021*i,.016]],i%3?cloth:trim,10);
 grip.ball([0,-.183,0],[.025,.031,.021],trim);
 gem(grip,0,-.183,.015,.016,trim,jade);
 const bladeW=heavy?.071:rogue?.046:.033;
 if(mage){
   for(let m=0;m<2;m++)grip.tube(Array.from({length:41},(_,i)=>[.144*cos(i/40*TAU),L+.118+.144*sin(i/40*TAU),m*.018]),.008,trim,7);
   grip.ball([0,L+.118,0],[.047,.062,.047],jade);
   grip.lathe([[.115,.016],[L,.017]],trim,12);
 }else{
   grip.lathe([[.122,.04,.017],[.159,bladeW,.014],[L*.73,bladeW*.79,.012],[L-.036,bladeW*.52,.009],[L+.11,.0001,.0001]],(u,v)=>u===.25||u===.75?pearl:heavy?hem:alloy,4);
   grip.sweep([[0,.168,.015,.005],[0,L*.53,.014,.003],[0,L*.91,.01,.0001]],jade,5);
 }
 for(let side of signs){
   grip.sweep([[0,.139,0,.021],[side*.064,.14,0,.018],[side*.104,.178,0,.012],[side*.147,.186,0,.0001]],trim,8,.65,10);
   grip.sweep([[0,.156,.004,.022],[side*.041,.204,.003,.01],[side*.049,.25,0,.0001]],hem,7,.45);
 }
 gem(grip,0,.137,.024,.031,trim,jade);
 const raise=brute||fire, cast=mage||ice, sweep=bamboo||rogue;
 const idle=[-.49,-.26,.837];
 const arc=[
  [0,idle],
  [.13,cast?[-.56,.72,.31]:[-.88,.26,.47]],
  [.26,cast?[.03,.998,.06]:raise?[-.21,.96,.24]:[-.64,.70,.32]],
  [.33,cast?[-.31,.94,.16]:raise?[-.31,.68,.53]:[-.92,.19,.42]],
  [.42,cast?[.28,.24,.94]:[.21,-.23,.97]],
  [.54,cast?[.39,.38,.74]:raise?[.4,-.78,.47]:[.91,sweep?.04:-.29,.25]],
  [.66,cast?[-.29,.96,.1]:[.88,-.21,.46]],
  [.86,[-.23,-.49,.83]],[1,idle]
 ];
 const q=new T.Quaternion(),dir=new T.Vector3(),up=new T.Vector3(0,1,0);
 if(custom){
   const p=custom,N=p.n,rad=.109+.009*(p.hat%3),side=N%2?1:-1;
   const jewelTone=paint(p.palette[5],.31,.39,.33);
   // Hair pins, combs, split crowns, hanging gold chains and temple beads.
   const pins=1+p.hat%4;
   for(let i=0;i<pins;i++){
     const a=.51+i*.22+gene(13)*.19;
     const dir=N%3===1?side:(i%2?1:-1);
     const x=Math.sin(a)*dir,z=.07-.021*i;
     const top=.175+.025*gene(8)-i*.013;
     head.sweep([[x*.041,.06,z,.002],[x*rad,.119,z-.05,.006],[x*rad*1.35,top,z-.086,.0002]],i%2?hem:trim,6,.47);
     const tip=[x*rad*1.28,top-.01,z-.081];
     head.ball(tip,[.008,.011,.008],jewelTone,8,6);
     if(!i||p.hat===1){
       head.tube([tip,[tip[0]*1.14,.064,.006],[tip[0]*1.2,.008,.027]],.0016,trim,5);
       for(let v=0;v<=5;v++)head.ball([tip[0]*1.2,.013-v*.012,.026],[.0035,.005,.0035],v%2?hem:trim,6,4);
     }
   }
   if(cutStyle==='auto'&&p.hair%2===0)for(const side of signs){
     const width=.025+.012*gene(7);
     head.ball([side*.081,.084,-.058],[width,.036,.053],hair,14,10);
     head.sweep([[.077*side,.06,-.062,.011],[.103*side,.014,-.058,.017],[.101*side,-.091,-.034,.012],[.127*side,-.25+.093*gene(6),-.049,.001]],lock,7,.5,13);
   }
   if(cutStyle==='auto'&&p.hair%3===1){
     for(let i=0;i<=6;i++){
       const a=(i-3)/3;
       head.sweep([[side*.029,.102,.064,.009],[side*a*.031,.071,.086,.009],[.058*a,.037+.014*Math.abs(a),.088-.026*a*a,.00001]],i%2?hair:lock,6,.5,8);
     }
   }
   if(p.cut%3===0||p.school===4){
     const cape=(u,v)=>{
       const q=u*2-1;
       return [q*(.18+.205*v)*W,.482-(.83+p.cut*.038)*v+.115*v*q*q,-.134-.31*v+.047*cos(q*17+v*1.8)+.12*q*q];
     };
     chest.grid(48,22,cape,(u,v)=>v>.94||u<.032||u>.968?trim:shade(cloth,.86+.14*cos(u*TAU*5+v)));
   }
   // Six distinct families of embroidery, pendants and talismans.
   for(const s of signs){
     const count=2+p.cut%4;
     for(let i=0;i<count;i++){
       const f=i/count;
       const y=.45-i*.028,z=.141+.013*sin(f*PI);
       const path=Array.from({length:14},(_,m)=>{
         const u=m/13;
         return [W*s*(.017+.14*u),y-.066*sin(PI*u)-f*.021,z*cos(u*1.37)];
       });
       chest.tube(path,.0026,i%2?trim:hem,5);
       if(!i||p.school===3)gem(chest,...path[6],.013+f*.014,trim,jewelTone);
     }
     const len=.14+.057*(p.hat%4);
     const X=s*(.13+.03*gene(3))*W;
     hip.tube([[X,.105,.069],[X*1.21,.013,.109],[X*1.36,-len*.7,.142],[X*1.5,-len,.146]],.0032,trim,5);
     gem(hip,X*1.5,-len,.146,.045,trim,jewelTone);
     if(p.school===2||p.cut===1){
       const arm=arms[s>0?1:0].arm;
       for(let i=0;i<3;i++)arm.sweep([[0,0,.055,.021],[s*(.071+.018*i),.037,.035,.028],[s*(.095+.028*i),.094+.013*i,.002,.0001]],i%2?hem:trim,6,.54);
     }
   }
   if(p.weapon%3===1)for(const side of signs){
     grip.sweep([[.012*side,.143,0,.011],[.082*side,L*.38,0,.018],[.027*side,L*.57,0,.0001]],side>0?trim:alloy,6,.46,10);
   }
   if(p.weapon%3===2)for(let i=0;i<3;i++)grip.tube(Array.from({length:26},(_,j)=>[.054*cos(j/25*TAU),.18+.056*i,.054*sin(j/25*TAU)]),.004,trim,6);
   head.scale.set(1,.97+.038*gene(11),1);
   chest.scale.set(1,.95+(p.height-156)*.0039,1);
 }
 if(rig){
   const shoulder=(look.shoulders??100)/100,waistScale=(look.waist??100)/100;
   const frame=(look.frame??100)/100;
   // Deform the brocade, collar and waist ornaments together. Move arm pivots with the sleeves.
   const widthAt=y=>1+(shoulder-1)*G((y-.43)/.105)+(waistScale-1)*G((y-.145)/.103);
   for(let v=0;v<chest.p.length;v+=3)chest.p[v]*=widthAt(chest.p[v+1]);
   for(const {arm} of arms)arm.position.x*=widthAt(arm.position.y);
   root.scale.x=frame;root.scale.z=.5+.5*frame;head.scale.x/=frame;
 }
 root.finish();
 if(look){const height=(look.height/100)||1;root.scale.y=height;}
 function pose(t,run=0,phase=-1,dash=0){
   if(rig){
     const next=clamp(1-abs((t%4.7)-3.8)/.105);
     if(next!==blink){blink=next;sculpt(look)}
   }
   const stride=sin(t*10.65)*run;
   const active=phase>=0;
   const wind=active?sin(PI*clamp(phase/.42)):0;
   const cut=active?sin(PI*clamp((phase-.23)/.57)):0;
   const recover=active?sin(PI*clamp((phase-.45)/.55)):0;
   const action=active?sin(PI*phase):0;
   const breathe=.004*sin(t*2.7);
   hip.position.y=.94-.02*run-.028*cut-.018*dash;
   coat.rotation.x=-.042*run-.045*cut-.009*sin(t*2.6);
   coat.rotation.y=.036*sin(t*1.9)+.038*wind-.073*cut;
   chest.rotation.set(.14*run+.12*cut+.33*dash+breathe*2,-.48*wind+.31*cut,-.09*cut,'YXZ');
   head.rotation.set(-.1*run-.08*cut+.018*sin(t*1.8),.39*wind-.31*cut+.018*sin(t),.025*stride);
   tail.rotation.set(.09+.25*run+.25*cut+.031*sin(t*3.1),.16*sin(t*1.9)+.23*wind,.08*stride-.1*recover);
   for(let i=0;i<2;i++){
     const {thigh,knee,foot,side}=legs[i];
     const swing=stride*side;
     thigh.rotation.x=.265*swing-.13*run-.105*cut-side*.149*cut;
     thigh.rotation.z=side*(.06+.105*cut);
     knee.rotation.x=.32*run+.23*Math.max(0,-swing)+.27*cut;
     foot.rotation.x=-knee.rotation.x-thigh.rotation.x;
     foot.rotation.y=side*.125;
     skirts[i].rotation.x=.023*swing-.008*cut*side-.006+.009*sin(t*2.6+i);
     skirts[i].rotation.z=side*(.035*run+.039*cut);
     const {arm,elbow,hand}=arms[i];
     const right=side<0;
     arm.rotation.set(-.085-.22*swing+(right?-(raise?1.32:.67)*wind-(cast?1.19:1.26)*cut-.20*recover:-.52*action),
       right?-.48*wind+.37*cut:.24*action,side*(.235+.036*sin(t*2.3+i)+.12*run+(right?.74*wind+.083*cut:.61*action)),'YXZ');
     elbow.rotation.x=-.17-.22*run-(right?.79*wind+.18*cut:.46*action);
     hand.rotation.z=side*(.03+.19*cut);
   }
   const phase01=active?clamp(phase):0;
   let n=0;
   while(n<arc.length-2&&phase01>arc[n+1][0])n++;
   const [a,A]=arc[n],[b,B]=arc[n+1];
   const v=(phase01-a)/(b-a);
   dir.fromArray(lerp(A,B,v));dir.y+=.075*run*sin(t*10.65);
   if(dash){dir.x-=dash*.64;dir.z-=dash*1.51;}
   q.copy(chest.quaternion).multiply(arms[0].arm.quaternion).multiply(arms[0].elbow.quaternion).multiply(arms[0].hand.quaternion).invert();
   grip.quaternion.setFromUnitVectors(up,dir.normalize()).premultiply(q);
   grip.rotateY(-.4+.48*action);
 }
 pose(0);
 return {root,pose,sculpt:rig?sculpt:null,hasTail:pony||cutStyle==='twin',hasSideLocks:!heavy||cutStyle!=='auto',dispose(){rig?.dispose();root.traverse(node=>node.geometry?.dispose())}};
}
export function makeFighter(id,look){
 if(!presets[id]&&!lineages[id])throw Error('Unknown fighter '+id);
 const dressed=look?.humanoit&&(Object.hasOwn(lineages,look.outfit)||Object.hasOwn(presets,look.outfit));
 return build(dressed?look.outfit:id,look);
}
