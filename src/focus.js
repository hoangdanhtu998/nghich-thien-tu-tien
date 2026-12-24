import * as T from 'three';

// Distant architecture and trees are stationary in the inspection view.
// Render those meshes through the same lens once per framing. Scenery in
// combat, foreground stone, silhouettes, shadows and motes are drawn live.
export function lens(renderer,scene) {
  const floating=renderer.extensions.has('EXT_color_buffer_float');
  const raw=new T.WebGLRenderTarget(1,1,{type:floating?T.HalfFloatType:T.UnsignedByteType});
  const plate=new T.WebGLRenderTarget(1,1,{type:raw.texture.type,depthBuffer:false});
  const film=new T.Scene(),eye=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const plane=new T.PlaneGeometry(2,2);
  const pipe=new T.ShaderMaterial({
    depthTest:false,depthWrite:false,uniforms:{field:{value:raw.texture},stepUv:{value:new T.Vector2()}},
    vertexShader:`varying vec2 p; void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`
    varying vec2 p;
    uniform sampler2D field;
    uniform vec2 stepUv;
    void main(){
      vec3 acc=vec3(0.);float w=0.;
      vec2 n=vec2(.7071);
      for(int i=0;i<36;i++){
        vec2 tap=p+n*sqrt((float(i)+.3)/36.)*stepUv;
        vec3 c=texture2D(field,tap).rgb;
        float k=1.+smoothstep(.38,1.96,dot(c,vec3(.25,.65,.10)))*1.45;
        acc+=c*k;w+=k;
        n=mat2(-.73737,-.67549,.67549,-.73737)*n;
      }
      vec3 col=acc/w;
      col=mix(vec3(dot(col,vec3(.26,.62,.12))),col,.84);
      vec2 q=p-vec2(.36,.8);q.x*=1.35;
      col+=vec3(.405,.23,.084)*exp(-dot(q,q)*6.);
      col+=vec3(.025,.044,.051)*(.95-p.y);
      col*=mix(.6,1.04,smoothstep(.0,.83,p.y));
      gl_FragColor=vec4(col,1.);
    }`
  });
  film.add(new T.Mesh(plane,pipe));
  const screen=new T.Mesh(plane,new T.ShaderMaterial({
    depthWrite:false,depthTest:false,
    uniforms:{field:{value:plate.texture}},
    vertexShader:pipe.vertexShader,
    fragmentShader:`varying vec2 p;uniform sampler2D field;
    void main(){
      gl_FragColor=texture2D(field,p);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
  }));
  screen.frustumCulled=false;screen.renderOrder=-500;screen.visible=false;scene.add(screen);
  let cached='';
  function setup(world,camera,foreground,enabled,zone,zoom){
    screen.visible=false;
    world.far.visible=true;
    if(!enabled)return;
    const w=Math.min(1620,renderer.domElement.width);
    const h=Math.round(w/camera.aspect);
    const k=[w,h,zone,camera.fov,zoom,...camera.position,...camera.projectionMatrix.elements].join('|');
    if(cached!==k){
      raw.setSize(w,h);plate.setSize(w,h);
      world.close.visible=false;foreground.visible=false;
      renderer.setRenderTarget(raw);renderer.render(scene,camera);
      const radius=h*(.0058+.012*Math.max(0,1-zoom));
      pipe.uniforms.stepUv.value.set(radius/w,radius/h);
      renderer.setRenderTarget(plate);renderer.render(film,eye);
      renderer.setRenderTarget(null);
      foreground.visible=true;world.close.visible=true;cached=k;
    }
    world.far.visible=false;screen.visible=true;
  }
  return setup;
}

export function makeFootprint(){
  const mesh=new T.Mesh(new T.PlaneGeometry(1.68,1.32),new T.ShaderMaterial({
    depthWrite:false,transparent:true,
    vertexShader:`varying vec2 f;void main(){f=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 f;
    void main(){
      vec2 p=vec2(abs(f.x)-.089,f.y+.04)*vec2(16.,6.);
      float shade=.49*exp(-dot(f,f)*18.)+.58*exp(-dot(p,p));
      gl_FragColor=vec4(.027,.042,.063,min(.93,shade));
    }`
  }));
  mesh.rotation.x=-Math.PI/2;mesh.renderOrder=-5;
  return mesh;
}
