import * as T from 'three';
import {buildWorld as kingdom} from './kingdom.js';
import {buildWorld as frontier} from './frontier.js';
import * as knight from './kingdom-models.js';
import * as ranger from './frontier-models.js';
import {robotTypes,portal} from './game.js';
import {dispose,group,Art} from './art.js';

function buildRift(scene){
  const root=group(scene,portal.x,1.85,portal.z);
  const disk=new T.Mesh(new T.CircleGeometry(1.78,64),new T.ShaderMaterial({
    side:T.DoubleSide,uniforms:{t:{value:0}},
    vertexShader:'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 v;uniform float t;
      void main(){
        float r=length(v),a=atan(v.y,v.x);
        float f=sin(a*4.+r*17.-t*3.)*.11+sin(a*7.-r*12.+t*2.)*.04;
        vec3 c=mix(vec3(.24,.025,.51),vec3(.005,.7,1.),smoothstep(.24,.98,r+f));
        c+=vec3(.36,.8,1.)*(pow(r,12.)+.35*pow(1.-r,3.)+.05*sin(63.*r+t*4.+f*9.));
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  }));
  root.add(disk);
  const a=new Art();
  for(let i=0;i<20;i++){
    const f=i*Math.PI/10,s=Math.sin(f),c=Math.cos(f);
    a.box(0xffc05a,s*1.83,c*1.83,0,.49,.12,.2,0,0,-f);
    if(i%5===0)a.box(0xfffaac,s*1.83,c*1.83,0,.33,.33,.28,0,0,.785-f);
  }
  const ring=a.mesh(root,true);
  return game=>{
    root.visible=game.atPortal;
    disk.material.uniforms.t.value=game.clock;
    ring.rotation.z=game.clock*.35;
  };
}

export function createView(canvas){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.BasicShadowMap;
  renderer.shadowMap.autoUpdate=false;
  renderer.shadowMap.needsUpdate=true;
  renderer.autoClear=false;
  const cam=new T.PerspectiveCamera(67,1,.06,210);
  cam.rotation.order='YXZ';
  let scene,world,western,rift;
  const swordGear=knight.hands(),gunGear=ranger.hands();
  let quality=1,slowFrames=0;
  let fov;
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    renderer.setPixelRatio(quality*Math.min(devicePixelRatio,1.65,Math.sqrt(1650000/(w*h))));
    renderer.setSize(w,h,false);
    cam.aspect=w/h;cam.fov=fov=cam.aspect<1?78:cam.aspect>2?65:68;cam.updateProjectionMatrix();
  }
  resize();window.addEventListener('resize',resize);
  const boltShape=new T.IcosahedronGeometry(.16,1);
  const boltMat=new T.MeshBasicMaterial({color:0xff541a});
  const bolts=new Map();
  let actors,updates,foes;
  const sparks=[];
  const chip=new T.BoxGeometry(.05,.08,.045);
  const flare=new T.MeshBasicMaterial({color:0xffdd62});
  const blue=new T.MeshBasicMaterial({color:0x54faff});
  function particle(x,y,z,dx,dy,dz,life,size,magic){
    const o=new T.Mesh(chip,magic?blue:flare);o.position.set(x,y,z);o.scale.setScalar(size);scene.add(o);
    sparks.push({o,dx,dy,dz,life});
  }
  function impact(type,value,p){
    if(type==='shot'||type==='magic'){
      const {aim,w}=value;
      for(let j=3;j<24;j++){
        const f=j/24;
        particle(p.x+(aim.x-p.x)*f,1.47+((aim.y??1.24)-1.47)*f,p.z+(aim.z-p.z)*f,0,0,0,.075+.1*f,type==='magic'&&w===2?2.55:.62,w===2);
      }
    }
    if(type==='hit'||type==='kill'){
      for(let j=0;j<(type==='kill'?36:13);j++)particle(value.x,1.36,value.z,(Math.random()-.5)*4,Math.random()*3,(Math.random()-.5)*4,.36+Math.random()*.25,1.4,false);
    }
  }
  function render(game,dt){
    const p=game.p;
    if (quality>.7 && dt>.042 && ++slowFrames>=28) {
      quality-=.16;
      slowFrames=0;
      resize();
    } else if(dt<.032) slowFrames=Math.max(0,slowFrames-1);
    if(western!==game.western){
      western=game.western;
      if(scene){
        for(const a of sparks)a.o.removeFromParent();
        for(const o of bolts.values())o.removeFromParent();
        sparks.length=0;bolts.clear();
        scene.traverse(o=>o.shadow?.dispose());
        dispose(scene);actors=null;
      }
      scene=new T.Scene();
      world=(western?frontier:kingdom)(scene);
      rift=western?null:buildRift(scene);
      renderer.shadowMap.needsUpdate=true;
    }
    rift?.(game);
    if(foes!==game.foes){
      if(actors)dispose(actors);
      actors=group(scene);foes=game.foes;
      const pickup=western?ranger.pickup:knight.pickup;
      updates=[...foes.map(e=>(robotTypes.has(e.type)?ranger.robot:knight.soldier)(actors,e)),
        ...game.items.map(i=>pickup(actors,i))];
      actors.traverse(o=>o.castShadow=false);
    }
    for(const fn of updates)fn(game.clock);
    cam.fov=fov-p.zoom*25;cam.updateProjectionMatrix();
    cam.position.set(p.x,1.68+Math.sin(p.step)*.008*p.speed+Math.sin(game.clock*1.6)*.007,p.z);
    cam.rotation.set(p.pitch,-p.yaw,Math.sin(p.step*.5)*.002*p.speed+Math.sin(game.clock*54)*p.hurt*.035+p.swing*.009);
    world(game,cam,dt);
    for(const [b,o] of bolts)if(!game.bolts.includes(b)){o.removeFromParent();bolts.delete(b)}
    for(const b of game.bolts){
      if(!bolts.has(b)){
        const o=new T.Mesh(boltShape,boltMat);scene.add(o);bolts.set(b,o);
      }
      bolts.get(b).position.set(b.x,1.48,b.z);
      if(dt)particle(b.x,1.46,b.z,0,0,0,.19,1.6,false);
    }
    for(let i=sparks.length-1;i>=0;i--){
      const a=sparks[i];a.life-=dt;
      if(a.life<=0){a.o.removeFromParent();sparks.splice(i,1);continue;}
      a.o.position.x+=a.dx*dt;a.o.position.z+=a.dz*dt;a.o.position.y+=a.dy*dt;
      a.dy-=dt*5;a.o.rotation.z+=dt*5;
    }
    const gear=p.firearm?gunGear:swordGear;
    gear.draw(game,cam.aspect,dt);
    renderer.clear();renderer.render(scene,cam);renderer.clearDepth();renderer.render(gear.scene,gear.camera);
  }
  return {render,impact};
}
