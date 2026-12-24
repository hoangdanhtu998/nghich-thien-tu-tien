import {chromium} from 'playwright';
import {readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const list=JSON.parse(await readFile('work/van-kiem/models/manifest.json','utf8'));
const browser=await chromium.launch({executablePath:process.env.ASTRA_CHROME,headless:true,args:['--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:1580,height:880},offline:true});
 const grid=list.map(x=>'<article><a href="./'+x.code+'/09-Face-0.jpg"><img class="head" src="./'+x.code+'/09-Face-0.jpg"></a><a href="./'+x.code+'/01-Rest-0.jpg"><img class="body" src="./'+x.code+'/01-Rest-0.jpg"></a><footer><small>'+x.code.slice(0,4)+'</small><br><b>'+x.name+'</b><p>'+x.art+'</p></footer></article>');
 const html='<!doctype html><html lang="vi"><meta charset="utf-8"><title>Vân Kiếm • Đồ giám</title><style>body{margin:0;color:#f9e4b9;background:#0b2024;font:15px Segoe UI,sans-serif;padding-bottom:40px}header{display:flex;justify-content:space-between;align-items:center;margin:30px 40px 24px}h1,b{font-family:"Times New Roman";font-weight:400;font-size:42px;margin:0}b{font-size:21px;line-height:1.55;color:#fff3d6}small{letter-spacing:.16em;color:#e5bd77}section{display:grid;grid-template-columns:repeat(10,1fr);margin:0 40px;gap:8px}article{text-align:center;background:#163136;border:1px solid #a9875866;overflow:hidden}a{display:block;overflow:hidden}img{width:100%;display:block;object-fit:cover}img.head{height:153px;object-position:center 41%;border-bottom:2px solid #163136}img.body{height:211px;object-fit:cover;transform:scale(1.18);transform-origin:78% 51%}footer{padding:9px 0 13px;line-height:1.55;color:#b6d7cd}p{margin:0;font-size:13px}@media(max-width:1130px){section{grid-template-columns:repeat(5,1fr)}}@media(max-width:700px){section{grid-template-columns:repeat(2,1fr);margin:0 12px}header{margin:18px 12px}h1{font-size:23px}small{font-size:10px}}</style><header><h1>Vân Kiếm <span style="color:#c7a577">·</span> Vạn Kiếp</h1><small>ĐỒ GIÁM NHÂN VẬT　 /　 01 — 50</small></header><section>'+grid.join('')+'</section></html>';
 const dest=resolve('renders/van-models/index.html');
 await writeFile(dest,html,'utf8');await page.goto(pathToFileURL(dest).href);
 if(!await page.evaluate(()=>[...document.images].every(i=>i.naturalWidth>0)))throw Error('Image load');
 await page.screenshot({path:'../Nang-cap/Van-Kiem-Do-Giam.jpg',quality:95,fullPage:true});
}finally{await browser.close()}
