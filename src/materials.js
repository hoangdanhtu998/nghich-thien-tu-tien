import * as T from 'three';

export function inspectionMaterial(pass) {
  if(pass==='clay')return new T.MeshStandardMaterial({color:0xcdc6b9,side:T.DoubleSide,roughness:.8});
  if(pass==='wire')return new T.MeshBasicMaterial({color:0x77ead5,wireframe:true,side:T.DoubleSide,fog:false});
  return null;
}

// A soft square falloff with a bright pin at its core for distant sparks.
export function glowTexture() {
  const size=64, data=new Uint8Array(size*size*4);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const t=Math.hypot(x-31.5,y-31.5)/32;
    const alpha=Math.max(0,1-t)**3;
    data.set([255,255,255,Math.round(255*alpha)],(y*size+x)*4);
  }
  const texture=new T.DataTexture(data,size,size);
  texture.magFilter=T.LinearFilter;
  texture.needsUpdate=true;
  return texture;
}
