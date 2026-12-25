import {chromium} from 'playwright';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {strict as assert} from 'node:assert';
const browser=await chromium.launch({executablePath:process.env.ASTRA_CHROME,headless:true,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
try{
 const page=await browser.newPage({viewport:{width:860,height:540},offline:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',e=>{if(e.type()==='error')errors.push(e.text())});
 page.setDefaultTimeout(65000);
 await page.goto(pathToFileURL(resolve('../Nghich-Thien-Tu-Tien.html')).href);
 await page.waitForFunction(()=>window.__frameReady===true);
 assert.equal(await page.locator('#go').innerText(),'Tạo nhân vật');
 await page.locator('#go').click();await page.locator('#confirmCreate').click();
 await page.waitForFunction(()=>document.querySelector('#tags .tag'));
 await page.keyboard.press('Escape');
 await page.getByRole('heading',{name:'Tạm dừng'}).waitFor();
 console.log(await page.title(),await page.locator('#wave').innerText(),await page.locator('#auto').innerText(),await page.locator('#dialogTitle').innerText());
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
