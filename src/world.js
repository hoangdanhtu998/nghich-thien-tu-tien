import * as T from 'three';
const {cos,sin,PI,pow,abs,max,sqrt,floor}=Math, tau=2*PI;
const V=(x,y,z)=>new T.Vector3(x,y,z), C=x=>new T.Color(x);
function randomSequence(seed) { return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296); }
function canvas(n){
  const c=document.createElement('canvas');c.width=c.height=n;
  const ctx=c.getContext('2d'),tex=new T.CanvasTexture(c);tex.anisotropy=4;
  return [ctx,tex];
}
// Seamless multiscale height map shared by stone, mist and distant hills.
function grainMap(r){
  const n=512, [g,tex]=canvas(n), buf=g.createImageData(n,n), data=buf.data;
  for(let i=0;i<data.length;i+=4){ data[i]=data[i+1]=data[i+2]=r()*256; data[i+3]=255; }
  g.putImageData(buf,0,0);
  tex.wrapS=tex.wrapT=T.RepeatWrapping;
  return tex;
}
function inscription(){
  const [c,map]=canvas(2048);
  c.fillStyle='#000';c.fillRect(0,0,2048,2048);
  c.translate(1024,1024);c.scale(100,100);c.lineJoin='round';
  c.strokeStyle='#ddd';c.fillStyle='#eee';
  function ring(r,w){c.lineWidth=w;c.beginPath();c.arc(0,0,r,0,tau);c.stroke()}
  function path(d,w=.018){c.lineWidth=w;c.stroke(new Path2D(d))}
  for(const [r,w] of [[.55,.021],[.61,.012],[2.15,.012],[2.21,.04],[2.74,.02],[2.8,.014],[3.85,.023],[3.95,.057],[4.06,.015],[7.92,.032],[8.02,.055],[8.48,.014],[8.54,.04]])ring(r,w);
  for(let i=0;i<8;i++){
    c.save();c.rotate(i*tau/8);
    path('M0 .61 Q-.52 .96 0 2.1 Q.52 .96 0 .61 M0 .78 Q-.29 1.16 0 1.71 Q.29 1.16 0 .78',.024);
    path('M0 2.8 L-.33 3.24 L-.23 3.61 L0 3.84 L.23 3.61 L.33 3.24 Z M0 2.96 L-.155 3.26 L0 3.63 L.155 3.26 Z',.025);
    for(let j=0;j<3;j++){let y=2.315+j*.15;if((i>>j)&1){c.fillRect(-.53,y,.46,.068);c.fillRect(.07,y,.46,.068)}else c.fillRect(-.53,y,1.06,.068)}
    for(let side of [-1,1]){
      c.save();c.scale(side,1);
      path('M.31 3.5 C.68 3.93 1.15 3.47 .88 3.25 C.65 3.07 .53 3.45 .79 3.4 M.35 3.58 Q.6 3.97 1.45 3.37 M.23 3.02 C.68 2.67 1.33 3.24 .9 3.51',.022);
      c.restore();
    }
    c.rotate(PI/8);path('M0 .62 C-.41 1.5 -.18 1.66 0 1.98 C.18 1.66 .41 1.5 0 .62');
    c.restore();
  }
  for(let j=0;j<128;j++){c.rotate(tau/128);path('M-.207 8.14 L-.207 8.37 L.09 8.37 L.09 8.22 L-.07 8.22 L-.07 8.28 M.207 8.37 L.207 8.11 L-.12 8.11',.032)}
  return map;
}
const noiseGLSL=`
uniform sampler2D grains;
float N(vec2 p){return texture2D(grains,(p+.5)/512.).r;}
float windNoise(vec2 p){
  return .46*N(p)+.266*N(p*2.13)+.152*N(p*4.48)+.084*N(p*9.75)+.038*N(p*21.54);
}`;
function stoneFloor(noise,zone){
  const mat=new T.MeshStandardMaterial({color:0xffffff,roughness:.69});
  const seal=inscription();mat.userData.seal=seal;
  mat.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{grains:{value:noise},seal:{value:seal},rockTint:{value:C([0x828482,0xa1b2c2,0x725755][zone])}});
    s.fragmentShader=noiseGLSL+`
      uniform sampler2D seal;
      uniform vec3 rockTint;
    `+s.fragmentShader.replace('#include <map_fragment>',`
      vec2 p=(vMapUv-.5)*20.48;
      float dist=length(p);
      float wisps=windNoise(p*.94);
      float patina=windNoise(p*5.+wisps*2.);
      float grit=N(p*142.);
      float g=N(p*46.);
      vec2 pn=p+.007*(vec2(g,grit)-.5)+.011*(patina-.5);
      vec2 course=pn/vec2(1.63,.93);
      course.x+=.5*mod(floor(course.y),2.);
      vec2 block=floor(course), edge=(.5-abs(fract(course)-.5))*vec2(1.63,.93);
      float gap=min(edge.x,edge.y);
      float joint=smoothstep(.002,.023,gap);
      float chip=smoothstep(.006,.038,gap);
      float shade=N(block*11.);
      float wear=texture2D(seal,vMapUv).r*smoothstep(.15,.5,patina*.61+grit*.39);
      float fissure=1.-smoothstep(.003,.021,abs(wisps+.11*patina+.008*g-.55));
      vec3 slate=rockTint*(.22+.36*shade+.45*wisps+.52*patina+.18*grit+.17*g-.12*fissure);
      slate*=1.-.29*smoothstep(7.6,9.82,dist);
      slate*=mix(1.,.69,step(8.54,dist));
      diffuseColor.rgb=mix(slate,vec3(.67,.43,.17),wear)*(.29+.57*joint+.14*chip);
      float relief=.028*grit+.032*g+.081*patina+.28*joint+.075*chip-.053*fissure-.13*wear;
    `).replace('#include <roughnessmap_fragment>',`
      float roughnessFactor=clamp(.36+.32*patina+.21*g-.21*wear,.27,.85);
    `).replace('#include <normal_fragment_maps>',`
      vec3 Dx=dFdx(-vViewPosition), Dy=dFdy(-vViewPosition);
      vec3 Rx=cross(Dy,normal), Ry=cross(normal,Dx);
      float det=dot(Dx,Rx);
      normal=normalize(normal-sign(det)*.007*(dFdx(relief)*Rx+dFdy(relief)*Ry)/max(abs(det),.0000001));
    `);
  };mat.defines={USE_UV:''};
  mat.onBeforeCompile=((compile)=>s=>{compile(s);s.fragmentShader=s.fragmentShader.replaceAll('vMapUv','vUv');})(mat.onBeforeCompile);
  const geo=new T.CircleGeometry(9.76,128);geo.rotateX(-PI/2);
  for(let i=0;i<geo.attributes.uv.count;i++)geo.attributes.uv.setXY(i,.5+geo.attributes.position.getX(i)/20.48,.5+geo.attributes.position.getZ(i)/20.48);
  const platform=new T.Mesh(geo,mat);platform.name='Court • incised bronze trigrams';platform.receiveShadow=true;return platform;
}
export function createWorld(scene,zone=0){
  const r=randomSequence(253751+zone*71), frost=zone===1, ember=zone===2,root=new T.Group();
  root.name='Hall of the first cloud';scene.add(root);
  const noise=grainMap(r), court=stoneFloor(noise,zone);root.add(court);
  const haze=C([0xffe3be,0xb4ccea,0xd67650][zone]), zenith=C([0x386487,0x162646,0x240f28][zone]);
  const lightDir=V(-.2,.19,-1).normalize();
  const horizon=C([0xa4c4d2,0x7897cc,0xa75341][zone]);
  scene.fog=new T.FogExp2([0xc1cbc3,0x99b7d4,0xaa5843][zone],.018);
  scene.background=horizon;
  const sun=new T.DirectionalLight([0xffd6a0,0xbad8ff,0xff9960][zone],[4.1,3.25,4.45][zone]);
  sun.position.set(-12,15,-24);sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-13,right:13,bottom:-13,top:13,near:.5,far:65});sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00028;sun.shadow.normalBias=.012;sun.shadow.radius=2;
  const soft=new T.HemisphereLight([0xc9e5ff,0xabcfff,0x8a9cdd][zone], [0x79675f,0x756998,0xe97755][zone],.86);
  const key=new T.DirectionalLight([0xfff0d7,0xfcd8c7,0xffd1a3][zone],1.57);key.position.set(7,5,3);
  const rim=new T.DirectionalLight(0x9bd9ff,.46);rim.position.set(-5,3,-2);
  root.add(sun,soft,key,rim);
  const u={grains:{value:noise},atmos:{value:haze},above:{value:zenith},skyLine:{value:horizon},solar:{value:lightDir},time:{value:0},season:{value:zone}};
  const air=`
    uniform vec3 atmos,above,skyLine,solar;
    uniform float time,season;
    vec3 fogged(vec3 d){return mix(skyLine,atmos*1.65,pow(max(0.,dot(d,solar)),3.));}
  `;
  const sky=new T.Mesh(new T.SphereGeometry(1,32,16),new T.ShaderMaterial({
    uniforms:u,side:T.BackSide,depthWrite:false,
    vertexShader:`varying vec3 ray;
      void main(){ray=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}`,
    fragmentShader:noiseGLSL+air+`
      varying vec3 ray;
      void main(){
        vec3 d=normalize(ray);
        vec3 c=mix(fogged(d),above,pow(smoothstep(.02,.79,d.y),.53));
        vec2 uv=d.xz/max(.08,d.y+.16);
        float w=windNoise(uv*2.5+vec2(time*.018,0.));
        float m=windNoise(uv*5.+vec2(time*.017,.65)*.9+1.5*w);
        float g=length(d-solar);
        float cloud=smoothstep(.37,.71,.6*w+.4*m)*smoothstep(0.,.27,d.y);
        c=mix(c,mix(above,atmos*1.65,.51+.45*exp(-g*3.)),cloud);
        c+=atmos*(3.*exp(-g*12.)+.62*exp(-g*4.)+4.*(1.-smoothstep(.036,.037,g)))*(1.-cloud*.64);
        float sea=windNoise(uv*1.9+time*.017);
        c=mix(c,skyLine*(.81+.64*sea),1.-smoothstep(-.31,-.01,d.y));
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }));sky.frustumCulled=false;sky.renderOrder=20;sky.name='Cloud sea • dawn';root.add(sky);
  function batch(){
    const p=[],rgb=[],ii=[];
    return {
      at(v,c){p.push(v.x,v.y,v.z);rgb.push(c.r,c.g,c.b);return p.length/3-1},
      face(a,b,c,d){ii.push(a,b,c);if(d!==undefined)ii.push(c,d,a)},
      build(mat,name){
        const geo=new T.BufferGeometry();
        geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
        geo.setIndex(ii);geo.computeVertexNormals();
        const m=new T.Mesh(geo,mat);m.name=name;root.add(m);return m;
      }
    };
  }
  const earth=batch();
  // Steep weathering ribs continue down into the broad skirts of each summit.
  function peak(x,z,height,width,depth,near=false){
    const seed=r()*48, segments=near?32:22, layers=near?12:10;
    const lean=(r()-.5)*.72, twist=r()*.65;
    let prev;
    for(let j=0;j<=layers;j++){
      const t=j/layers,v=1-t;
      const taper=near?.63+.76*v:.013+.61*pow(v,.36)+.58*pow(v,2.35);
      const row=[];
      for(let i=0;i<segments;i++){
        const b=tau*i/segments, a=b+twist*v;
        const rib=1+.21*sin(b*3+seed)+.13*sin(b*5-seed+t)+.09*sin(b*11+seed)+.11*r();
        const dx=width*(cos(a)*taper*rib+lean*v),dz=depth*sin(a)*taper*rib;
        let y=height-((near?16:height+26)*v);
        y+=near?(.8*sin(3*b+seed)+.65*r()-.6):width*taper*(.18*sin(3*b-seed)+.28*(r()-.5));
        const bl=C(near?0x413e39:0x3a5154).multiplyScalar(.57+.86*r());
        row.push(earth.at(V(x+dx,y,z+dz),bl));
      }
      if(prev)for(let i=0;i<segments;i++){const k=(i+1)%segments;earth.face(prev[i],row[i],row[k],prev[k])}
      prev=row;
    }
    const c=earth.at(V(x,height,z),C(0x41503e));
    for(let i=0;i<segments;i++)earth.face(c,prev[(i+1)%segments],prev[i]);
  }
  for(let layer=0;layer<3;layer++){
    const count=[23,39,53][layer],dist=[54,92,143][layer];
    for(let i=0;i<count;i++){
      let a=tau*(i+r()*.59)/count+1.36, f=dist*(.88+r()*.24);
      const ravine=max(.13,1-.95*pow(max(0,cos(a+.2)),36));
      const h=f*(.045+.54*r()*r())*ravine;
      peak(f*sin(a),-f*cos(a),h,(.5+r()*.75)*f*.19,(.6+r()*.7)*f*.16);
      if(i%3===0)peak(f*sin(a)+.069*f,-f*cos(a)+.05*f,h*.68,.05*f,.057*f);
    }
  }
  const terracePoints=[];
  for(let i=0;i<22;i++){
    const a=i*tau/22+(r()-.5)*.13;
    const d=14.3+r()*2.8, x=sin(a)*d,z=-cos(a)*d;
    const h=(z<-6&&abs(x)<8)?-1.65:-.9-r()*2.3;
    peak(x,z,h,3.5+r()*2.4,4+r()*1.5,true);terracePoints.push([x,z,h]);
  }
  peak(0,0,-1.6,10,10,true);
  peak(2,-29,.62,15,10,true);peak(-21,-26,1.25,8,10,true);
  peak(29,21,4.35,10,9,true);peak(-37,16,1.6,9,11,true);
  const cliffs=earth.build(new T.ShaderMaterial({
    uniforms:u,side:T.DoubleSide,vertexColors:true,
    vertexShader:`varying vec3 pt,nml,tint;void main(){pt=position;nml=normal;tint=color;gl_Position=projectionMatrix*viewMatrix*vec4(pt,1.);}`,
    fragmentShader:noiseGLSL+air+`
      varying vec3 pt,nml,tint;
      void main(){
        vec3 v=pt-cameraPosition;
        float z=length(v);vec3 d=normalize(v);
        vec3 n=normalize(nml);vec3 f=normalize(cross(dFdx(pt),dFdy(pt)));
        n=normalize(n*.55+.45*f);
        vec2 uv=vec2(pt.x+pt.z,pt.y);
        float ridge=windNoise(uv*vec2(.75,.19)+.35*windNoise(uv*.15));
        float chips=windNoise(uv*vec2(4.3,1.57)+ridge*2.);
        float l=max(0.,dot(n,normalize(solar+vec3(-.41,.27,0.))));
        vec3 moss=season>1.5?vec3(.12,.04,.016):vec3(.045,.089,.046);
        float shelf=smoothstep(.41,.72,n.y+chips*.6-.31);
        vec3 stone=mix(tint,moss*.73,shelf)*(.17+.85*ridge+.89*chips);
        if(season==1.)stone=mix(stone,vec3(.64,.77,.87),smoothstep(.25,.62,n.y+chips*.73-.25));
        vec3 col=stone*(.63+2.1*l*atmos);
        float bank=windNoise(uv*vec2(.068,.168)+vec2(time*.018,3.));
        float distanceFog=1.-exp(-pow(.011*z,1.31));
        vec3 mist=fogged(d);
        float blanket=1.-smoothstep(-14.,9.,pt.y+bank*18.-8.5);
        float valley=smoothstep(14.,52.,z)*blanket;
        col=mix(col,mist,clamp(distanceFog*.83+.64*valley,0.,1.));
        col=mix(col,skyLine*(.74+.51*bank),1.-smoothstep(-18.,-4.,pt.y+7.*bank));
        gl_FragColor=vec4(col,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }),'Karst ranges • fissured spires');
  const store=new Map(),stem=V(0,1,0),identity=new T.Quaternion();
  const matte=new T.MeshStandardMaterial({roughness:.82}), lacquer=new T.MeshStandardMaterial({roughness:.41,metalness:.22});
  const lampMat=new T.MeshBasicMaterial(), shadeMat=new T.MeshBasicMaterial({transparent:true,opacity:.34,depthWrite:false});
  const block=new T.BoxGeometry(),shaft=new T.CylinderGeometry(1,1,1,7),twig=new T.CylinderGeometry(.62,1,1,6),ball=new T.SphereGeometry(1,8,5),capStone=new T.IcosahedronGeometry(1,0);
  const insert=(geo,material,c,p,s,q=identity,shadow=false)=>{
    const key=geo.uuid+material.uuid+shadow;
    let b=store.get(key);
    if(!b){b={geo,material,shadow,items:[]};store.set(key,b)}
    b.items.push([new T.Matrix4().compose(p,q,s),C(c)]);
  };
  const rotY=a=>new T.Quaternion().setFromAxisAngle(stem,a);
  const box=(p,w,h,d,col,angle=0,mat=matte,shadow=false)=>insert(block,mat,col,p,V(w,h,d),rotY(angle),shadow);
  const pole=(p,q,rad,col,mat=matte,geo=shaft,shadow=false)=>{
    let dv=q.clone().sub(p),len=dv.length();
    insert(geo,mat,col,p.clone().lerp(q,.5),V(rad,len,rad),new T.Quaternion().setFromUnitVectors(stem,dv.normalize()),shadow);
  };
  const column=(p,h,rad,col,mat=matte,shadow=false)=>pole(p,p.clone().add(V(0,h,0)),rad,col,mat,shaft,shadow);
  const snow=0xdcdee4, slate=frost?0x869aae:ember?0x533c3e:0x777a77, edge=frost?snow:ember?0x925850:0xaaa695;
  const beam=ember?0x4e1515:0x703026, timber=0x3b1e18, jade=frost?0x1e394b:ember?0x4b201d:0x1f4947, gold=0xc88e3e;
  const glows=[];
  function lantern(p,k=1){
    const P=(y)=>p.clone().add(V(0,k*y,0));
    column(P(.3),k*.32,k*.015,timber);
    for(let s of [-1,1])column(P(s*.26-.04),.08*k,.16*k,gold,lacquer);
    insert(ball,lampMat,C(0xff6032).multiplyScalar(frost||ember?3.2:2.35),p,V(.215,.285,.215).multiplyScalar(k));
    for(let j=-2;j<=2;j++)column(P(j*.091-.006),.012*k,(.22-j*j*.012)*k,0xb73612);
    column(P(-.69),.39*k,.025*k,0xbc2b17);
    glows.push([p,k]);
  }
  const roofs=batch();
  // Tiled hip roofs have an independent rise along each corner and capped hips.
  function hall(x,y,z,w,d,h,tier=1,scale=1){
    const P=(a,b,c)=>V(x+a*scale,y+b*scale,z+c*scale);
    const B=(a,b,c,ww,hh,dd,col,mat=matte)=>box(P(a,b,c),ww*scale,hh*scale,dd*scale,col,0,mat);
    const post=(a,b,c,len,rr,col,mat=matte)=>column(P(a,b,c),len*scale,rr*scale,col,mat);
    B(0,-4.6,0,w+1.42,9,d+1.42,slate);
    B(0,-.12,0,w+1.75,.31,d+1.75,edge);
    for(let story=0;story<tier;story++){
      const W=w*.5,D=d*.5, a=W+1.49,b=D+1.49, ridge=max(.075,W-D), high=1.2+D*.38;
      const glass=C(frost||ember?0xf39040:0xac6129).multiplyScalar(frost||ember?2.21:.97);
      B(0,h*.455,0,w*.84,h*.94,d*.84,timber);
      for(let s of [-1,1]){
        for(let side=0;side<2;side++){
          const L=side?D:W, M=side?W:D, n=max(2,Math.round(2*L/2.45));
          const F=(l,v,f,aa,bb,cc,col,mat)=>side?B(s*f,v,l,cc,bb,aa,col,mat):B(l,v,s*f,aa,bb,cc,col,mat);
          const J=(l,v,f)=>side?P(s*f,v,l):P(l,v,s*f);
          for(let i=0;i<=n;i++){
            const l=(i/n*2-1)*L;
            if(!side||i>0&&i<n){
              column(J(l,0,M),h*scale,.147*scale,beam,lacquer);
              column(J(l,0,M),.27*scale,.237*scale,edge);
              column(J(l,h-.73,M),.084*scale,.189*scale,gold,lacquer);
              for(let j=0;j<3;j++){
                F(l,h-.62+j*.19,M+j*.14,.42+.29*j,.20,.39+j*.28,j===1?jade:beam);
                F(l,h-.52+j*.19,M+j*.14,.38,.095,.46+j*.31,gold,lacquer);
              }
            }
            if(i===n)continue;
            const q=l+L/n;
            F(q*.82,h*.48,M*.847,1.39*L/n,h*.48,.03,glass,lampMat);
            for(let k=-3;k<=3;k++)F((q+k*L/n*.22)*.82,h*.48,M*.86,.047,h*.51,.084,timber);
            for(let k of [-1,0,1])F(q*.82,h*(.48+.19*k),M*.86,1.47*L/n,.058,.11,timber);
            if(!side&&s===1&&(i%2===0||i===n-1))lantern(J(q,h-.92,M+1.04),.95*scale);
          }
          F(0,h-.22,M+1,2*L+2.08,.23,.27,jade);
          F(0,h-.095,M+1.12,2*L+2.44,.092,.19,gold,lacquer);
          F(0,h-.41,M+.37,2*L+.43,.21,.22,beam);
        }
      }
      B(0,h,0,w+2.29,.26,d+2.29,timber);
      for(let s of [-1,1])for(let side=0;side<2;side++){
        const R=(u,t)=>{
          const rise=h+.06+high*(.18*t+.82*t*t)+pow(abs(u),4)*(.84*(1-t)**2+.17*t*t);
          return side?P(s*(a+(ridge-a)*t),rise,u*b*(1-t)):P(u*(a+(ridge-a)*t),rise,s*b*(1-t));
        };
        const cols=Math.ceil((side?b:a)*5)*2,rows=6;
        let prev=[];
        for(let j=0;j<=rows;j++){
          const row=[];
          for(let i=0;i<=cols;i++){
            const u=i/cols*2-1,t=j/rows;
            const p=R(u,t),tile=C(frost?snow:jade).multiplyScalar((i%2===0?1.33:.66)*(.9+.22*r()));
            if(!(i%2))p.y+=.055*scale;
            row.push(roofs.at(p,tile));
            if(j&&i)roofs.face(prev[i-1],prev[i],row[i],row[i-1]);
            if(!j&&i){
              const l=R(u-2/cols,0);l.y-=.05*scale;const q=R(u,0);q.y-=.05*scale;
              pole(l,q,.092*scale,jade);
              if(i%2===0)insert(capStone,lacquer,gold,q,V(.065,.063,.066).multiplyScalar(scale));
            }
          }prev=row;
        }
        if(!side)for(let sign of [-1,1]){
          for(let i=0;i<8;i++){
            const p=R(sign,i/8),q=R(sign,(i+1)/8);
            pole(p,q,.115*scale,jade);p.y+=.102*scale;q.y+=.102*scale;pole(p,q,.034*scale,gold,lacquer);
          }
          const cap=R(sign,0),tip=cap.clone().add(V(.21*sign,.46,.21*s).multiplyScalar(scale));
          pole(cap,tip,.106*scale,gold,lacquer,twig);
          if(story===0)lantern(cap.clone().add(V(0,-.73*scale,0)),1.17*scale);
        }
      }
      B(0,h+high+.12,0,2*ridge+.51,.21,.31,jade);
      B(0,h+high+.24,0,2*ridge+.64,.045,.34,gold,lacquer);
      if(story===tier-1){
        for(let s of [-1,1])pole(P(s*ridge,h+high+.15,0),P(s*(ridge+.29),h+high+.68,0),scale*.115,gold,lacquer,twig);
        if(tier>1){
          post(0,h+high,0,2.24,.068,gold,lacquer);
          for(let j=0;j<6;j++)post(0,h+high+.53+j*.22,0,.109,.36-j*.054,gold,lacquer);
        }
      }
      y+=scale*(h+.64);w*=.83;d*=.83;h=2.53;
    }
  }
  hall(2,1.28,-27,13,6.3,4.1,2,1.08);
  hall(-20.8,1.6,-26,6.4,6.4,3.25,4,.95);
  hall(29,4.55,21,6.1,6.1,3.6,5,.89);
  hall(-37,1.86,16,9.7,5.9,3.7,2,1);
  hall(22,-1.6,-22,8.9,4.7,3.67,1,1);
  for(let i=0;i<25;i++){
    let h=.047*i;
    box(V(.08*i,h-.6,-9.4-i*.55),6.7,1.2,.59,i%3?slate:edge);
    for(let s of [-1,1])box(V(.08*i+s*3.31,h-.18,-9.4-i*.55),.31,.61,.56,edge);
  }
  roofs.build(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.54}),'Glazed tile courses');
  // Shallow white-stone rail parapet, with open approaches on both axes.
  const outerRadius=9.42, sections=40;
  const at=(a,d,y)=>V(d*sin(a),y,d*cos(a));
  for(let i=0;i<sections;i++){
    const a=i*tau/sections, next=a+tau/sections,mid=(a+next)*.5;
    const width=2*outerRadius*sin(PI/sections);
    box(at(mid,9.39,-.34),width+.09,.64,.77,slate,mid);
    box(at(mid,9.43,-.67),width+.14,.16,.89,edge,mid);
    if(abs(sin(a))>.3){
      box(at(a,outerRadius,.26),.22,.7,.22,edge,a,matte,true);
      for(const [h,w] of [[.11,.32],[.61,.32],[.68,.27]])box(at(a,outerRadius,h),w,.095,w,slate,a);
      insert(ball,lacquer,gold,at(a,outerRadius,.785),V(.091,.125,.091));
    }
    if(abs(sin(mid))>.31){
      for(const y of [.095,.46])box(at(mid,outerRadius-.028,y),width,.112,.156,edge,mid,matte,true);
      for(let q=-1;q<=1;q++)box(at(mid+.039*q,outerRadius-.028,.27),.082,.337,.099,slate,mid+.039*q);
    }
  }
  const floorBase=new T.Mesh(new T.CylinderGeometry(9.71,9.72,2.2,128),new T.MeshStandardMaterial({color:slate}));
  floorBase.position.y=-1.104;root.add(floorBase);
  // Each tuft is drawn from twigs and individual overlapping leaflets in local space.
  function canopy(bamboo=false){
    const [g,tex]=canvas(256);
    const leaf=(x,y,a,len,wide,t)=>{
      g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(0,0);
      g.quadraticCurveTo(len*.33,-wide,len,0);g.quadraticCurveTo(len*.61,wide*.91,0,0);
      g.fillStyle='rgb('+t+','+t+','+t+')';g.fill();g.restore();
    };
    for(let i=0;i<(bamboo?19:80);i++){
      const a=(r()-.5)*PI*1.09,rad=(.38+.62*r())*107;
      const X=128+sin(a)*rad,Y=182-cos(a)*rad*1.37;
      g.strokeStyle='#696969';g.lineWidth=1.5;g.beginPath();g.moveTo(128,214);
      g.quadraticCurveTo(128+(X-128)*.67,Y-7,X,Y);g.stroke();
      for(let j=0;j<(bamboo?18:31);j++){
        let t=r()*.71+.29,xx=X*t+128*(1-t),yy=Y*t+202*(1-t);
        if(!bamboo){xx=X+r()*29-14;yy=Y+r()*38-19}
        let bright=floor(max(65,201-yy*.56+r()*77));
        leaf(xx,yy,a-PI/2+(r()-.5)*(bamboo?2.64:4.5),bamboo?29+r()*27:7+r()*14,3+r()*6,bright);
      }
    }
    tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=2;
    return new T.MeshLambertMaterial({map:tex,side:T.DoubleSide,alphaTest:.43});
  }
  const pineMat=canopy(), reedMat=canopy(true), leaves=new T.PlaneGeometry();
  const bark=frost?0x4c4346:0x4b3328;
  function foliage(p,size,mat,c){
    for(let a of [0,1.56]){
      const q=new T.Quaternion().setFromEuler(new T.Euler((r()-.5)*.85,a+r(),(r()-.5)*1.2,'YXZ'));
      insert(leaves,mat,c,p,V(size,size*(mat===reedMat?1:.7),1),q,true);
    }
  }
  function pine(x,y,z,h,choice){
    let old=V(x,y-.7,z),off=r()*tau;
    const dx=(r()-.5)*.52,dz=(r()-.5)*.44;
    for(let j=1;j<=7;j++){
      let u=j/7;
      const p=V(x+h*(dx*u+.046*sin(u*6+off)),y+h*u,z+h*(dz*u+.05*sin(u*9)));
      pole(old,p,.035*h*(1.21-u),bark,matte,twig,true);
      if(j>2){
        for(let k=0;k<2;k++){
          const angle=off+j*2.39996+k*PI, length=h*(.14+.34*(1-u))*(.69+r()*.58);
          const q=V(p.x+length*cos(angle),p.y+length*(r()*.52-.27),p.z+length*sin(angle));
          const bend=p.clone().lerp(q,.44);bend.y-=.25*length;
          pole(p,bend,.019*h*(1.35-u),bark,matte,twig);pole(bend,q,.013*h*(1.35-u),bark,matte,twig);
          for(let a=-1;a<=1;a++){
            const tip=q.clone().add(V(sin(angle)*a,.42+r()*.61,cos(angle)*a).multiplyScalar(length*.33));
            pole(bend,tip,.007*h,bark,matte,twig);
            const tint=C(choice).multiplyScalar(.78+r()*.52);
            foliage(tip,.205*h+length*.64,pineMat,tint);
          }
        }
      }
      old=p;
    }
  }
  function bamboo(x,y,z,h){
    const driftX=(r()-.5)*.43,driftZ=(r()-.5)*.32;
    const A=t=>V(x+driftX*h*t*t,y+t*h,z+driftZ*h*t*t);
    let prev=A(-.16);
    const reed=frost?0x708284:ember?0x674135:0x555e2d;
    for(let i=0;i<11;i++){
      const t=i*.1,p=A(t);
      pole(prev,p,.045*(1-t*.58),reed,matte,shaft,true);
      column(p,.028,.049*(1-t*.57),0x949259);
      if(i>=4){
        const dir=i*2.399+driftX*2,k=.56+r()*.6,q=p.clone().add(V(k*cos(dir),.34+r()*.37,k*sin(dir)));
        pole(p,q,.019,reed,matte,twig);
        foliage(q,1.3+r()*.69,reedMat,C(frost?0x93acb7:ember?0xcf5121:0x749133).multiplyScalar(.85+r()*.42));
      }
      prev=p;
    }
  }
  for(let i=0;i<terracePoints.length;i++){
    const [x,z,y]=terracePoints[i];
    if(abs(x)<5.65)continue;
    const shade=frost?(i%3?0x577a8a:0xc1d1de):ember?(i%4?0xb8381b:0xec7514):i%4?0x3f653c:0xa66e1c;
    if(i%3===1&&i!==1){
      for(let j=0;j<7;j++)bamboo(x+r()*3-1.5,y-1,z+r()*2-1,4+r()*5);
    }else pine(x,y-.5,z,5+r()*6,shade);
    for(let j=0;j<17;j++){
      const px=x+(r()-.5)*6.2,pz=z+(r()-.5)*5.7;
      foliage(V(px,y-.05+r()*.94,pz),1.6+r()*2.4,pineMat,C(shade).multiplyScalar(r()*.73+.56));
    }
  }
  for(let i=0;i<35;i++){
    let a=i*2.399,b=30+r()*15;
    if(abs(sin(a))<.24)continue;
    let x=sin(a)*b,z=cos(a)*b;
    // Far foliage has a separate, lower-contrast lineage.
    if(abs(z+26)<7&&x<0||abs(z-19)<8&&abs(x)>25)pine(x,-6.7,z,8+r()*9,frost?0x6b7e8b:ember?0x743023:0x34513a);
  }
  for(const {geo,material,shadow,items} of store.values()){
    const m=new T.InstancedMesh(geo,material,items.length);
    m.name=material.map?'Crown foliage':geo===twig?'Tapered branches':geo===block?'Joinery and posts':'Fittings';
    for(let j=0;j<items.length;j++){m.setMatrixAt(j,items[j][0]);m.setColorAt(j,items[j][1])}
    m.castShadow=shadow;m.receiveShadow=!material.isMeshBasicMaterial;root.add(m);
  }
  const [glowCtx,glowTex]=canvas(128);
  const grad=glowCtx.createRadialGradient(64,64,0,64,64,64);grad.addColorStop(0,'#fff');grad.addColorStop(.24,'#ffffff61');grad.addColorStop(.62,'#ffffff14');grad.addColorStop(1,'#ffffff00');
  glowCtx.fillStyle=grad;glowCtx.fillRect(0,0,128,128);
  const halos=new T.BufferGeometry();halos.setFromPoints(glows.map(g=>g[0]));
  const lanternFire=new T.Points(halos,new T.PointsMaterial({color:0xff692d,size:3.0,map:glowTex,opacity:.59,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
  root.add(lanternFire);
  const flecks=new T.BufferGeometry(), count=frost?640:250;
  const xyz=new Float32Array(count*3);
  for(let j=0;j<xyz.length;j+=3){xyz[j]=r()*31-15.5;xyz[j+1]=r()*12;xyz[j+2]=r()*31-15.5}
  flecks.setAttribute('position',new T.BufferAttribute(xyz,3));
  const motes=new T.Points(flecks,new T.ShaderMaterial({
    uniforms:{...u,glow:{value:glowTex}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      uniform float time,season;varying float fade;
      void main(){
        float id=position.x*12.51+position.z*.97;
        float v=season==1.?-.84:season==2.?.73:-.25;
        vec3 p=position;
        p.x+=1.33*sin(time*.48+id);p.z+=.73*sin(time*.63+id);
        p.y=mod(position.y+v*time*(.8+.22*cos(id)),12.);
        vec4 eye=modelViewMatrix*vec4(p,1.);
        fade=(.65+.3*sin(id+time*2.)) * smoothstep(1.,4.,-eye.z)*smoothstep(0.,.42,p.y);
        gl_Position=projectionMatrix*eye;gl_PointSize=clamp((season==1.?49.:77.)/max(.1,-eye.z),1.,19.);
      }`,
    fragmentShader:`
      uniform sampler2D glow;uniform float season;varying float fade;
      void main(){vec3 c=season==1.?vec3(.84,.94,1.):season==2.?vec3(1.,.32,.06):vec3(1.,.78,.4);
      gl_FragColor=vec4(c,texture2D(glow,gl_PointCoord).a*fade);}`
  }));
  const far=new T.Group(),close=new T.Group();
  for(const item of [...root.children])if(!item.isLight)(item===court?close:far).add(item);
  close.add(motes);
  root.add(far,close);
  const baseHorizon=horizon.clone(),baseZenith=zenith.clone();
  return {far,close,
    // Đạo vận: pha màu chân trời và thiên đỉnh về phía màu môn phái. Gọi lại với cùng màu thì không đổi thêm.
    tint(hex,amount=.35){
      const c=new T.Color(hex);
      horizon.copy(baseHorizon).lerp(c,amount);
      zenith.copy(baseZenith).lerp(c,amount*.6);
    },
    update(t,camera){u.time.value=t;},
    dispose(){
      root.removeFromParent();
      const resources=new Set([noise,court.material.userData.seal,glowTex,pineMat.map,reedMat.map]);
      root.traverse(obj=>{if(obj.geometry)resources.add(obj.geometry);if(obj.material)resources.add(obj.material);if(obj.isInstancedMesh)resources.add(obj)});
      resources.forEach(res=>res.dispose());sun.dispose();
    }
  };
}
