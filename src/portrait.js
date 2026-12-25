// Coordinates, reference pixels and the overlay live only for this edit.
// The only values passed to the character save are the editable game controls.
const base='/face-v1/';
let preparing,releaseTimer;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const pct=(v,a,b)=>Math.round(clamp(v,a,b));
const color=rgb=>'#'+rgb.map(v=>pct(v,0,255).toString(16).padStart(2,'0')).join('');
const median=ns=>ns.sort((a,b)=>a-b)[Math.floor(ns.length/2)];
const channels=rows=>[0,1,2].map(i=>median(rows.map(row=>row[i])));
const nextPaint=()=>new Promise(resolve=>requestAnimationFrame(()=>setTimeout(resolve,0)));

async function detector(){
 if(location.protocol==='file:')throw Error('Mở game trên web để dùng tính năng nhận diện ảnh.');
 clearTimeout(releaseTimer);
 if(!preparing)preparing=(async()=>{
   const url=base+'vision_bundle.mjs';
   const {FilesetResolver,FaceLandmarker}=await import(/* @vite-ignore */ url);
   const wasm=await FilesetResolver.forVisionTasks(base.slice(0,-1));
   const detector=await FaceLandmarker.createFromOptions(wasm,{
     baseOptions:{modelAssetPath:base+'face.task',delegate:'CPU'},runningMode:'IMAGE',
     numFaces:2,minFaceDetectionConfidence:.45,minFacePresenceConfidence:.48,outputFaceBlendshapes:true
   });
   return {detector,edges:FaceLandmarker.FACE_LANDMARKS_CONTOURS};
 })().catch(()=>{preparing=null;throw Error('Chưa tải được bộ nhận diện. Hãy kiểm tra kết nối và chọn ảnh lại.')});
 const instance=await preparing;
 clearTimeout(releaseTimer);
 releaseTimer=setTimeout(()=>{instance.detector.close();preparing=null},120000);
 return instance;
}

async function decode(file){
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)||!file.size)throw Error('Chọn ảnh JPG, PNG hoặc WebP.');
 if(file.size>20*1024*1024)throw Error('Ảnh quá lớn. Hãy chọn ảnh tối đa 20 MB.');
 const url=URL.createObjectURL(file),img=new Image();
 try{
   img.src=url;
   await img.decode().catch(()=>{throw Error('Không đọc được ảnh. Hãy chọn ảnh khác.')});
   const w=img.naturalWidth,h=img.naturalHeight;
   if(Math.min(w,h)<108)throw Error('Ảnh quá nhỏ. Hãy dùng ảnh chân dung rõ hơn.');
   const scale=Math.min(1,1440/Math.max(w,h)),canvas=document.createElement('canvas');
   canvas.width=Math.max(4,4*Math.round(w*scale/4));canvas.height=Math.max(1,Math.round(h*scale));
   const context=canvas.getContext('2d',{willReadFrequently:true});
   context.fillStyle='#ddd';context.fillRect(0,0,canvas.width,canvas.height);
   context.drawImage(img,0,0,canvas.width,canvas.height);
   return canvas;
 }finally{URL.revokeObjectURL(url)}
}

function palette(canvas,p,w){
 const {width,height}=canvas,rgba=canvas.getContext('2d').getImageData(0,0,width,height).data;
 function sample(centers,rad,minL=5,maxL=251){
   const pixels=[];
   for(const {x,y} of centers){
     const radius=Math.max(1,w*rad);
     for(let v=Math.max(0,Math.floor(y-radius));v<=Math.min(height-1,y+radius);v++)
      for(let u=Math.max(0,Math.floor(x-radius));u<=Math.min(width-1,x+radius);u++){
        if((u-x)**2+(v-y)**2>radius**2)continue;
        const offset=(v*width+u)*4,r=rgba[offset],g=rgba[offset+1],b=rgba[offset+2],l=(r+2*g+b)/4;
        if(l>minL&&l<maxL)pixels.push([r,g,b]);
      }
   }
   return pixels.length?channels(pixels):null;
 }
 const mid=(a,b,t=.5)=>({x:p[a].x*(1-t)+p[b].x*t,y:p[a].y*(1-t)+p[b].y*t});
 const cheeks=sample([p[50],p[280],p[205],p[425],p[151]],.028,18);
 const iris=sample([469,470,471,472,474,475,476,477].map(i=>mid(i<473?468:473,i,.62)),.006,10,185);
 const lip=sample([mid(14,17),mid(0,13),mid(84,87),mid(314,317)],.008);
 const brow=sample([mid(105,52),mid(334,282),mid(70,46),mid(300,276)],.008,6,179);
 const look={};
 // Soften the effect of shadows and specular highlights on the anime palette.
 if(cheeks){
   const gain=clamp(199/Math.max(36,cheeks[1]),.93,1.21);
   look.skin=color(cheeks.map((c,i)=>c*gain*.83+[247,192,165][i]*.17));
 }
 if(iris){
   const avg=iris.reduce((a,b)=>a+b)/3;
   look.iris=color(iris.map(c=>clamp((c-avg)*1.28+avg*1.18,24,190)));
 }
 if(lip)look.lip=color(lip.map((c,i)=>c*.68+[183,49,63][i]*.32));
 if(brow)look.browTint=color(brow.map(c=>clamp(c*.76,17,119)));
 return look;
}

