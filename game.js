import R from '@dimforge/rapier3d-compat';
import * as kingdom from './kingdom-layout.js';
import * as frontier from './frontier-layout.js';

export const zones = [
  {name:'Ashvale',goal:'Clear the village',start:15,end:-15},
  {name:'Kingsbridge',goal:'Break the siege',start:-18,end:-43},
  {name:'The Crown Keep',goal:'Slay the Hollow King',start:-46,end:-69},
  {name:'Red Rock',goal:'Clear the outlaws',start:15,end:-15},
  {name:'Rail Canyon',goal:'Secure the trestle',start:-18,end:-43},
  {name:'Copper Mine',goal:'Destroy the Overlord',start:-46,end:-72}
];
export const portal={x:0,z:-68};
const encounters=[
  [['guard',-.75,6.5],['guard',4,-3],['drone',-3,-6],['guard',0,-11]],
  [['guard',-1.5,-24],['archer',2,-30],['warden',0,-38]],
  [['king',0,-61]],
  [['outlaw',-.42,6.5],['drone',3.4,-2],['guard',-3,-5],['outlaw',1,-11]],
  [['drone',-1.8,-25],['outlaw',2,-28],['guard',-1,-32],['marshal',0,-39]],
  [['overlord',0,-61],['outlaw',-4,-57],['guard',4,-57]]
];
const waves={
  1:[['archer',2.2,-41],['drone',-2,-41]],
  2:[['guard',-3,-66],['outlaw',3,-66]],
  4:[['drone',2,-41],['archer',-2,-41]],
  5:[['drone',-6,-65],['guard',6,-65],['outlaw',0,-69]]
};
const stats={
  guard:[101,15,2.9,2.45,.7,'Sentry'],
  archer:[69,13,1.5,14,1.05,'Longbow'],
  warden:[335,22,2.65,2.9,.82,'The Iron Warden'],
  king:[715,30,3.1,3.2,.9,'The Hollow King'],
  outlaw:[158,18,2.25,12,.86,'Outlaw'],
  drone:[98,14,3.5,9,.52,'Spark drone'],
  marshal:[595,24,2.85,15,.85,'Brass Marshal'],
  overlord:[1240,28,3.4,16,.81,'The Overlord']
};
export const robotTypes=new Set(['outlaw','drone','marshal','overlord']);
export const bosses=new Set(['warden','king','marshal','overlord']);
export const guns=[
  {name:'Six-shooter',capacity:6,delay:.34,reload:1.16,damage:41,range:29},
  {name:'Scattergun',capacity:2,delay:.52,reload:1.32,damage:122,range:13},
  {name:'Repeater',capacity:15,delay:.128,reload:1.64,damage:19,range:35}
];

export const weapons=['Longsword','Hunting bow','Sunfire',...guns.map(g=>g.name)];
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
export const bearing=(a,b)=>Math.atan2(b.x-a.x,a.z-b.z);
export const angleDiff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
export const emptyInput=()=>({x:0,z:0,aim:false,attack:false,run:false});
export const defaultSave=()=>({zone:0,armor:0,power:0,sword:0,weapon:0,taken:[],wins:0,kits:2});
export function loadSave(json){
  try{
    const s=JSON.parse(json);
    if(Number.isInteger(s.zone) && zones[s.zone] && Number.isInteger(s.weapon) && weapons[s.weapon] && [s.armor,s.sword,s.power,s.kits,s.wins].every(v=>Number.isSafeInteger(v)&&v>=0) && Array.isArray(s.taken))return s;
  }catch{}
  return defaultSave();
}

