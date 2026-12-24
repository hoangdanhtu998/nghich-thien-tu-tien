// Adapted from the user’s Vạn Kiếp Tu Tiên source at aa569741.
// Narrative events are original. Slow chill cadence tuned for office/idle play (~45 min per event, 4h decision window).
export const DECISION_MS=4*60*60*1000;
export const YEAR_SECONDS=1800;
const c=(label,hint,now,delay,years,result,future,mark)=>({label,hint,now,delay,years,result,future,mark});
export const events=[
{id:'lost-child',title:'Đứa trẻ dưới chân núi',desc:'Một đứa trẻ lạc đường xin ngươi đưa về thôn. Trời sắp tối; linh khí trên núi đang tụ lại.',choices:[
c('Đưa đứa trẻ về thôn','Mất 6 tu vi · +2 ân duyên',{xp:-6,merit:2},'Gieo một ân tình không mong báo đáp.',3,'Đứa trẻ năm xưa đã thành thương nhân. Nó gửi linh thạch và đan dược để báo ân.',{coins:30,pills:1},'child-help'),
c('Chỉ đường rồi tiếp tục tu luyện','+8 tu vi · +1 oán duyên',{xp:8,debt:1},'Ngươi không bỏ buổi tụ linh, nhưng đứa trẻ vẫn phải đi một mình.',2,'Dân làng biết chuyện, một vài người không còn tin tưởng ngươi. Một món vật tư bị mất.',{coins:-8},'child-alone')]},
{id:'beast',title:'Sơn linh bị thương',desc:'Một con linh thú nhỏ mắc trong bụi gai. Linh hạch của nó có giá trị, nhưng nó chưa từng hại dân làng.',choices:[
c('Chữa trị rồi thả đi','Tốn tối đa 1 đan · +2 ân duyên',{pills:-1,merit:2},'Linh thú mang theo dấu linh lực của ngươi rời đi.',4,'Sơn linh trở lại dẫn ngươi tới một mạch linh thảo.',{herbs:4,xp:18},'beast-free'),
c('Đổi linh hạch lấy linh thạch','+22 linh thạch · +2 oán duyên',{coins:22,debt:2},'Ngươi thu được tài nguyên trước mắt.',3,'Một đàn sơn linh tìm đến trả thù. Ngươi mất linh thạch và bị thương.',{coins:-12,hp:-22},'beast-sold'),
c('Mở bẫy, không can dự','+5 tu vi · không tạo oán',{xp:5},'Ngươi dành ít thời gian giúp nó thoát ra rồi rời đi.',2,'Một tiều phu thấy việc ngươi làm, tặng một ít linh thảo.',{herbs:1})]},
{id:'herb-field',title:'Vườn linh thảo bí mật',desc:'Sau mưa, ngươi phát hiện một vùng linh thảo non. Thu hoạch sạch sẽ sinh lời ngay; giữ gốc có thể tạo cơ duyên lâu dài.',choices:[
c('Chừa gốc để linh thảo tái sinh','+2 linh thảo · +1 ân duyên',{herbs:2,merit:1},'Ngươi để lại phần lớn gốc cây.',3,'Vườn linh thảo tái sinh dày đặc, mang lại tài nguyên dồi dào.',{herbs:6,pills:1},'garden'),
c('Thu hoạch toàn bộ','+5 linh thảo · +1 oán duyên',{herbs:5,debt:1},'Ngươi đem toàn bộ thảo dược về.',3,'Linh địa khô kiệt. Việc tìm dược liệu trở nên khó khăn.',{herbs:-2,xp:-4})]},
{id:'rival',title:'Kiếm khách lạ mặt',desc:'Một kiếm khách muốn giao đấu để tìm hiểu đạo của ngươi. Hắn đề nghị một trận thử kiếm không luận sinh tử.',choices:[
c('Trao đổi bí quyết bằng hữu','+9 tu vi · +2 ân duyên',{xp:9,merit:2},'Hai người cùng chỉ ra điểm yếu trong công pháp.',5,'Kiếm khách gửi một bản cảm ngộ sau khi đột phá.',{xp:28},'rival-friend'),
c('Đòi phần thưởng nếu thắng','+18 linh thạch · +1 oán duyên',{coins:18,debt:1},'Ngươi thắng cuộc thử kiếm và nhận phần thưởng.',4,'Kiếm khách trở lại tranh danh. Ngươi học được nhiều qua lần so tài nhưng bị thương.',{xp:20,hp:-18},'rival-duel')]},
{id:'old-scroll',title:'Tàng thư bị phong ấn',desc:'Một cuộn công pháp bị cấm vì chưa được kiểm chứng. Trưởng thôn muốn niêm phong nó, còn ngươi cảm thấy có cơ duyên.',choices:[
c('Giao cho trưởng thôn bảo quản','+10 linh thạch · +1 ân duyên',{coins:10,merit:1},'Tàng thư được nghiên cứu an toàn.',3,'Các trưởng lão giải được văn tự, chia sẻ phần kết quả với ngươi.',{xp:22,pills:1}),
c('Tự nghiên cứu công pháp','+21 tu vi · -10 sinh lực',{xp:21,hp:-10},'Công pháp có hiệu quả nhưng làm căn cơ dao động.',3,'Ngươi nhận ra một đoạn sai sót, buộc phải bỏ bớt tu vi để sửa chữa.',{xp:-9,coins:8},'scroll-secret'),
c('Giữ lại để nghiên cứu sau','+4 tu vi',{xp:4},'Ngươi ghi nhớ vị trí và không vội phá phong ấn.',5,'Phong ấn tự tan khi điều kiện chín muồi, để lại một đan dược cổ.',{pills:2,xp:8})]},
{id:'flood',title:'Mùa lũ ở Thanh Vân',desc:'Nước dâng uy hiếp kho lương của dân làng. Một thương đoàn đang cần người bảo vệ để đưa vật tư đi.',choices:[
c('Dùng linh lực cứu kho lương','-12 linh lực · +2 ân duyên',{qi:-12,merit:2},'Ngươi giữ được lương thực cho dân làng.',2,'Dân làng gom tiền xây một điểm nghỉ cho tu sĩ, gửi lại vật tư cho ngươi.',{coins:20,pills:1}),
c('Hộ tống thương đoàn nhận thù lao','+24 linh thạch · +1 oán duyên',{coins:24,debt:1},'Vật tư đã được chuyển khỏi vùng lũ.',3,'Thương đoàn phát đạt và mời ngươi nhận thêm thù lao; tên tuổi ngươi trong thôn không được tốt.',{coins:14,debt:1})]},
{id:'medicine',title:'Đan phương thiếu một vị',desc:'Một dược sư sắp hoàn thành đan phương nhưng thiếu linh thảo. Ngươi có thể góp nguyên liệu hoặc giữ để tự luyện.',choices:[
c('Chia sẻ nguyên liệu','Tốn tối đa 2 linh thảo · +2 ân duyên',{herbs:-2,merit:2},'Dược sư hứa sẽ ghi nhớ ân tình.',3,'Đan phương thành công, dược sư gửi ba viên Hồi Xuân Đan.',{pills:3,xp:8},'medicine-help'),
c('Tự luyện và trao đổi','+1 đan · +6 tu vi',{pills:1,xp:6},'Ngươi thử nghiệm công pháp luyện đan của riêng mình.',4,'Công thức mới giúp ngươi nhận thêm linh thạch khi trao đổi.',{coins:22})]},
{id:'map',title:'Bản đồ của kẻ vô danh',desc:'Ngươi nhặt được bản đồ chỉ đường vào một động phủ. Có dấu hiệu nơi này đã từng thuộc về một tu sĩ khác.',choices:[
c('Tìm chủ nhân trước khi mở động phủ','+1 ân duyên · +5 tu vi',{merit:1,xp:5},'Ngươi để lại dấu nhắn thay vì đoạt lấy di vật.',4,'Hậu nhân tìm đến, mời ngươi chia sẻ phần truyền thừa gia tộc.',{xp:25,coins:14}),
c('Một mình mở động phủ','+16 tu vi · +10 linh thạch · +1 oán duyên',{xp:16,coins:10,debt:1},'Ngươi thu được một phần bảo vật trước khi cửa đá khép lại.',3,'Hậu nhân đòi lại một phần tài sản, khiến ngươi phải bồi thường.',{coins:-18}),
c('Chia sẻ tọa độ với tán tu','+2 ân duyên · +8 linh thạch',{merit:2,coins:8},'Nhiều người cùng khám phá và chia phần theo đóng góp.',4,'Một đạo hữu trở lại tặng linh thảo vì từng được ngươi dẫn đường.',{herbs:3,xp:12})]},
{id:'disciple',title:'Lời hứa truyền đạo',desc:'Một người mới tu luyện xin học công pháp. Người này thiếu thiên phú nhưng rất chăm chỉ.',choices:[
c('Dành thời gian chỉ dạy','-8 tu vi · +2 ân duyên',{xp:-8,merit:2},'Ngươi chia sẻ một phần kinh nghiệm quý giá.',5,'Đệ tử năm xưa phát triển một công pháp phụ và dâng cho ngươi.',{xp:32,pills:2}),
c('Yêu cầu phí học để đảm bảo nghiêm túc','+12 linh thạch · +1 oán duyên',{coins:12,debt:1},'Ngươi chọn quan hệ trao đổi rõ ràng.',4,'Người học chuyển sang nơi khác nhưng vẫn gửi nốt tiền đã hứa.',{coins:10,xp:8})]},
{id:'friend-return',requires:'child-help',title:'Người cũ trở về',desc:'Thương nhân từng được ngươi cứu trở lại và xin đầu tư vào việc tu hành. Đây là cơ hội mở rộng nhân mạch.',choices:[
c('Nhận đầu tư, chia sẻ thành quả','+18 linh thạch · +1 ân duyên',{coins:18,merit:1},'Hai người cùng đặt niềm tin vào một giao kèo.',3,'Giao kèo thành công, cả hai nhận thêm tài nguyên.',{coins:24,xp:10}),
c('Từ chối tiền, giữ tình nghĩa','+12 tu vi · +1 ân duyên',{xp:12,merit:1},'Ngươi không muốn ân tình trở thành giao dịch.',4,'Thương nhân giới thiệu một vị tiền bối, giúp ngươi ngộ đạo.',{xp:30})]},
{id:'beast-return',requires:'beast-free',title:'Tiếng gọi trong rừng',desc:'Linh thú từng được ngươi cứu xuất hiện bên linh đài, dẫn tới một tổ yêu thú đang tranh chấp tài nguyên.',choices:[
c('Hòa giải và giữ sinh cảnh','+2 ân duyên · +6 tu vi',{merit:2,xp:6},'Ngươi chọn cách giữ cân bằng khu rừng.',3,'Linh thú đưa đến nguyên liệu quý.',{herbs:5,pills:1}),
c('Nhận lời bảo vệ một phe','+20 linh thạch · +1 oán duyên',{coins:20,debt:1},'Ngươi đổi sức mạnh để nhận tài nguyên.',3,'Phe thắng giữ lời, nhưng ngươi phải trải qua một trận giao đấu.',{xp:24,hp:-14})]},
];
const statNames={xp:'tu vi',coins:'linh thạch',pills:'đan',herbs:'linh thảo',hp:'sinh lực',qi:'linh lực',merit:'ân duyên',debt:'oán duyên'};
export const fmtEffects=effects=>Object.entries(effects||{}).filter(([,v])=>v).map(([k,v])=>(v>0?'+':'')+Math.round(v*10)/10+' '+(statNames[k]||k)).join(' · ')||'Không đổi chỉ số';
export function initKarma(s){s.worldAge=Number.isFinite(s.worldAge)?s.worldAge:1;s.karma=s.karma&&typeof s.karma==='object'?s.karma:{merit:0,debt:0,next:1.5,pending:null,seen:[],marks:[],future:[],history:[],last:''};let k=s.karma;for(let a of ['seen','marks','future','history'])if(!Array.isArray(k[a]))k[a]=[];k.merit=Number(k.merit)||0;k.debt=Number(k.debt)||0;k.next=Number(k.next)||s.worldAge+1.5;return k}
function apply(s,changes,limits){let k=initKarma(s),actual={};for(const [key,v] of Object.entries(changes||{})){let obj=key==='merit'||key==='debt'?k:s;let old=Number(obj[key])||0;let max=key==='hp'?limits.hp:key==='qi'?limits.qi:Infinity;let minimum=key==='hp'?1:0;obj[key]=Math.max(minimum,Math.min(max,old+v));actual[key]=obj[key]-old}return actual}
export function eventById(id){return events.find(e=>e.id===id)}
export function chooseKarma(s,index,limits,now=Date.now(),automatic=false){let k=initKarma(s),pending=k.pending;if(!pending)return null;let e=eventById(pending.id);if(!e)return null;let option=e.choices[index];if(!option)return null;let actual=apply(s,option.now,limits);if(option.mark&&!k.marks.includes(option.mark))k.marks.push(option.mark);let due=s.worldAge+option.years;k.future.push({event:e.title,choice:option.label,due,text:option.result,effects:option.future,automatic});let log={kind:'choice',year:s.worldAge,time:now,title:e.title,choice:option.label,text:option.delay,effects:actual,automatic,due};k.history.push(log);k.last=option.delay+' '+fmtEffects(actual);k.pending=null;k.next=s.worldAge+1.5;return log}
export function advanceKarma(s,seconds,limits,now=Date.now(),random=Math.random){
let k=initKarma(s),oldYear=s.worldAge,endYear=oldYear+Math.max(0,seconds)/YEAR_SECONDS,logs=[];
// Treat expiry as occurring at its original deadline, including on reconnect.
if(k.pending&&now>=k.pending.deadline){
  s.worldAge=Math.max(oldYear,endYear-(now-k.pending.deadline)/(YEAR_SECONDS*1000));
  let log=chooseKarma(s,k.pending.autoIndex,limits,k.pending.deadline,true);
  if(log)logs.push(log);
}
s.worldAge=endYear;
let due=k.future.filter(f=>f.due<=s.worldAge).sort((a,b)=>a.due-b.due);k.future=k.future.filter(f=>f.due>s.worldAge);
for(let f of due){let log={kind:'result',year:f.due,time:now,title:f.event,choice:f.choice,text:f.text,effects:apply(s,f.effects,limits),automatic:f.automatic};k.history.push(log);k.last=f.text+' '+fmtEffects(log.effects);logs.push(log)}
if(!k.pending&&s.worldAge>=k.next){
  let eligible=events.filter(e=>!e.requires||k.marks.includes(e.requires)),unused=eligible.filter(e=>!k.seen.includes(e.id));if(!unused.length){k.seen=[];unused=eligible}
  let linked=unused.filter(e=>e.requires),pool=linked.length?linked:unused,e=pool[Math.min(pool.length-1,Math.floor(random()*pool.length))];
  if(e){k.seen.push(e.id);k.pending={id:e.id,createdAt:now,deadline:now+DECISION_MS,autoIndex:Math.min(e.choices.length-1,Math.floor(random()*e.choices.length))}}
}
return logs}
