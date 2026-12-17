import './style.css';
import R from '@dimforge/rapier3d-compat';
import {createElement,Pause,Shield,Sword,Crosshair,Scan,RotateCw,Volume2,VolumeX} from 'lucide';
import {Game,emptyInput,defaultSave,loadSave,guns,zones,distance,angleDiff,bearing,clamp} from './game.js';
import {createView} from './view.js';

const $=id=>document.getElementById(id);
const canvas=$('view'),menu=$('menu'),slots=[...document.querySelectorAll('#slots button')];
const touch=matchMedia('(pointer:coarse)').matches;
const key='steel-and-dust-v1';
function read(k){try{return localStorage.getItem(k)}catch{return null}}
function store(k,v){try{localStorage.setItem(k,v)}catch{}}
let checkpoint=loadSave(read(key)),game,view,paused=false,confirmRestart=false;
let noteEnd=0,hitEnd=0,muted=read(key+'-muted')==='yes',audio;
function icon(id,glyph){$(id).replaceChildren(createElement(glyph))}
icon('reload',RotateCw);icon('pause',Pause);
function soundIcon(){
  icon('sound',muted?VolumeX:Volume2);
  $('sound').title=muted?'Enable sound':'Mute sound';
  $('sound').setAttribute('aria-label',$('sound').title);
}
function enableSound(){
  if(muted||!window.AudioContext)return;
  try{audio??=new AudioContext();if(audio.state==='suspended')audio.resume().catch(()=>{});}catch{}
}
function tone(hz,end,duration,volume=.055,type='sine',delay=0){
  if(muted||!audio)return;
  const o=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+delay;
  o.type=type;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+duration);
  gain.gain.setValueAtTime(.001,t);gain.gain.linearRampToValueAtTime(volume,t+.014);gain.gain.exponentialRampToValueAtTime(.001,t+duration);
  o.connect(gain).connect(audio.destination);o.start(t);o.stop(t+duration);
}
function sound(type){
  if(type==='swing')tone(410,42,.23,.04,'triangle');
  if(type==='parry'||type==='block')tone(1079,790,.43,.09);
  if(type==='magic')tone(393,733,.16);
  if(type==='shot'){
    const w=game.p.slot;
    tone([242,126,309][w],32,[.24,.42,.15][w],.24,'triangle');
    tone(856,74,.091,.053,'sawtooth');
    if(audio&&!muted){
      const len=audio.sampleRate*(w===1?.29:.13);
      const buffer=audio.createBuffer(1,len,audio.sampleRate),data=buffer.getChannelData(0);
      for(let j=0;j<len;j++)data[j]=(Math.random()-.5)*.5*Math.exp(-6*j/len);
      const source=audio.createBufferSource();source.buffer=buffer;source.connect(audio.destination);source.start();
    }
  }
  if(type==='reload'||type==='loaded'){tone(490,98,.09,.042,'square');tone(892,248,.065,.032,'triangle',.094)}
  if(type==='hit'||type==='kill'){tone(157,34,.22,.16,'triangle');tone(1400,500,.08,.04);}
  if(type==='hurt'||type==='lost')tone(119,28,.47,.18,'triangle');
  if(type==='wind')tone(112,290,.41,.026,'sawtooth');
  if(type==='bolt')tone(830,156,.28,.044,'triangle');
  if(type==='equip')tone(393,733,.16);
  if(['portal','heal','checkpoint','gate','won','loot'].includes(type)){
    const notes=type==='won'?[330,415,494,660,830,988]:[494,659,988];
    notes.forEach((n,i)=>tone(n,n*1.005,.45,.064,'sine',i*.1));
  }
}
function note(message){
  $('note').textContent=message;noteEnd=game.clock+2.3;
}
function save(s){checkpoint=s;store(key,JSON.stringify(s))}
function event(type,value){
  sound(type);
  view.impact(type,value,game.p);
  if(type==='hit')hitEnd=game.clock+.16;
  if(['parry','note','loot','heal','equip'].includes(type))note(value);
  if(type==='gate')note('Gate open');
  if(type==='portal')note('The portal to Red Rock is open');
  if(type==='checkpoint'){save(value);note(zones[game.zone].name+'  ·  Checkpoint saved')}
  if(type==='won')save({...defaultSave(),wins:game.wins+1});
  if(type==='won'||type==='lost')openMenu();
}
const input=emptyInput(),keys=new Set();
let moveTouch,lookTouch,lookX,lookY,mouseDrag,stickX=0,stickZ=0;
function clearInput(){
  keys.clear();Object.assign(input,emptyInput());
  moveTouch=lookTouch=mouseDrag=null;stickX=stickZ=0;
  $('stick').firstChild.style.transform='';
}
function newGame(){
  game?.dispose();game=new Game(checkpoint,event);noteEnd=0;hitEnd=0;
  $('note').textContent='';clearInput();
}
function openMenu(){
  if(!game||paused)return;
  paused=true;clearInput();
  if(document.pointerLockElement)document.exitPointerLock();
  const won=game.state==='won',lost=game.state==='lost';
  $('chapter').textContent=(game.zone+1)+' / 6  ·  '+zones[game.zone].name+'  ·  Run '+(game.wins+1);
  menu.querySelector('h1').textContent=won?'Two worlds saved':lost?'You have fallen':'Steel & Dust';
  $('context').textContent=won?'Ashvale and Red Rock are free. Face a stronger invasion?':lost?'Your last checkpoint awaits.':'Defeat the Hollow King and stop the machines beyond the portal.';
  $('help').hidden=won||lost;
  $('hint').textContent=won?'':touch?'Drag to look. Tap the ammo counter to reload.':'Time a block to parry. Aim for the machines’ glowing cores.';
  $('resume').textContent=won?'New run':lost?'Retry checkpoint':'Resume';
  $('restart').hidden=won;confirmRestart=false;$('restart').textContent='Restart run';
  menu.showModal();
}
function resume(){
  if(game.state!=='playing')newGame();
  paused=false;menu.close();canvas.focus();clearInput();last=performance.now();
}
$('pause').onclick=openMenu;
$('resume').onclick=resume;
menu.oncancel=e=>{e.preventDefault();if(game.state==='playing')resume();};
$('restart').onclick=()=>{
  if(!confirmRestart){confirmRestart=true;$('restart').textContent='Confirm restart from Ashvale';return}
  save({...defaultSave(),wins:game.wins});newGame();resume();
};
$('sound').onclick=()=>{
  muted=!muted;store(key+'-muted',muted?'yes':'no');soundIcon();enableSound();tone(460,740,.19);canvas.focus();
};
function equip(index){if(game&&!paused){if(touch&&index<6)input.aim=false;game.equip(index);canvas.focus()}}
slots.forEach((slot,i)=>slot.onclick=()=>equip(i));
$('ammo').onclick=()=>{if(game&&!paused){game.reload();canvas.focus()}};
function look(dx,dy,k){
  k*=1-game.p.zoom*.5;
  game.p.yaw+=dx*k;
  game.p.pitch=clamp(game.p.pitch-dy*k,-1.17,1.05);
}
window.addEventListener('keydown',e=>{
  if(!game || paused)return;
  if(e.code==='Escape'||e.code==='KeyP'){openMenu();return;}
  if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault();
  enableSound();keys.add(e.code);
  if(!e.repeat&&e.code.startsWith('Digit'))equip(Number(e.key)-1);
  if(e.code==='Space'){input.attack=true;game.strike()}
  if(e.code==='KeyQ'&&!e.repeat)equip((game.p.weapon+3)%6);
  if(e.code==='KeyR')game.reload();
  if(e.code==='KeyF')input.aim=true;
});
window.addEventListener('keyup',e=>{
  keys.delete(e.code);if(e.code==='Space')input.attack=false;if(e.code==='KeyF')input.aim=false;
});
window.addEventListener('blur',()=>{if(game&&game.clock>1)openMenu()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)openMenu()});
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement && !paused)openMenu()});
document.addEventListener('mousemove',e=>{
  if(game&&!paused&&document.pointerLockElement===canvas)look(e.movementX,e.movementY,.00245);
});
canvas.oncontextmenu=e=>e.preventDefault();
canvas.onpointerdown=e=>{
  if(!game||paused)return;
  enableSound();
  if(e.pointerType==='touch'){
    if(lookTouch!=null)return;
    lookTouch=e.pointerId;lookX=e.clientX;lookY=e.clientY;canvas.setPointerCapture(e.pointerId);return;
  }
  if(!document.pointerLockElement){
    try{canvas.requestPointerLock?.()?.catch(()=>{});}catch{}
    mouseDrag=e.pointerId;
  }
};
canvas.onmousedown=e=>{
  if(!game||paused||e.sourceCapabilities?.firesTouchEvents)return;
  if(e.button===0){input.attack=true;game.strike()}
  if(e.button===2)input.aim=true;
};
window.addEventListener('mouseup',e=>{
  if(e.button===0)input.attack=false;
  if(e.button===2)input.aim=false;
});
canvas.onpointermove=e=>{
  if(paused||!game||document.pointerLockElement)return;
  if(e.pointerId===lookTouch){
    look(e.clientX-lookX,e.clientY-lookY,.0054);lookX=e.clientX;lookY=e.clientY;
  }else if(e.pointerId===mouseDrag)look(e.movementX,e.movementY,.004);
};
function moveStick(e){
  const r=$('stick').getBoundingClientRect();
  const x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
  const d=Math.max(35,Math.hypot(x,y));
  stickX=x/d;stickZ=-y/d;$('stick').firstChild.style.transform='translate('+stickX*32+'px,'+(-stickZ*32)+'px)';
}
$('stick').onpointerdown=e=>{enableSound();moveTouch=e.pointerId;$('stick').setPointerCapture(moveTouch);moveStick(e)};
$('stick').onpointermove=e=>{if(e.pointerId===moveTouch)moveStick(e)};
for(const id of ['attack','guard']){
  const el=$(id),action=id==='attack'?'attack':'aim';
  el.onpointerdown=e=>{
    if(paused||!game)return;
    if(action==='aim'){input.aim=!input.aim;return;}
    if(!game.p.firearm)input.aim=false;
    lookTouch=e.pointerId;lookX=e.clientX;lookY=e.clientY;
    enableSound();el.setPointerCapture(e.pointerId);input[action]=true;if(action==='attack')game.strike()};
  if(action==='attack'){
    el.onpointermove=canvas.onpointermove;
    el.onlostpointercapture=()=>input.attack=false;
  }
}
function release(e){
  if(e.pointerId===moveTouch){moveTouch=null;stickX=stickZ=0;$('stick').firstChild.style.transform='';}
  if(e.pointerId===lookTouch)lookTouch=null;
  if(e.pointerType!=='touch'){
    mouseDrag=null;
    if(!(e.buttons&1))input.attack=false;
    if(!(e.buttons&2))input.aim=false;
  }
}
window.addEventListener('pointerup',release);window.addEventListener('pointercancel',release);
canvas.onwheel=e=>{if(game&&!paused)equip((game.p.weapon+(e.deltaY>0?1:5))%6)};
const ticks=Array.from({length:48},(_,i)=>{
  const tick=document.createElement('span');tick.textContent=['N','E','S','W'][i/12]||'';
  $('scale').append(tick);return tick;
});
function text(el,t){if(el.textContent!==String(t))el.textContent=t;}
let gunMode;
function hud(){
  const p=game.p,alive=game.alive,target=game.target;
  $('health').style.transform='scaleX('+p.hp/100+')';text($('hp'),p.hp+' / 100');
  $('energy').style.transform='scaleX('+p.energy/100+')';
  if($('armor').childElementCount!==p.armor)$('armor').replaceChildren(...Array.from({length:p.armor},()=>createElement(Shield)));
  $('hurt').style.opacity=p.hurt*1.25;
  $('cross').classList.toggle('hit',hitEnd>game.clock);
  const bossDown=game.zone%3===2&&!alive.some(e=>e.type==='overlord'||e.type==='king');
  const goal=game.atPortal?'Enter the portal':game.cleared?'Enter '+(zones[game.zone+1]?.name||'the mine'):bossDown?'Defeat the patrol':zones[game.zone].goal;
  text($('goal'),goal);
  text($('count'),!game.cleared&&game.total>1?(game.total-alive.length)+' / '+game.total:'');
  text($('quantity'),p.kits);
  if(gunMode!==p.firearm){
    gunMode=p.firearm;
    $('ammo').hidden=!gunMode;
    $('knight').hidden=gunMode;$('ranger').hidden=!gunMode;
    icon('attack',gunMode?Crosshair:Sword);icon('guard',gunMode?Scan:Shield);
    $('attack').setAttribute('aria-label',gunMode?'Fire':'Attack');
    $('guard').setAttribute('aria-label',gunMode?'Aim':'Block');
  }
  const gun=guns[p.slot];
  text($('rounds'),p.reload?'Reloading':p.rounds[p.slot]+' / '+gun.capacity);
  text($('gun'),gun.name);
  $('fill').style.transform='scaleX('+(p.reload?1-p.reload/gun.reload:p.rounds[p.slot]/gun.capacity)+')';
  $('ammo').classList.toggle('loading',!!p.reload);
  $('guard').classList.toggle('enabled',input.aim);
  $('cross').classList.toggle('wide',p.weapon===4);
  slots.forEach((b,i)=>b.classList.toggle('selected',p.weapon===i));
  ticks.forEach((el,i)=>{
    const d=angleDiff(i*Math.PI/24,p.yaw);
    el.hidden=Math.abs(d)>1.12;
    if(!el.hidden)el.style.left=50+45*d+'%';
  });
  const diff=angleDiff(bearing(p,target),p.yaw);
  $('marker').style.left=clamp(50+45*diff,3,97)+'%';
  const foe=alive.filter(e=>e.active&&Math.abs(angleDiff(bearing(p,e),p.yaw))<.87).sort((a,b)=>distance(p,a)-distance(p,b))[0];
  $('foe').hidden=!foe;
  if(foe){
    text($('foe').firstChild,foe.name);
    $('foe').querySelector('i').style.transform='scaleX('+foe.hp/foe.max+')';
  }
  const threat=alive.find(e=>e.wind&&distance(p,e)<19);
  text($('warning'),threat?(threat.mode==='slam'?'Ground slam':threat.mode==='bolt'?'Incoming fire':'Incoming strike'):'');
  if(game.clock>noteEnd)text($('note'),'');
}
let last=0;
function frame(now){
  requestAnimationFrame(frame);
  const dt=Math.max(0,Math.min(.1,(now-last)/1000));last=now;
  if(paused)return;
  input.x=stickX+Number(keys.has('KeyD'))-Number(keys.has('KeyA'));
  input.z=stickZ+Number(keys.has('KeyW'))-Number(keys.has('KeyS'));
  input.run=keys.has('ShiftLeft')||keys.has('ShiftRight');
  look(Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft')),Number(keys.has('ArrowDown'))-Number(keys.has('ArrowUp')),dt*1.94);
  const count=Math.max(1,Math.ceil(dt*60));
  if(dt>0)for(let i=0;i<count;i++)game.step(dt/count,input);
  hud();view.render(game,dt);
}
async function boot(){
  soundIcon();
  await R.init();
  view=createView(canvas);newGame();
  hud();view.render(game,0);
  $('cover').hidden=true;
  last=performance.now();requestAnimationFrame(frame);
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();openMenu()});
canvas.addEventListener('webglcontextrestored',()=>location.reload());
boot().catch(e=>{console.error(e);$('load').textContent='Unable to start. Enable WebGL 2 and reload.'});
