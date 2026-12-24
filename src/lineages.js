import {expandPresets} from './van-kiep/realms.js';
import {schools} from './van-kiep/schools.js';
// Only numerical proportions and wardrobe values are carried forward.
// Game identities and face geometry belong to the new cast.
const source=[{"code":"TT01","school":0,"modelMode":"astra","f":1,"hair":4,"hat":3,"hairColor":"#1f232c","cut":1,"coat":"#d7e8f2","bottom":"#3c5d78","accent":"#9ae2f5","shoes":"#2c3d4f","weapon":1,"sleeve":1,"height":166,"build":91,"jaw":92,"width":95,"nose":97,"age":21},{"code":"TT02","school":1,"modelMode":"astra","f":1,"hair":7,"hat":0,"hairColor":"#241c1a","cut":2,"coat":"#d48d88","bottom":"#f2e6d5","accent":"#8fdba8","shoes":"#4d3533","weapon":3,"sleeve":0,"height":156,"build":90,"jaw":91,"width":96,"nose":94,"age":19},{"code":"TT03","school":2,"modelMode":"astra","f":0,"hair":6,"hat":4,"hairColor":"#1f1c1b","cut":3,"coat":"#5c4b3b","bottom":"#2b2520","accent":"#cf8c4e","shoes":"#261f1b","weapon":2,"sleeve":0,"height":184,"build":122,"jaw":114,"width":105,"nose":109,"age":26},{"code":"TT04","school":3,"modelMode":"astra","f":0,"hair":1,"hat":0,"hairColor":"#1a1c26","cut":4,"coat":"#2d4b7a","bottom":"#1b2842","accent":"#8be0ff","shoes":"#1c2433","weapon":4,"sleeve":1,"height":177,"build":97,"jaw":100,"width":98,"nose":102,"age":22},{"code":"TT05","school":4,"modelMode":"astra","f":1,"hair":3,"hat":0,"hairColor":"#1d2124","cut":5,"coat":"#33757a","bottom":"#1d363b","accent":"#c9f0e9","shoes":"#202b2e","weapon":5,"sleeve":0,"height":162,"build":88,"jaw":92,"width":95,"nose":97,"age":20},{"code":"TT06","school":5,"modelMode":"astra","f":0,"hair":4,"hat":0,"hairColor":"#29211d","cut":6,"coat":"#8a6949","bottom":"#382c23","accent":"#e0c079","shoes":"#2e241d","weapon":0,"sleeve":1,"height":176,"build":100,"jaw":101,"width":99,"nose":103,"age":24},{"code":"TT07","school":1,"modelMode":"astra","f":1,"hair":4,"hat":3,"hairColor":"#241b21","cut":2,"coat":"#c27b94","bottom":"#f2e8eb","accent":"#f5d287","shoes":"#543542","weapon":3,"sleeve":1,"height":163,"build":91,"jaw":93,"width":96,"nose":96,"age":25},{"code":"TT08","school":2,"modelMode":"astra","f":1,"hair":3,"hat":4,"hairColor":"#291918","cut":3,"coat":"#9e382e","bottom":"#382220","accent":"#f0b85b","shoes":"#2d1c19","weapon":2,"sleeve":0,"height":171,"build":104,"jaw":98,"width":98,"nose":101,"age":25},{"code":"TT09","school":0,"modelMode":"hunyuan","f":0,"hair":1,"hat":3,"hairColor":"#1b191d","cut":1,"coat":"#e4ecf2","bottom":"#27435c","accent":"#d8b468","shoes":"#222831","weapon":0,"sleeve":1,"height":178,"build":98,"jaw":98,"width":97,"nose":103,"age":24},{"code":"TT10","school":1,"modelMode":"hunyuan","f":1,"hair":2,"hat":0,"hairColor":"#1c181a","cut":2,"coat":"#4e8f72","bottom":"#eaf0e2","accent":"#ecc97c","shoes":"#364d3e","weapon":3,"sleeve":1,"height":164,"build":92,"jaw":94,"width":96,"nose":98,"age":22},{"code":"TT11","school":4,"modelMode":"hunyuan","f":1,"hair":3,"hat":4,"hairColor":"#171b22","cut":5,"coat":"#1f4d59","bottom":"#16272e","accent":"#8ee4ee","shoes":"#192226","weapon":5,"sleeve":1,"height":167,"build":90,"jaw":93,"width":95,"nose":99,"age":23},{"code":"TT12","school":5,"modelMode":"hunyuan","f":0,"hair":5,"hat":1,"hairColor":"#696662","cut":6,"coat":"#c9c2ad","bottom":"#434640","accent":"#8cb89b","shoes":"#33302b","weapon":0,"sleeve":1,"height":175,"build":94,"jaw":100,"width":99,"nose":104,"age":56},{"code":"TT13","school":3,"modelMode":"astra","f":1,"hair":2,"hat":3,"hairColor":"#211c29","cut":4,"coat":"#5a467d","bottom":"#2f2445","accent":"#e9cc84","shoes":"#2a2138","weapon":4,"sleeve":1,"height":165,"build":93,"jaw":93,"width":96,"nose":98,"age":26},{"code":"TT14","school":4,"modelMode":"astra","f":0,"hair":3,"hat":1,"hairColor":"#1a1c1e","cut":5,"coat":"#2b474d","bottom":"#1b292e","accent":"#d9c598","shoes":"#1d2224","weapon":5,"sleeve":1,"height":179,"build":94,"jaw":99,"width":97,"nose":104,"age":29},{"code":"TT15","school":2,"modelMode":"hunyuan","f":0,"hair":0,"hat":2,"hairColor":"#231e1d","cut":3,"coat":"#7b312a","bottom":"#2d2422","accent":"#d6a452","shoes":"#2a1d19","weapon":2,"sleeve":1,"height":186,"build":120,"jaw":112,"width":104,"nose":108,"age":38},{"code":"TT16","school":0,"modelMode":"astra","f":0,"hair":5,"hat":0,"hairColor":"#a8a59e","cut":0,"coat":"#465466","bottom":"#232b36","accent":"#d8bc78","shoes":"#262423","weapon":0,"sleeve":1,"height":176,"build":101,"jaw":105,"width":101,"nose":106,"age":64},{"code":"TT17","school":0,"modelMode":"astra","f":0,"hair":4,"hat":4,"hairColor":"#141418","cut":1,"coat":"#20222b","bottom":"#12131a","accent":"#c94942","shoes":"#141417","weapon":2,"sleeve":1,"height":181,"build":102,"jaw":103,"width":98,"nose":105,"age":28},{"code":"TT18","school":3,"modelMode":"hunyuan","f":0,"hair":1,"hat":2,"hairColor":"#26232b","cut":4,"coat":"#323564","bottom":"#1c1e38","accent":"#e7c671","shoes":"#1b1c2a","weapon":4,"sleeve":1,"height":180,"build":96,"jaw":102,"width":99,"nose":105,"age":44},{"code":"TT19","school":1,"modelMode":"astra","f":0,"hair":5,"hat":2,"hairColor":"#c9c6be","cut":7,"coat":"#3c6e59","bottom":"#243d32","accent":"#e8c474","shoes":"#2c2924","weapon":3,"sleeve":1,"height":173,"build":103,"jaw":104,"width":102,"nose":105,"age":71},{"code":"TT20","school":5,"modelMode":"astra","f":1,"hair":2,"hat":5,"hairColor":"#211d24","cut":7,"coat":"#f0e6d2","bottom":"#c8b282","accent":"#f2cb6b","shoes":"#7d6847","weapon":1,"sleeve":1,"height":169,"build":92,"jaw":94,"width":96,"nose":99,"age":34}];
expandPresets(source);
// A stride of seven in the old save expansion repeated just two bases here.
// Select silhouettes separately, then specify their cloth, sash, metal and hair.
const designs=[
[13,'13294c','853f83','fadd82','e7deff'],[9,'99bbb8','193f49','e6edba','242133'],
[2,'9e4850','3b1429','fabb8d','23232d'],[17,'1c1b30','1f4150','70cccc','ccdded'],
[15,'6e2b16','383448','ffd387','39231c'],[8,'d95e2d','56132a','e2ba56','63222a'],
[4,'132741','a5ccd2','7dc8f1','121a2d'],[20,'4b3577','e3ca9a','f8efb4','c8c4f7'],
[12,'594e30','28291b','beba73','5e5147'],[7,'e2c778','70394a','f1b962','352226'],
[14,'212935','57608d','a2b8d8','a4adbf'],[5,'6d2b5a','303242','ffcead','42283a'],
[16,'254858','ddd8bd','86e5e8','bac4c5'],[10,'c8d5e7','3f486b','d4b3ef','a67d97'],
[11,'314b80','6271a5','b8f6ff','d9e9ff'],[1,'488173','183638','f6db85','383323'],
[6,'23362f','698351','bcd4a3','101918'],[3,'9a6b25','5e241f','ffce99','632819'],
[19,'463f48','893737','d9be7e','e5d8c5'],[18,'321f2c','6b140c','fb4e21','371616'],
[13,'abc9ca','46685b','e0b183','131825'],[15,'29344f','182031','87bcdc','142032'],
[8,'18172b','451931','fde7ac','281b22']
];
for(const [i,[template,coat,bottom,accent,hairColor]] of designs.entries()){
 const p=source[20+i];
 source[i+20]={...source[template-1],code:p.code,cut:p.cut,hat:p.hat,hair:p.hair,weapon:p.weapon,
   coat:'#'+coat,bottom:'#'+bottom,accent:'#'+accent,hairColor:'#'+hairColor};
}
const names=`Tô Nguyệt Hàn|Nguyệt Ảnh
Đào Chi|Mộc Hoa
Đường Thiết|Phá Nham
Hứa Linh Tiêu|Lôi Ấn
Yến Vân Thư|Vũ Yến
Giang Mặc|Bôn Lôi
Hà Điệp|Mộng Hoa
Chu Diễm|Liệt Hỏa
Lâm Vô Tranh|Lưu Tinh
Lạc Khinh Hà|Thủy Kính
Cố Yên Lam|Ẩn Nguyệt
Liễu Trạch|Hành Vân
Phượng An Ca|Thất Tinh
Đàm Dạ Bạch|Đoạn Phong
Ngô Trấn Bắc|Trấn Nhạc
Lục Thanh Tùng|Cổ Tùng
Hạ Trầm Sa|Hắc Triều
Ninh Kính|Minh Phù
Cốc Hành Chu|Linh Thảo
Đường Vân Kha|Bạch Liên
Vân Dung|Dẫn Lộ
Tống Cửu|Sương Ẩn
Hà Mộ Dao|Mộc Liên
Mặc U|Hồi Phong
Tạ Trường An|Truy Vân
Hồng Đan|Diễm Ảnh
La Vũ|Thiên Vũ
Dư Tinh Hà|Tinh Hải
Mộc Lương|Vân Đào
Kim Uyển|Thất Diệp
Thôi Tĩnh|Vô Thanh
Bùi Minh Châu|Lam Ngọc
Đông Phương Khê|Trảm Vân
Kỳ Nguyệt|Mộng Hồ
Thẩm Băng|Hàn Đăng
Khương Lan|Phi Sương
Vệ Liên|Hồi Tuyết
Liêu Vô Ngân|Lạc Tinh
Bạch An|Ngân Châm
Dạ Thần Huy|Nhật Thực
Từ Vãn|Phong Ấn
Chung Huyền|Uyên Long
Tần Chiêu|Thiên Mệnh`.split('\n');
export const lineages={};
const num=s=>parseInt(s.slice(1),16);
for(let n=0;n<names.length;n++){
  const p=source[n],id=p.code.toLowerCase(),[name,art]=names[n].split('|');
  const f=Number(p.f),s=p.school;
  const base=f?(['hero','mage','hero','mage','ice','ice'][s]):s===2?(n%2?'fire':'brute'):s===4?'shade':p.age>=50?'bamboo':s===3?'fire':'shade';
  const dice=k=>(Math.sin((n+3)*347.92+k*357.4)*1249.3%1);
  const skin=(f?[0xffd2b2,0xe5ab98,0xf8c7ae,0xe6af89,0xf2b89f]:[0xd8946e,0xf9c9aa,0xc78969,0xe5ac85,0xe2a380])[n%5];
  const coat=num(p.coat),lining=num(p.bottom),accent=num(p.accent);
  const palette=[coat,lining,num(p.shoes),n%3===1?0xedb764:accent,accent,schools[s].color,num(p.hairColor),skin,Math.min(1.26,Math.max(.9,p.build/100+(f?.045:0))),.81+p.weapon*.061];
  const school=schools[s];
  lineages[id]={...p,n,name,art,base,palette,role:school.name,seed:dice,
    story:school.role+'. '+['Tụ linh khí vào lưỡi kiếm.','Dùng đan hỏa phá vòng vây.','Hạ trọng tâm, đánh tan thế thủ.','Kết ấn trên không rồi tung phù.','Lướt nhanh qua vòng chiến.','Vận khí tự do giữa núi mây.'][s]};
}
export const family=id=>lineages[id]?.base??id;
export const tint=id=>lineages[id]?.palette[5];
