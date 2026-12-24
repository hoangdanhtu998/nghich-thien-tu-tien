// Adapted from the user’s Vạn Kiếp Tu Tiên source at aa569741.
import {phrase} from './combo.js';
export const paths=['Kiếm khí','Hỏa diễm','Thủy pháp','Khôi lỗi','Mê hoặc','Hóa thân'];
export const colors=[0xffe490,0xff7343,0x58dfff,0x92ffbf,0xe495ff,0xffb160];
const roots=['Kiếm','Viêm','Triều','Khôi','Mị','Thú'];
const forms=[
 ['Trảm',3.3,.28,16,'Quét rộng'],['Xuyên',9,.983,19,'Tia hẹp'],['Chấn',2.3,-1,13,'Vòng quanh thân'],
 ['Phá',5,.80,15,'Hình nón'],['Liên',6,.93,16,'Hai cánh chéo'],['Lạc',7,.95,18,'Vùng xa 3–7 m'],
 ['Kích',2.1,.56,23,'Cận kích'],['Phản',4,.38,17,'Đánh sau lưng'],['Luân',4.6,-1,14,'Vành 2–4,6 m'],['Ảnh',8,.97,17,'Hai hướng đối nhau']
];
const seals=[
 ['Khai Sơn',4,'Thêm 4 sát thương'],['Hồi Xuân',-2,'Hồi 6 máu'],['Hộ Tâm',-2,'Giảm 35% sát thương trong 2 giây'],
 ['Băng Phách',-3,'Làm chậm 2 giây'],['Liệt Phong',-2,'Đẩy lùi 1,6 m'],['Dẫn Lực',-2,'Kéo lại 1,3 m'],
 ['Tật Hành',-2,'Tăng tốc trong 2 giây'],['Tàn Nguyệt',-1,'Thêm 6 sát thương khi địch dưới 40% máu'],
 ['Phá Quân',-1,'Thêm 5 sát thương khi địch trên 70% máu'],['Huyết Thệ',0,'Đổi 4 máu lấy 7 sát thương'],
 ['Thanh Tâm',-1,'Giải hiệu ứng bất lợi'],['Đoạt Phách',-3,'Cấm chiêu trong 0,65 giây'],
 ['Linh Tức',-3,'Hồi chiêu nhanh hơn 1,4 giây'],['Thiên Cương',-2,'Khóa chân 0,65 giây'],
 ['Tịnh Liên',-2,'Hồi 9 máu khi dưới nửa máu'],['Phản Chiếu',-1,'Thêm 5 sát thương nếu đang mất máu nhiều hơn địch'],
 ['Vô Cực',6,'Thêm 6 sát thương, hồi chiêu lâu hơn 1 giây']
];
export const traits=['Kiếm khí tăng 3 sát thương trực tiếp','Thiêu đốt 6 máu trong 3 giây','Hồi 4 máu khi đánh trúng','Triệu rối nước tại điểm trúng, tự tay kích nổ bằng G','Gây mê hoặc, giảm sức đánh 30% trong 2 giây','Hóa thú trong 3 giây, tăng tốc và sức đánh'];
export function art(s,id){
 const i=id%10,j=Math.floor(id/10),[name,range,cone,dmg,desc]=forms[i], [suffix,delta,info]=seals[j];
 return {s,id,i,j,name:roots[s]+name+' · '+suffix,range,cone,desc,info,
  level:Math.max(0,Math.floor((id-2)*199/167)),damage:dmg+delta+[3,-2,0,-2,0,0][s],cd:5+(j===12?-1.4:j===16?1:0)};
}
export function inside(a,dx,dz,angle){
 const d=Math.hypot(dx,dz);if(d>a.range)return false;
 const dot=(Math.sin(angle)*dx+Math.cos(angle)*dz)/(d||1);
 switch(a.i){
  case 4:return dot>.51&&dot<.94;
  case 5:return d>=3&&dot>=a.cone;
  case 7:return -dot>=a.cone;
  case 8:return d>=2;
  case 9:return Math.abs(dot)>=a.cone;
  default:return dot>=a.cone;
 }
}
export function impact(a,hp,max,enemy,cap){
 return a.damage+(a.j===7&&enemy<cap*.4?6:a.j===8&&enemy>cap*.7?5:a.j===9?7:a.j===15&&hp/max<enemy/cap?5:0);
}
export function applyArt(a,f,t,now,move){
 const dx=t.x-f.x,dz=t.z-f.z,r=Math.hypot(dx,dz)||1;
 const heal=n=>f.hp=Math.min(f.max,f.hp+n);
 const damage=impact(a,f.hp,f.max,t.hp,t.max);
 if(a.s===1){t.burn=now+3100;t.tick=now+1000}
 if(a.s===2)heal(4);
 if(a.s===3)f.puppet={x:t.x,z:t.z,end:now+5000};
 if(a.s===4)t.charm=now+2000;
 if(a.s===5)f.beast=now+3000;
 switch(a.j){
  case 1:heal(6);break;
  case 2:f.shield=now+2000;break;
  case 3:t.slow=now+2000;break;
  case 4:move(t,dx/r,dz/r,1.6);break;
  case 5:move(t,-dx/r,-dz/r,Math.min(r,1.3));break;
  case 6:f.fast=now+2000;break;
  case 9:f.hp=Math.max(1,f.hp-4);break;
  case 10:f.slow=f.charm=f.burn=f.bind=f.silence=0;break;
  case 11:t.silence=now+650;break;
  case 13:t.bind=now+650;break;
  case 14:if(f.hp<f.max*.5)heal(9);break;
 }
 return damage;
}

