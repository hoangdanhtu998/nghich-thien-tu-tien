// Căn cơ tu luyện: linh căn, linh dược, linh thú, pháp bảo.
// Mô-đun thuần logic, không đụng DOM. Tên gọi mượn từ thể loại tu tiên chung.
export const elements=['Kim','Mộc','Thủy','Hỏa','Thổ'];
export const herbNames=['Kim Tâm Thảo','Thanh Mộc Chi','Huyền Thủy Quả','Viêm Tâm Liên','Hoàng Thổ Linh Chi'];
export const grades=[
  {name:'Thiên linh căn',count:1,speed:1.5,weight:5},
  {name:'Song linh căn',count:2,speed:1.25,weight:20},
  {name:'Tam linh căn',count:3,speed:1.05,weight:35},
  {name:'Tứ linh căn',count:4,speed:.85,weight:25},
  {name:'Ngũ linh căn',count:5,speed:.7,weight:15}
];

// Mỗi lần tạo nhân vật roll một lần; số hệ quyết định cấp, hệ quyết định dùng đan mạnh hơn.
export function rollRoots(random=Math.random){
  const r0=random()*100;
  let r=r0,g=grades[0];
  for(const x of grades){g=x;if((r-=x.weight)<0)break;}
  const pool=[0,1,2,3,4];
  for(let i=pool.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}
  return {grade:grades.indexOf(g),elements:pool.slice(0,g.count).sort((a,b)=>a-b)};
}
export const rootGrade=s=>grades[s.roots?.grade??2];
export const isRoot=(s,e)=>!!s.roots?.elements?.includes(e);

// Linh thú: mở theo cảnh giới (chỉ số là level 0–199). Tỉ lệ là phần trăm cộng thêm.
export const beasts=[
  {id:0,name:'Thanh Loan',element:1,unlock:10,power:.03,life:.03,xp:.10,period:6.5,hit:.8,range:6,desc:'Phượng non hệ Mộc, rót linh khí giúp tu luyện nhanh hơn.'},
  {id:1,name:'Hỏa Kỳ Lân',element:3,unlock:40,power:.08,life:.02,xp:.02,period:6,hit:1.1,range:7,desc:'Kỳ lân hệ Hỏa, chủ về sát thương.'},
  {id:2,name:'Huyền Quy',element:2,unlock:80,power:.02,life:.12,xp:.03,period:7.5,hit:.7,range:5,desc:'Rùa đen hệ Thủy, giữ thân và sinh lực.'},
  {id:3,name:'Cửu Vĩ Hồ',element:4,unlock:120,power:.05,life:.05,xp:.06,period:5.2,hit:1,range:8,desc:'Hồ ly hệ Thổ, cân bằng mọi chỉ số.'},
  {id:4,name:'Lôi Điêu',element:0,unlock:170,power:.12,life:.04,xp:.04,period:4.8,hit:1.25,range:9,desc:'Đại điêu hệ Kim, sấm sét theo sau.'}
];
export const activeBeast=s=>{const b=beasts[s.beast];return b&&s.level>=b.unlock?b:null;};

// Pháp bảo: 5 phẩm chất, 3 ô đeo. Phẩm chất càng cao, tỉ lệ càng thấp.
export const rarities=[
  {name:'Phàm Khí',weight:60,pct:.03},
  {name:'Linh Khí',weight:27,pct:.06},
  {name:'Pháp Khí',weight:10,pct:.10},
  {name:'Bảo Khí',weight:3,pct:.15},
  {name:'Tiên Khí',weight:1,pct:.22}
];
export const slots=[
  {id:'binh',name:'Binh khí',stat:'power',label:'sức đánh'},
  {id:'ho',name:'Hộ thân',stat:'life',label:'sinh lực'},
  {id:'dan',name:'Đan bảo',stat:'xp',label:'tu vi'}
];
const treasureNames={
  binh:['Thanh Phong Kiếm','Xích Viêm Đao','Huyền Thủy Thương','Thiên Lôi Chùy','Ngân Nguyệt Cung'],
  ho:['Hộ Thân Giáp','Tụ Linh Bội','Kim Quang Tráo'],
  dan:['Dưỡng Thần Lô','Tích Linh Hồ Lô','Thanh Tâm Châu']
};
export const maxTreasures=60;

