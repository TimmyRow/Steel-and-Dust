import test from 'node:test';
import assert from 'node:assert/strict';
import R from '@dimforge/rapier3d-compat';
import {Game,emptyInput,loadSave,distance,bearing} from '../game.js';
await R.init();

test('a run is winnable through normal movement, combat and kits',()=>{
  const saves=[],kills=[];
  const g=new Game(undefined,(type,v)=>{
    if(type==='checkpoint')saves.push(loadSave(JSON.stringify(v)));
    if(type==='kill')kills.push(v.type);
  });
  for(let i=0;i<60*210&&g.state==='playing';i++){
    if(g.p.hp<50&&g.p.kits)g.equip(6);
    const e=g.target,d=distance(g.p,e);
    g.p.yaw=bearing(g.p,e);
    g.p.pitch=Math.atan2(e.type==='overlord'?.27:-.36,d);
    const loaded=[5,3,4].find(i=>g.p.rounds[i-3])??5;
    const w=d<2.9&&g.p.energy>=6?0:g.zone>=3?loaded:3;
    if(!g.cleared&&w!==g.p.weapon)g.equip(w);

    const x=g.zone===5?Math.sin(i/24)*.96:0;
    g.step(1/60,{...emptyInput(),x,z:g.cleared||d>6?1:0,attack:!g.cleared&&d<25});
  }
  assert.equal(g.state,'won','zone '+g.zone+' kills '+kills.length+' hp '+g.p.hp+' at '+g.p.z);
  assert.equal(kills.length,28);
  assert.deepEqual(saves.map(s=>s.zone),[1,2,3,4,5]);
  for(const s of saves){
    const retry=new Game(s);
    if(s.zone%3)assert.equal(retry.gates[s.zone%3-1],null);
    assert.equal(retry.p.weapon,s.weapon);
    assert.equal(retry.p.hp,100);
    assert.ok(retry.items.filter(i=>i.taken).length===s.taken.length);
    retry.dispose();
  }
  g.dispose();
});


test('ammo, reload, swapping, range, aiming and cover',()=>{
  const g=new Game(),p=g.p,e=g.target;
  const wait=n=>{for(let i=0;i<n;i++)g.step(1/60,{...emptyInput(),aim:true})};
  g.equip(3);p.yaw=bearing(p,e);g.strike();
  assert.equal(p.rounds[0],5);
  assert.ok(e.hp<e.max);
  g.reload();g.strike();assert.equal(p.rounds[0],5);
  g.equip(0);assert.equal(p.reload,0);
  g.equip(3);assert.equal(p.rounds[0],5);
  g.reload();wait(75);assert.equal(p.rounds[0],6);
  assert.ok(p.zoom>0);
  g.equip(4);p.yaw=Math.PI;
  g.strike();wait(34);g.strike();
  assert.equal(p.rounds[1],0);
  assert.ok(p.reload>0);
  wait(88);assert.equal(p.rounds[1],2);
  assert.equal(g.clearLine({x:0,z:-13},{x:0,z:-17}),false);
  g.equip(5);p.yaw=bearing(p,e);g.strike();
  assert.equal(p.rounds[2],14);
  g.dispose();
});

test('enemy fire can end a run',()=>{
  const g=new Game();
  g.equip(3);g.p.yaw=bearing(g.p,g.target);g.strike();
  for(let i=0;i<60*30&&g.state==='playing';i++)g.step(1/60,emptyInput());
  assert.equal(g.state,'lost');
  g.dispose();
});

test('parry, guard, damage immunity and death',()=>{
  const g=new Game(),e=g.target;
  g.step(1/60,{...emptyInput(),aim:true});g.hurt(e,25);
  assert.equal(g.p.hp,100);assert.ok(e.stun>0);
  for (let i=0;i<45;i++)g.step(1/60,{...emptyInput(),aim:true});
  g.hurt(e,25);g.hurt(e,25);assert.equal(g.p.hp,95);
  for(let i=0;i<60;i++)g.step(1/60,emptyInput());
  g.hurt(e,200);assert.equal(g.state,'lost');
  g.dispose();
});

test('archery and magic consume stamina and hit aimed targets; the gate blocks shots',()=>{
  const g=new Game(),e=g.target;
  g.p.yaw=bearing(g.p,e);
  g.equip(1);g.strike();assert.equal(e.hp,e.max-47);
  for(let i=0;i<50;i++)g.step(1/60,emptyInput());
  const energy=g.p.energy;
  g.equip(2);g.strike();assert.equal(e.hp,0);
  assert.equal(g.p.energy,energy-35+22);
  assert.equal(g.clearLine({x:0,z:-13},{x:0,z:-17}),false);
  g.dispose();
});
