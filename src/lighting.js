import * as T from 'three';
export function createLightRig(scene,renderer){
  const key=new T.DirectionalLight(0xffefdb,1.04);
  const fill=new T.PointLight(0x86ffed,0,6);
  scene.add(key,key.target,fill);
  const studio=new T.Scene();
  studio.background=new T.Color(0x49565c);
  for(const [x,y,z,w,h,I] of [[-2,3,4,2,4,3],[4,.5,-3,1,6,5],[-3,2,-2,3,1,2.6]]){
    const card=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(I,I*.92,I*.81)}));
    card.position.set(x,y,z);card.lookAt(0,0,0);studio.add(card);
  }
  const filter=new T.PMREMGenerator(renderer);
  const env=filter.fromScene(studio,.02,.1,30,{size:64});filter.dispose();
  scene.environment=env.texture;scene.environmentIntensity=.31;
  // gain: hệ số đèn chính theo đạo vận của môn phái (mặc định 1).
  return (camera,target,flame,close,gain=1)=>{
    key.position.copy(camera.position).add(new T.Vector3(2,1.4,1));
    key.target.position.copy(target);
    key.intensity=(close?.72:.51)*gain;
    fill.position.copy(target);fill.position.y=1.4;fill.position.z+=.77;fill.position.x-=.37;
    fill.intensity=Math.min(1.82,flame*.19);
  };
}
