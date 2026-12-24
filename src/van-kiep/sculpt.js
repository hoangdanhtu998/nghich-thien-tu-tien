// Face parameters use the same bounds when fitting, editing and reading a code.
export const controls=[
 ['cheeks','Gò má',89,110],['jaw','Góc hàm',82,111],['chin','Độ rộng cằm',78,116],
 ['length','Chiều dài cằm',80,123],['eyes','Khoảng cách mắt',88,113],
 ['eyeSize','Độ lớn mắt',84,116],['eyeTilt','Đuôi mắt',-7,7],['brow','Độ cao chân mày',77,124],
 ['nose','Độ rộng mũi',80,120],['bridge','Chiều dài mũi',85,115],
 ['mouth','Độ rộng miệng',80,119],['lips','Độ đầy môi',74,128],['mid','Chiều dài giữa mặt',88,114]
];
const clip=(x,a,b)=>Math.max(a,Math.min(b,x));
export const neutral=k=>k==='eyeTilt'?0:1;
export const bounded=shape=>Object.fromEntries(controls.map(([k,,lo,hi])=>
  [k,clip(Math.round((shape?.[k]??neutral(k))*100),lo,hi)/100]));
export const rgb=h=>h.slice(1).match(/../g).map(n=>parseInt(n,16));
const extras=[['width',92,108],['jaw',86,116],['nose',78,122],['chinDepth',75,125]];
const seals=['none','lotus','jade'];
export function encode(cfg){
 const colors=[cfg.customSkin,cfg.eyeColor,cfg.hairColor].map(h=>parseInt(h.slice(1),16));
 const values=[cfg.face??20,cfg.hair??0,cfg.hat??0,cfg.f?1:0,...colors,Math.max(0,seals.indexOf(cfg.faceSeal)),Math.round((cfg.faceFeather??.32)*100),
 ...extras.map(([k,lo,hi])=>clip(Math.round(cfg[k]??100),lo,hi)), ...Object.values(bounded(cfg.faceShape)).map(v=>Math.round(v*100))];
 return 'VK1-'+btoa(JSON.stringify(values)).replaceAll('+','-').replaceAll('/','_').replaceAll('=','');
}
export function decode(code){
 if(!/^VK1-[\w-]{10,300}$/.test(code))throw Error();
 const a=JSON.parse(atob(code.slice(4).replaceAll('-','+').replaceAll('_','/')));
 if(!Array.isArray(a)||a.length!==9+extras.length+controls.length)throw Error();
 function read(lo,hi){const n=a.shift();if(!Number.isInteger(n)||n<lo||n>hi)throw Error();return n}
 const color=()=>'#'+read(0,0xffffff).toString(16).padStart(6,'0');
 const cfg={face:read(0,25),hair:read(0,7),hat:read(0,5),f:read(0,1),customSkin:color(),eyeColor:color(),hairColor:color(),faceSeal:seals[read(0,2)],faceFeather:read(10,55)/100,faceShape:{}};
 for(const [k,lo,hi] of extras)cfg[k]=read(lo,hi);
 for(const [k,,lo,hi] of controls)cfg.faceShape[k]=read(lo,hi)/100;
 return cfg;
}
