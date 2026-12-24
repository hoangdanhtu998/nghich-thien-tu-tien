// Adapted from the user’s Vạn Kiếp Tu Tiên source at aa569741.
const keys='uiojkl';
// Distinct six-key phrases per school. The last input is the release.
export function phrase(s,id){
 let n=id+170*s,last=(id+s)%6,out=keys[last];
 for(let k=0;k<5;k++){
   last=(last+1+n%5)%6;n=Math.floor(n/5);out+=keys[last];
 }
 return out;
}
export function press(f,k,now,school,slots,level){
 if(!keys.includes(k)||k.length!==1)return null;
 const gap=now-(f.pressed||0);
 if(gap<65)return null;
 f.pressed=now;
 const seq=((gap>460?'':f.chain||'')+k).slice(-6);
 f.chain=seq;
 const id=slots.find(n=>Number.isInteger(n)&&n>=0&&n<170&&Math.max(0,Math.floor((n-2)*199/167))<=level&&phrase(school,n)===seq);
 if(id!==undefined){f.chain='';return id}
 return null;
}
export const basic={
 j:[2.5,.38,5,'Chém'],k:[2.95,.78,6,'Đâm'],l:[2.1,-1,4,'Quét'],
 u:[4,.9,4,'Chưởng'],i:[5,.97,4,'Chỉ'],o:[2.3,.35,6,'Phá']
};