function measure(canvas,p,scores){
 const d=(a,b)=>Math.hypot(p[a].x-p[b].x,p[a].y-p[b].y);
 const w=d(234,454),h=d(10,152),eyeSpan=d(33,263);
 if(w<80||h<100)throw Error('Mặt trong ảnh hơi nhỏ. Hãy cắt ảnh gần hơn rồi thử lại.');
 if([10,152,234,454,33,263,61,291].some(i=>p[i].x<1||p[i].x>=canvas.width-1||p[i].y<1||p[i].y>=canvas.height-1))
   throw Error('Hãy chọn ảnh thấy đủ trán, cằm và hai bên má.');
 const ex=(p[263].x-p[33].x)/eyeSpan,ey=(p[263].y-p[33].y)/eyeSpan;
 const along=i=>(p[i].x-p[33].x)*ex+(p[i].y-p[33].y)*ey;
 const down=i=>(p[i].y-p[33].y)*ex-(p[i].x-p[33].x)*ey;
 const eyeWidth=(d(33,133)+d(263,362))/2;
 if(!Number.isFinite(eyeSpan)||eyeSpan<w*.48||Math.abs(along(1)/eyeSpan-.5)>.195||Math.abs(ey)>.56||
    Math.min(d(33,133),d(263,362))<.58*eyeWidth)throw Error('Mặt đang nghiêng nhiều. Hãy nhìn thẳng và để lộ cả hai mắt.');
 const open=(d(159,145)+d(386,374))/(2*eyeWidth);
 if(open<.115)throw Error('Hãy chọn ảnh mở mắt, không bị tóc hoặc kính tối che.');
 const brows=(d(105,52)+d(334,282)+d(107,55)+d(336,285))/(4*w);
 const smile=(scores.mouthSmileLeft+scores.mouthSmileRight)/2;
 const controls={
   jaw:pct(98+112*(d(172,397)/w-.78),86,114),
   faceWidth:pct(100+48*(w/h-.78),92,107),
   nose:pct(98+127*(d(1,168)/h-.238)+90*(d(129,358)/w-.264),78,122),
   noseWidth:pct(100+225*(d(129,358)/w-.275),80,120),
   eyes:pct(95+178*(eyeWidth/w-.209)+18*(open-.32),80,110),
   eyeSpace:pct(100+148*(d(468,473)/w-.46),91,109),
   eyeOpen:pct(100+91*(open-.33),80,115),
   tilt:pct(410*(down(133)+down(362))/(2*eyeWidth),-85,85),
   brows:pct(68+850*(brows-.045),34,116),
   browLift:pct(((down(159)-down(105))+(down(386)-down(334)))/w*610-97,-60,60),
   mouth:pct(100+180*(d(61,291)/w-.35),77,128),
   fullness:pct(100+325*((d(0,13)+d(14,17))/w-.106),70,145),
   smile:pct(Number.isFinite(smile)?9+smile*91:21+620*((down(13)+down(14)-down(61)-down(291))*.5/w),0,100),
   ...palette(canvas,p,w)
 };
 if(!Object.values(controls).every(v=>typeof v==='string'||Number.isFinite(v)))throw Error('Chưa đo được tỉ lệ. Hãy thử một ảnh rõ hơn.');
 return controls;
}

function reference(canvas,points,edges){
 const size=550,box=document.createElement('canvas');box.width=box.height=size;
 const g=box.getContext('2d'),xs=points.map(p=>p.x),ys=points.map(p=>p.y);
 const x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x,h=Math.max(...ys)-y;
 const scale=size/(Math.max(w,h)*1.27),left=size/2-(x+w/2)*scale,top=size/2-(y+h/2)*scale;
 g.fillStyle='#0b2427';g.fillRect(0,0,size,size);
 g.drawImage(canvas,left,top,canvas.width*scale,canvas.height*scale);
 const projected=points.map(p=>[left+p.x*scale,top+p.y*scale]);
 return {count:points.length,draw(target,marks){
   const c=target.getContext('2d');c.save();c.scale(target.width/size,target.height/size);c.drawImage(box,0,0);
   if(marks){
     c.fillStyle='#00212736';c.fillRect(0,0,size,size);
     c.strokeStyle='#a3ffdc';c.lineWidth=1.6;c.beginPath();
     for(const e of edges){c.moveTo(...projected[e.start]);c.lineTo(...projected[e.end])}c.stroke();
     c.fillStyle='#ffefbd';c.shadowColor='#032c22';c.shadowBlur=3;
     for(const [a,b] of projected){c.beginPath();c.arc(a,b,1.6,0,Math.PI*2);c.fill()}
   }
   c.restore();
 }};
}
export async function portrait(file,signal,notify){
 const canvas=await decode(file);signal.throwIfAborted();
 notify('Đang tải bộ nhận diện trên thiết bị…');
 const {detector:engine,edges}=await detector();signal.throwIfAborted();
 notify('Đang đo tỉ lệ và lấy mẫu màu…');await nextPaint();signal.throwIfAborted();
 const result=engine.detect(canvas);
 const n=result.faceLandmarks.length;
 if(!n)throw Error('Chưa thấy rõ khuôn mặt. Hãy chọn ảnh chính diện, đủ sáng.');
 if(n>1)throw Error('Ảnh có nhiều khuôn mặt. Hãy cắt ảnh chỉ còn một người.');
 const points=result.faceLandmarks[0].map(({x,y})=>({x:x*canvas.width,y:y*canvas.height}));
 if(points.length<478)throw Error('Chưa nhận đủ điểm mắt. Vui lòng thử ảnh khác.');
 const scores=Object.fromEntries((result.faceBlendshapes?.[0]?.categories||[]).map(c=>[c.categoryName,c.score]));
 const controls=measure(canvas,points,scores);
 const photo=reference(canvas,points,edges);canvas.width=canvas.height=1;
 return {controls,photo};
}
