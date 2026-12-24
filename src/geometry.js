import * as T from 'three';

// Model a tapering blade trail. The band has a brighter trailing rim.
export function bladeTrail(){
  const g=new T.BufferGeometry(),points=[],colors=[],faces=[];
  for(let i=0;i<=48;i++){
    const u=i/48,a=2.58*(u-.49),pulse=Math.sin(Math.PI*u);
    for(let j=0;j<=2;j++){
      const r=2.16-[.41,.075,0][j]*pulse;
      points.push(Math.sin(a)*r,.78+u*.47+Math.sin(a)*.14,Math.cos(a)*r);
      const k=[0,1,.27][j]*pulse;
      colors.push(k*.72,k*1.75,k*1.58);
    }
    if(i)for(let j=0;j<2;j++){
      const k=(i-1)*3+j;
      faces.push(k,k+1,k+3,k+1,k+4,k+3);
    }
  }
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.setIndex(faces);
  return g;
}

export function flyingSword(){
  const outline=new T.Shape();
  outline.moveTo(0,.72);
  for(const [x,y] of [[.053,.5],[.035,-.28],[.13,-.24],[.12,-.29],[.02,-.34],[.02,-.56],[-.02,-.56],[-.02,-.34],[-.12,-.29],[-.13,-.24],[-.035,-.28],[-.053,.5]])outline.lineTo(x,y);
  outline.closePath();
  return new T.ExtrudeGeometry(outline,{depth:.018,bevelEnabled:false});
}
