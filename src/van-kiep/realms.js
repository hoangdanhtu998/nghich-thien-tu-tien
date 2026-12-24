// Adapted from the user’s Vạn Kiếp Tu Tiên source at aa569741.
export const stages=['Phàm Nhân','Luyện Khí','Trúc Cơ','Kim Đan','Nguyên Anh','Hóa Thần','Luyện Hư','Hợp Thể','Đại Thừa','Độ Kiếp','Chân Tiên','Thiên Tiên','Huyền Tiên','Kim Tiên','Thái Ất','Đại La','Tiên Vương','Tiên Đế','Đạo Tổ','Vạn Kiếp'];
export const realms=Array.from({length:200},(_,i)=>stages[Math.floor(i/10)]+' · '+(i%10+1)+' trọng');
export const duration=i=>i>=199?0:1800+3600*i;
export const requirement=i=>Math.round(duration(i)*.38);
export function fmt(sec){
 const m=Math.max(0,Math.ceil(sec/60));
 return (m>=1440?Math.floor(m/1440)+' ngày ':'')+(m>=60?Math.floor(m%1440/60)+' giờ ':'')+m%60+' phút';
}
export function practice(s,seconds){
 s.practice=Math.min(duration(s.level),(s.practice||0)+Math.max(0,seconds));
}
export function expandPresets(list){
 const base=list.filter(p=>p.modelMode==='astra');
 const palette=[['#184046','#a6f7d7'],['#632335','#ffd190'],['#26436d','#bcddff'],['#473461','#edbdff'],['#d3c7a3','#784923'],['#192138','#ffcb72']];
 for(let i=1;i<=40;i++){
   const p=base[(i*7)%base.length],lvl=i*5-1,[coat,accent]=palette[i%6];
   list.push({...p,id:500+i,series:'dao',code:'DT'+i,unlockLevel:lvl,realm:realms[lvl],
     name:stages[Math.floor(lvl/10)]+(i%2?' · Vân Sứ':' · Thủ Hộ'),coat,accent,
     bottom:palette[(i+2)%6][0],hairColor:i>=30?'#dddde8':p.hairColor,hat:1+i%5,hair:(i*3)%8,weapon:i%6,cut:i%11});
 }
}