export class Game {
  constructor(save=defaultSave(),emit=()=>{}){
    this.emit=emit;
    this.world=new R.World({x:0,y:0,z:0});
    this.clock=0;
    this.state='playing';
    this.zone=save.zone;
    this.wins=save.wins;
    this.enterWorld(save);
  }
  get western(){return this.zone>=3}
  get atPortal(){return this.zone===2&&this.cleared}
  enterWorld(save){
    const layout=this.western?frontier:kingdom;
    const {houseSites,crates,fences,loot}=layout;
    const cacti=layout.cacti??layout.trees;
    this.p={x:0,z:zones[this.zone].start,yaw:0,pitch:0,hp:100,energy:100,
      armor:save.armor,power:save.power,kits:save.kits,weapon:save.weapon,sword:save.sword,blocking:false,guard:0,
      get slot(){return this.weapon%3},get firearm(){return this.weapon>=3},cool:0,swing:0,
      rounds:guns.map(g=>g.capacity),reload:0,zoom:0,hurt:0,immune:0,step:0,speed:0};
    this.p.body=this.body(this.p,.38);
    this.foes=[];
    this.bolts=[];
    this.items=loot.map(([type,x,z],id)=>({type,x,z,id,taken:save.taken.includes(id)}));
    const wall=(x,z,w,d)=>this.wall(x,z,w,d);
    wall(0,20,40,1);wall(0,-72,40,1);
    for(const side of [-1,1]){
      wall(side*15,2,1,35);wall(side*14,-58,1,30);
      wall(side*4.65,-29,1,28);
      for (const z of [-15,-43])wall(side*10,z,15,2);
    }
    for(const [x,z] of houseSites)wall(x,z,5.8,6.2);
    for(const [x,z] of cacti)wall(x,z,.72,.72);
    for(const [x,z,w] of fences)wall(x,z,w,.32);
    for(const [x,z] of crates)wall(x,z,1.1,1.1);
    this.gates=[-15,-43].map((z,i)=>i<this.zone%3?null:wall(0,z,5,.42));
    this.spawn();
    this.world.step();
  }
  wall(x,z,w,d){
    return this.world.createCollider(R.ColliderDesc.cuboid(w/2,2,d/2).setTranslation(x,1,z).setFriction(0));
  }
  body(a,r){
    const body=this.world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(a.x,1,a.z).lockRotations().enabledTranslations(true,false,true).setCanSleep(false));
    this.world.createCollider(R.ColliderDesc.ball(r).setFriction(0),body);
    return body;
  }
  squad(members){
    return members.map(([type,x,z])=>{
      const [base,dmg,speed,reach,delay,name]=stats[type];
      const hp=Math.round(base*(1+this.wins*.16+(!robotTypes.has(type)&&this.western?.56:0)));
      const e={x,z,type,name,hp,max:hp,dmg:dmg+this.wins*2,speed,reach,delay,
        yaw:Math.PI,stun:0,active:false,wind:0,cool:.4,flash:0,slash:0,cycle:0,mode:'',dead:0};
      e.body=this.body(e,type==='overlord'||type==='king'?.82:.4);
      return e;
    });
  }
  spawn(){
    this.foes=this.squad(encounters[this.zone]);
    this.cleared=false;
    this.phase=1;
    this.total=this.foes.length;
  }
  reinforce(){
    const guards=this.squad(waves[this.zone]);
    for(const e of guards)e.active=true;
    this.foes=[...this.foes,...guards];
    this.total=this.foes.length;
    this.phase=2;
    this.emit('note','Reinforcements incoming!');
  }
  checkpoint(){
    const {armor,power,kits,sword,weapon}=this.p;
    return {zone:this.zone,armor,power,sword,weapon,wins:this.wins,kits:Math.max(2,kits),taken:this.items.filter(i=>i.taken).map(i=>i.id)};
  }
  crossPortal(){
    const save={...this.checkpoint(),zone:3,taken:[]};
    this.world.free();
    this.world=new R.World({x:0,y:0,z:0});
    this.zone=3;
    this.enterWorld(save);
    this.emit('checkpoint',save);
  }
  clearLine(a,b){
    const d=distance(a,b);
    if (d<.01) return true;
    const ray=new R.Ray({x:a.x,y:1,z:a.z},{x:(b.x-a.x)/d,y:0,z:(b.z-a.z)/d});
    return !this.world.castRay(ray,d,true,R.QueryFilterFlags.ONLY_FIXED);
  }
  get alive(){return this.foes.filter(e=>e.hp>0)}
  get target(){
    const p=this.p;
    if(this.atPortal)return portal;
    return this.alive.sort((a,b)=>distance(a,p)-distance(b,p))[0] || {x:0,z:zones[this.zone].end-2};
  }
  equip(i){
    if (i===6){
      if (!this.p.kits || this.p.hp>=100) return this.emit('note',this.p.kits?'Already at full health':'No medkits left');
      this.p.kits--;this.p.hp=Math.min(100,this.p.hp+55);
      this.emit('heal','Health restored');return;
    }
    const p=this.p;
    if(weapons[i] && i!==p.weapon){
      p.reload=0;p.weapon=i;p.swing=0;p.blocking=false;p.guard=0;p.zoom=0;
      this.emit('equip',weapons[i]);
      if(p.firearm&&!p.rounds[p.slot])this.reload();
    }
  }
  reload(){
    const p=this.p,gun=guns[p.slot];
    if(!p.firearm||this.state!=='playing'||p.reload||p.rounds[p.slot]===gun.capacity)return;
    p.reload=gun.reload;
    this.emit('reload');
  }
  strike(){
    const p=this.p,w=p.slot,gun=guns[w];
    if(!p.firearm)return this.knightStrike();
    if(p.cool>0||p.reload||this.state!=='playing')return;
    if(!p.rounds[w])return this.reload();
    p.rounds[w]--;p.cool=gun.delay;p.swing=1;
    const hits=[];
    for(const e of this.alive){
      const d=distance(p,e);
      if(d>gun.range)continue;
      const radius=['overlord','king'].includes(e.type)?1.26:e.type==='marshal'?.85:.56;
      const width=radius+d*(w===1?.2:.029);
      const dx=Math.abs(angleDiff(p.yaw,bearing(p,e)))*d;
      const center=['overlord','king'].includes(e.type)?1.95:e.type==='drone'?1.58:1.32;
      const dy=Math.abs(1.68+Math.tan(p.pitch)*d-center);
      if(dx<=width&&dy<=width+.51&&this.clearLine(p,e))hits.push({e,d,dx,dy,center});
    }
    hits.sort((a,b)=>a.d-b.d);
    const reach=gun.range;
    const aim=hits.length?{...hits[0].e,y:hits[0].center}:
      {x:p.x+Math.sin(p.yaw)*reach,z:p.z-Math.cos(p.yaw)*reach,y:1.68+Math.tan(p.pitch)*reach};
    this.emit('shot',{aim,w});
    for(const {e,d,dx,dy} of w===1?hits:hits.slice(0,1)){
      const falloff=w===1?clamp(1.4-d*.105,.23,1):1;
      const critical=w!==1&&dx<.32&&dy<.34;
      this.damage(e,Math.round(gun.damage*(1+p.power*.18)*falloff*(critical?1.6:1)));
    }
    if(!p.rounds[w])this.reload();
  }
  knightStrike(){
    const p=this.p,w=p.weapon;
    if (p.cool>0 || p.blocking || this.state!=='playing')return;
    const cost=[6,12,35][w];
    if(p.energy<cost)return;
    p.energy-=cost;p.cool=[.47,.73,1][w];p.swing=1;
    this.emit('swing',w);
    const hits=this.alive.filter(e=>{
      const d=distance(p,e);
      const arc=w===0?1.05:Math.min(.6,.10+.8/d);
      return d<([3.25,24,17][w]+(e.type==='king'?.5:0)) && Math.abs(angleDiff(p.yaw,bearing(p,e)))<arc &&
        (w===0 || Math.abs(p.pitch-Math.atan2(e.type==='king'?.25:-.42,d))<.24+1/d) && this.clearLine(p,e);
    }).sort((a,b)=>distance(p,a)-distance(p,b));
    if(w){
      const aim=hits[0] || {x:p.x+Math.sin(p.yaw)*19,z:p.z-Math.cos(p.yaw)*19,y:1.6+Math.tan(p.pitch)*19};
      this.emit('magic',{aim,w});
    }
    for(const e of w===0?hits:hits.slice(0,1)){
      const dmg=[38+p.sword*15,47,85][w];
      this.damage(e,dmg);
      if(e.hp&&w===0&&robotTypes.has(e.type))e.stun=.19;
      if(w===2) for(const other of this.alive)if(other!==e && distance(other,e)<4&&this.clearLine(e,other))this.damage(other,56);
    }
  }
  damage(e,n){

    e.active=true;e.hp=Math.max(0,e.hp-n);e.flash=.15;
    this.emit('hit',e);
    if(this.phase===1 && bosses.has(e.type) && e.hp<=e.max*.5)this.reinforce();
    if(!e.hp){
      e.wind=0;
      this.world.removeRigidBody(e.body);e.body=null;
      this.emit('kill',e);
      this.p.energy=Math.min(100,this.p.energy+22);
      if(!this.alive.length && !this.cleared){
        this.cleared=true;
        this.bolts=[];
        if(this.atPortal){this.emit('portal');return;}
        if(this.zone===5){
          this.state='won';this.emit('won');return;
        }
        this.world.removeCollider(this.gates[this.zone%3],true);
        this.gates[this.zone%3]=null;
        this.emit('gate',this.zone);
      }
    }
  }
  hurt(e,n){
    const p=this.p;
    if(p.immune>0 || this.state!=='playing')return;
    if(p.blocking && Math.abs(angleDiff(p.yaw,bearing(p,e)))<1.4){
      if(p.guard<.36){
        e.wind=0;e.stun=1.65;p.immune=.55;p.energy=Math.min(100,p.energy+23);
        this.emit('parry','Parried!');return;
      }
      p.energy=Math.max(0,p.energy-18);
      n=Math.ceil(n*.2);
      this.emit('block');
    }
    p.hp=Math.max(0,p.hp-Math.max(1,n-p.armor*2));
    p.hurt=.36;p.immune=.48;
    this.emit('hurt');
    if(!p.hp){this.state='lost';this.emit('lost');}
  }
  enemy(e,dt){
    if(!e.hp){e.dead+=dt;return;}
    e.flash=Math.max(0,e.flash-dt);
    e.stun=Math.max(0,e.stun-dt);
    e.cool-=dt;e.slash=Math.max(0,e.slash-dt);
    if(e.stun){
      e.walk=0;e.body.setLinvel({x:0,y:0,z:0},true);return;
    }
    if(robotTypes.has(e.type))this.robotAI(e,dt);
    else this.knightAI(e,dt);
  }
  knightAI(e,dt){
    const p=this.p,d=distance(p,e),boss=e.type==='king';
    if(!e.active && d<(boss?15:e.type==='archer'?13:7.4) && this.clearLine(p,e))e.active=true;
    let speed=0;
    if(e.active){
      e.yaw=bearing(e,p);
      if(e.wind>0){
        e.wind=Math.max(0,e.wind-dt);
        if(!e.wind){
          e.slash=.35;e.cool=boss?.82:1.12;
          if(e.mode==='bolt'){
            const count=boss?3:1;
            for(let i=0;i<count;i++){
              const a=e.aim+(i-(count-1)/2)*.25;
              this.bolts.push({x:e.x,z:e.z,dx:Math.sin(a),dz:-Math.cos(a),owner:e,life:3});
            }
            this.emit('bolt');
          }else if(d<(e.mode==='slam'?5.1:e.reach+.48)&&this.clearLine(p,e))this.hurt(e,e.mode==='slam'?38:e.dmg);
        }
      }else if(e.cool<=0 && (d<e.reach || (boss&&d<18)) && this.clearLine(p,e)){
        e.mode=e.type==='archer'||(boss&&d>e.reach)?'bolt':boss&&e.cycle%3===2?'slam':'slash';
        e.aim=e.yaw;e.cycle++;e.wind=e.mode==='slam'?1.35:e.delay;
        this.emit('wind',e);
      }else if(d>e.reach*.76) speed=e.speed*(boss && e.hp<e.max/2?1.5:1);
    }
    e.walk=speed;
    e.body.setLinvel({x:Math.sin(e.yaw)*speed,y:0,z:-Math.cos(e.yaw)*speed},true);
  }
  robotAI(e,dt){
    const p=this.p,d=distance(p,e),boss=e.type==='overlord',elite=boss||e.type==='marshal';
    const visible=this.clearLine(p,e);
    if(!e.active && d<(boss?16:e.type==='drone'?13:8) && visible)e.active=true;
    let speed=0,side=0;
    if(e.active){
      e.yaw=bearing(e,p);
      if(e.wind>0){
        e.wind=Math.max(0,e.wind-dt);
        if(!e.wind){
          e.slash=.29;e.cool=elite?.94:1.13;
          const count=elite?(boss&&this.phase===2?5:3):1;
          for(let i=0;i<count;i++){
            const a=e.aim+(i-(count-1)/2)*.22;
            this.bolts.push({x:e.x,z:e.z,dx:Math.sin(a),dz:-Math.cos(a),owner:e,life:3});
          }
          this.emit('bolt');
        }
      }else if(e.cool<=0 && d<e.reach && visible){
        e.mode='bolt';e.aim=e.yaw;e.cycle++;e.wind=e.delay;
        this.emit('wind',e);
      }else if(d>e.reach*.65||!visible)speed=e.speed;
      else if(d<3)speed=-e.speed*.45;
      else if(e.type==='drone'||elite)side=Math.cos(this.clock*2.7)*e.speed;
    }
    e.walk=speed||side;
    const s=Math.sin(e.yaw),c=Math.cos(e.yaw);
    e.body.setLinvel({x:s*speed+c*side,y:0,z:-c*speed+s*side},true);
  }
  step(dt,input){
    if(this.state!=='playing')return;
    const p=this.p;
    this.clock+=dt;
    p.cool=Math.max(0,p.cool-dt);p.swing=Math.max(0,p.swing-dt*(p.firearm?6:2.6));p.hurt=Math.max(0,p.hurt-dt);
    p.immune=Math.max(0,p.immune-dt);
    if(p.reload){
      p.reload=Math.max(0,p.reload-dt);
      if(!p.reload){
        p.rounds[p.slot]=guns[p.slot].capacity;
        this.emit('loaded');
      }
    }
    const aiming=p.firearm&&input.aim&&!p.reload;
    p.blocking=!p.firearm&&input.aim&&p.energy>2&&p.swing<.4;
    p.guard=p.blocking?p.guard+dt:0;
    p.zoom+=(Number(aiming)-p.zoom)*(1-Math.exp(-dt*15));
    const length=Math.hypot(input.x,input.z);
    const run=length&&input.run&&!aiming&&!p.blocking&&p.energy>4;
    const speed=(aiming||p.blocking?2.7:run?8:5.3)/Math.max(1,length);
    p.speed=Math.min(length,1)*speed;p.step+=dt*p.speed*2.4;
    p.energy=clamp(p.energy+dt*(run?-19:p.blocking?-2:p.cool>.15?0:21),0,100);
    const s=Math.sin(p.yaw),c=Math.cos(p.yaw);
    p.body.setLinvel({x:(input.x*c+input.z*s)*speed,y:0,z:(input.x*s-input.z*c)*speed},true);
    if(input.attack)this.strike();
    if(this.state!=='playing')return;
    for(const e of this.foes){
      this.enemy(e,dt);
      if(this.state!=='playing')return;
    }
    this.world.timestep=dt;
    this.world.step();
    for(const a of [p,...this.alive]){
      const pos=a.body.translation();a.x=pos.x;a.z=pos.z;
    }
    this.bolts=this.bolts.filter(b=>{
      const next={x:b.x+b.dx*dt*11,z:b.z+b.dz*dt*11};
      if(!this.clearLine(b,next))return false;
      Object.assign(b,next);b.life-=dt;
      if(distance(p,b)<.63){this.hurt(b.owner,b.owner.dmg);return false;}
      return b.life>0;
    });
    if(this.state!=='playing')return;
    for(const i of this.items){
      if(i.taken||distance(p,i)>1.65)continue;
      i.taken=true;
      if(i.type==='kit')p.kits++;
      else p[i.type]++;
      this.emit('loot',{kit:'+1 medkit',sword:'Tempered blade  +15 damage',armor:'Plated armor  +2 defense',power:'Charged rounds  +18% damage'}[i.type]);
    }
    if(this.atPortal){
      if(distance(p,portal)<1.9)this.crossPortal();
      return;
    }
    if(this.cleared && p.z<zones[this.zone].end-1.35){
      this.zone++;
      p.hp=100;p.energy=100;p.kits=Math.max(p.kits,2);
      p.rounds=guns.map(g=>g.capacity);p.reload=0;
      this.spawn();
      this.emit('checkpoint',this.checkpoint());
    }
  }
  dispose(){this.world.free();}
}
