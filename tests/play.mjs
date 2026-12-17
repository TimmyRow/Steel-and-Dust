import {chromium} from 'playwright';
import {PNG} from 'pngjs';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
await mkdir('qa',{recursive:true});
const url=process.argv[2]||'http://127.0.0.1:5200/';
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']});
try{
  for(const [width,height,mobile] of [[1280,760,false],[390,844,true],[844,390,true]]){
    const page=await browser.newPage({viewport:{width,height},hasTouch:mobile,isMobile:mobile});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(url,{waitUntil:'domcontentloaded'});
    await page.waitForSelector('#cover',{state:'hidden',timeout:30000});
    await page.evaluate(()=>document.fonts.ready);
    const snap=async tag=>PNG.sync.read(await page.screenshot({path:'qa/'+width+'-'+tag+'.png'})).data;
    const initial=await snap('start');
    let colors=new Set();
    for(let i=0;i<initial.length;i+=160)colors.add(initial.readUInt32BE(i));
    assert.ok(colors.size>100,'blank or flat frame');
    if(!mobile){
      await page.keyboard.press('KeyQ');
      await page.keyboard.press('Space');
      await page.waitForFunction(()=>document.querySelector('#rounds').textContent==='5 / 6');
      await page.keyboard.press('KeyR');
      await page.waitForFunction(()=>document.querySelector('#rounds').textContent==='6 / 6');
      await page.keyboard.down('KeyW');
      await page.waitForFunction(()=>!document.querySelector('#foe').hidden,null,{timeout:14000});
      await page.keyboard.up('KeyW');
      await page.keyboard.press('Digit5');
      await page.keyboard.down('KeyF');
    }else{
      await page.locator('#slots button').nth(5).tap();
      await page.locator('#attack').tap();
      await page.waitForFunction(()=>document.querySelector('#rounds').textContent==='14 / 15');
      await page.locator('#guard').tap();
      await page.waitForSelector('#guard.enabled');
    }
    const selection = mobile?'Repeater':'Scattergun';
    assert.equal(await page.locator('#slots .selected').getAttribute('title'),selection);
    const next=await snap('action');
    let changes=0;
    for(let i=0;i<initial.length;i+=16)if(Math.abs(initial[i]-next[i])>20)changes++;
    assert.ok(changes>width*height*.003,'scene did not change');
    await page.locator('#pause').click();
    assert.ok(await page.locator('#menu').isVisible());
    await page.locator('#resume').click();
    assert.equal(await page.locator('#menu').isVisible(),false);
    assert.deepEqual(errors,[]);
    console.log(width,height,'ok',colors.size,'colors,',changes,'changed samples');
    await page.close();
  }
}finally{await browser.close()}
