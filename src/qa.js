import * as T from 'three';
export function inspect(root,camera){
  root.updateWorldMatrix(true,true);
  camera.updateMatrixWorld();
  const box=new T.Box3().setFromObject(root,true);
  const size=box.getSize(new T.Vector3());
  const clip=box.getCenter(new T.Vector3()).project(camera);
  const finite=[...size,...clip,box.min.y].every(Number.isFinite);
  let meshes=0,triangles=0;
  root.traverse(o=>{if(o.isMesh){meshes++;triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;}});
  const inFrame=Math.max(...clip.toArray().map(Math.abs))<1;
  const grounded=Math.abs(box.min.y)<.065;
  return {ok:finite&&inFrame&&grounded&&triangles>0,finite,inFrame,grounded,meshes,triangles,dimensionsMM:size.toArray().map(x=>Math.round(x*1000)),footMM:Math.round(box.min.y*1000)};
}
