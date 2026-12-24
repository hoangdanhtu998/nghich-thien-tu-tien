import {chromium} from 'playwright';
import {createServer} from 'vite';
import {readFile,writeFile,mkdir,readdir} from 'node:fs/promises';
const server=await createServer({configFile:false,root:process.cwd(),publicDir:false,server:{host:'127.0.0.1',port:0,hmr:false},logLevel:'error'});
await server.listen();
const browser=await chromium.launch({executablePath:process.env.ASTRA_CHROME,headless:true,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const out='renders/van-models';
try{
  const page=await browser.newPage({viewport:{width:640,height:800}});
  page.on('pageerror',e=>console.log(e.stack));
  page.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(0,500))});
  await page.goto(server.resolvedUrls.local[0]+'work/van-kiem/model-view.html');
  await page.waitForFunction(()=>!!window.loadRig);
  const entries=process.argv[2]?[{code:process.argv[2]}]:JSON.parse(await readFile('work/van-kiem/models/manifest.json','utf8'));
  const failures=[];
  for(const {code} of entries){
    if(process.env.ONLY_DAO&&!code.includes('_dt'))continue;
    if(process.env.RESUME_TURNS&&await readdir(out+'/'+code).then(a=>a.length===12).catch(()=>false))continue;
    try{
    await page.evaluate(name=>loadRig(name),code);
    await mkdir(out+'/'+code,{recursive:true});
    const views=[...Array.from({length:8},(_,i)=>[i*45,'Rest',0]),[0,'Face',0],[-57,'Strike',.24],[-57,'Strike',.42],[-57,'Strike',.84]];
    for(const [i,[angle,clip,sec]] of views.entries()){
      const jpeg=await page.evaluate(args=>showRig(...args),[angle,clip,sec]);
      await writeFile(out+'/'+code+'/'+String(i+1).padStart(2,'0')+'-'+clip+'-'+(clip==='Strike'?String(sec):angle)+'.jpg',Buffer.from(jpeg,'base64'));
    }
    console.log(code,views.length,'views');
    }catch(err){failures.push([code,err.message.slice(0,128)])}
  }
  console.log('Crop or render failures',JSON.stringify(failures));if(failures.length)process.exitCode=1;
}finally{await browser.close();await server.close()}