export function dropTreasure(s,zone,random=Math.random){
  s.treasures??=[];
  if(s.treasures.length>=maxTreasures)return null;
  const slot=slots[Math.floor(random()*slots.length)];
  // Ải càng sâu, phẩm chất cao càng dễ ra.
  const weights=rarities.map((r,i)=>r.weight*(i?1+zone*.35*i:1));
  const total=weights.reduce((a,b)=>a+b,0);
  let r=random()*total,i=0;
  for(;i<weights.length-1;i++){if((r-=weights[i])<0)break;}
  const pool=treasureNames[slot.id];
  const t={id:Date.now().toString(36)+Math.floor(random()*1e6).toString(36),slot:slot.id,
    name:pool[Math.floor(random()*pool.length)],rarity:i,pct:rarities[i].pct};
  s.treasures.push(t);
  return t;
}
export function equipTreasure(s,uid){
  const t=s.treasures?.find(x=>x.id===uid);
  if(!t)return false;
  s.equipped??={};
  s.equipped[t.slot]=uid;
  return true;
}
export function unequipSlot(s,slot){
  if(s.equipped)delete s.equipped[slot];
}

// Tổng chỉ số từ pháp bảo đang đeo và linh thú đang theo.
export function bonuses(s){
  const b={power:0,life:0,xp:0};
  for(const slot of slots){
    const uid=s.equipped?.[slot.id];
    const t=uid?s.treasures?.find(x=>x.id===uid):null;
    if(t)b[slot.stat]+=t.pct;
  }
  const beast=activeBeast(s);
  if(beast){b.power+=beast.power;b.life+=beast.life;b.xp+=beast.xp;}
  return b;
}
// Hệ số tốc độ tu vi: linh căn nhân với pháp bảo đan bảo và linh thú.
export const xpRate=s=>(1+bonuses(s).xp)*rootGrade(s).speed;

// Linh thảo và đan được giữ theo hệ. `herbs`, `pills` vẫn là tổng để tương thích với mã cũ.
const fixBag=(bag,total)=>{
  const out=Array.from({length:5},(_,i)=>Math.max(0,Math.floor(+bag?.[i]||0)));
  let sum=out.reduce((a,b)=>a+b,0);
  const want=Math.max(0,Math.floor(+total||0));
  while(sum<want){out[Math.floor(Math.random()*5)]++;sum++;}
  while(sum>want){const i=out.indexOf(Math.max(...out));out[i]--;sum--;}
  return out;
};
export function reconcile(s){
  s.herbs=Math.max(0,Math.floor(+s.herbs||0));
  s.pills=Math.max(0,Math.floor(+s.pills||0));
  s.herbBag=fixBag(s.herbBag,s.herbs);
  s.pillBag=fixBag(s.pillBag,s.pills);
}
const rootFirst=s=>(a,b)=>(+isRoot(s,b)-+isRoot(s,a))||(s.herbBag[b]-s.herbBag[a]);
export function brew(s,qty){
  reconcile(s);
  if(s.herbs<qty)return null;
  const used=[0,0,0,0,0];let need=qty;
  for(const e of [0,1,2,3,4].sort(rootFirst(s))){
    const t=Math.min(need,s.herbBag[e]);
    used[e]=t;s.herbBag[e]-=t;need-=t;
    if(!need)break;
  }
  const element=used.indexOf(Math.max(...used));
  s.herbs-=qty;s.pills++;s.pillBag[element]++;
  return {element,boosted:isRoot(s,element)};
}
export function usePill(s){
  reconcile(s);
  if(s.pills<=0)return null;
  const order=[0,1,2,3,4].filter(e=>s.pillBag[e]>0).sort((a,b)=>(+isRoot(s,b)-+isRoot(s,a)));
  const element=order[0];
  if(element===undefined)return null;
  s.pillBag[element]--;s.pills--;
  return {element,boosted:isRoot(s,element)};
}

export function initCultivation(s){
  s.beast=Number.isInteger(s.beast)&&s.beast>=0&&s.beast<beasts.length?s.beast:-1;
  if(!s.roots||!Array.isArray(s.roots.elements))s.roots=rollRoots();
  s.treasures=Array.isArray(s.treasures)?s.treasures.slice(0,maxTreasures):[];
  s.equipped=s.equipped&&typeof s.equipped==='object'?s.equipped:{};
  reconcile(s);
  return s;
}
