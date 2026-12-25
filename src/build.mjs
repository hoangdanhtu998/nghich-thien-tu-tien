import {build} from 'vite';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
const here=fileURLToPath(new URL('.',import.meta.url));
const result=await build({configFile:false,root:here,base:'./',publicDir:false,build:{
  write:false,target:'es2022',assetsInlineLimit:10000000,lib:{entry:resolve(here,'main.js'),name:'NghichThienTuTien',formats:['iife']},minify:true
}});
const js=(Array.isArray(result)?result[0]:result).output.find(a=>a.type==='chunk').code;
const css=await readFile(resolve(here,'style.css'),'utf8');
const template=await readFile(resolve(here,'index.html'),'utf8');
const license=await readFile(resolve(here,'../node_modules/three/LICENSE'),'utf8');
const humanoit=await readFile(resolve(here,'humanoit/LICENSE'),'utf8');
const html=template.replace('<link rel="stylesheet" href="./style.css">',()=>'<style>'+css+'</style>').replace('<script type="module" src="./main.js"></script>',()=>'<script>/*! Three.js\n'+license+'\nHumanoit • Anime face rig, adapted from 31ebd49\n'+humanoit+'*/\n'+js.replaceAll('</script','<\\/script')+'</script>');
if(/\.\/main\.js|\.\/style\.css/.test(html)||!html.includes('base64,'))throw Error('Missing inline resource');
const dest=resolve(here,'../public/index.html');
await writeFile(dest,html,'utf8');
console.log(dest,'bytes:',Buffer.byteLength(html));
