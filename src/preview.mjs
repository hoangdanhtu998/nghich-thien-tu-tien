import {chromium} from 'playwright';
import {createServer} from 'vite';
import {writeFile} from 'node:fs/promises';
const server=await createServer({configFile:false,root:process.cwd(),publicDir:false,server:{host:'127.0.0.1',port:0,hmr:false},logLevel:'error'});
await server.listen();
const browser=await chromium.launch({executablePath:process.env.ASTRA_CHROME,headless:true,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
try{
 const page=await browser.newPage({viewport:{width:1220,height:760}});
 page.on('console',entry=>{if(['error','warning'].includes(entry.type()))console.log(entry.text().slice(0,1900));});
 page.on('pageerror',e=>console.log(e.stack?.slice(0,1200)));
 const base=server.resolvedUrls.local[0]+'work/van-kiem/';
 await page.goto(base+(process.argv[2]||''));
 await page.waitForFunction(()=>window.__frameReady===true,null,{timeout:32000});
 console.log(await page.evaluate(()=>window.__sceneQA));
 await page.screenshot({path:'renders/demo.jpg',quality:94});
}finally{await browser.close();await server.close()}
