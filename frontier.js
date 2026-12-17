import * as T from 'three';
import {Art,rng} from './art.js';
import {houseSites,cacti,crates,fences} from './frontier-layout.js';

const rand=rng(18),pick=a=>a[Math.floor(rand()*a.length)],range=(a,b)=>a+rand()*(b-a);
const timber=[0x9e5032,0x984832,0xa65b37,0xb06139],wood=0x673529,dark=0x3c2831,metal=0x343646;
const rocks=[0xbc573d,0xc46043,0xdf784d,0xa84433,0xf69d62];
function mesa(a,x,z,r,h){
  const rot=range(0,3),n=7;
  a.cyl(rocks[1],x,h*.25-2,z,r*.92,r*1.68,h*.5+4,n,0,rot);
  for(const [y,ht,b,t,i] of [[.5,.17,.92,.89,0],[.67,.04,.89,.91,2],[.71,.22,.91,.85,1],[.93,.06,.85,.9,3],[.99,.032,.9,.9,4]]){
    a.cyl(rocks[i],x,(y+ht/2)*h,z,t*r,b*r,h*ht,n,0,rot);
  }
}
function sign(scene,label,x,y,z,w,h,turn=0){
  const cv=document.createElement('canvas');cv.width=768;cv.height=192;
  const c=cv.getContext('2d');
  c.fillStyle='#492528';c.fillRect(0,0,768,192);
  c.strokeStyle='#edaa58';c.lineWidth=7;c.strokeRect(13,13,742,166);
  c.fillStyle='#ffdf90';c.font='bold 129px Georgia,serif';
  c.textAlign='center';c.textBaseline='middle';c.fillText(label,384,104,690);
  const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;
  const obj=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));
  obj.position.set(x,y,z);obj.rotation.y=turn;scene.add(obj);
}
function store(a,scene,x,z,label,i){
  const paint=[0x268182,0xb94229,0x597985,0xd9994c][i];
  const s=-Math.sign(x),front=z+3.1;
  a.box(wood,x,2.52,z,5.8,5,6.2);
  for(let k=0;k<21;k++){
    a.box(k%3?paint:paint-0x0a0704,x,.13+.25*k,z,5.9,.234,6.28);
  }
  for(const y of [.31,2.68,5.2])a.box(wood,x,y,z,6,.17,6.42);
  a.box(dark,x,5.34,z,6.26,.18,6.7);
  for(const d of [-1,1]){
    a.box(wood,x+2.86*d,2.62,front,.23,5.25,.25);
    for(const y of [1.55,3.96]){
      const dx=x+d*1.74,xx=x+s*3;
      for(const [size,c,off] of [[1.28,wood,.1],[1.09,0xffce72,.145],[.98,0x273946,.155]]){
        a.box(c,dx,y,front+off,size,size*1.16,.12);
        a.box(c,xx+s*off,y,z+d*1.85,.12,size*1.16,size);
      }
      a.box(wood,xx+s*.244,y,z+d*1.85,.08,1.3,.08);
      a.box(wood,dx,y,front+.24,.08,1.23,.06);
      a.box(wood,dx,y,front+.24,1.11,.08,.06);
      a.box(wood,dx,y-.72,front+.24,1.43,.13,.28);
    }
    a.box(wood,x+d*2.7,1.34,front+1,.14,2.68,.14);
    a.box(wood,x+s*4.03,1.29,z+d*2.9,.14,2.58,.14);
  }
  for(const [w,h,c,off] of [[1.45,2.48,wood,.15],[1.24,2.31,dark,.24],[1.13,1.19,0xbf763f,.31]]){
    a.box(c,x,1.21,front+off,w,h,.13);a.box(c,x+s*(2.94+off),1.21,z,.13,h,w);
  }
  a.box(wood,x,1.24,front+.4,.05,1.18,.045);
  for(let j=-6;j<=6;j++){
    const c=j%2?0xfbd18a:paint;
    a.box(c,x+j*.48,2.76,front+.62,.48,.12,1.48,.24);
    a.box(c,x+s*3.55,2.76,z+j*.48,1.48,.12,.48,0,0,-s*.24);
  }
  a.box(wood,x,5.65,front,5.79,1.32,.26);
  a.box(wood,x,6.34,front,6,.18,.44);
  sign(scene,label,x,5.67,front+.16,5.52,1.08);
  a.box(wood,x+s*3.66,4.78,z+1.35,1.68,.112,.09);
  a.box(wood,x+s*3.94,4.09,z+1.35,1.22,1.18,.13);
  a.cyl(0xefaa48,x+s*3.94,4.1,z+1.45,.48,.48,.07,12,Math.PI/2);
  for(let k=0;k<5;k++){
    const t=k*1.257;
    a.box(wood,x+s*3.94+.165*Math.sin(t),4.1+.165*Math.cos(t),z+1.51,.19,.38,.05,0,0,-t);
  }
}
function cactus(a,x,z,h){
  const c=pick([0x3a9263,0x469e62,0x378366]);
  a.cyl(c,x,h*.5,z,.19,.24,h,8);a.rock(c,x,h,z,.206,.21,.206);
  for(const s of [-1,1]){
    const y=h*(.42+s*.12);
    a.box(c,x+s*.31,y,z,.66,.25,.25);
    a.cyl(c,x+s*.62,y+.34,z,.136,.146,.86,8);
    a.rock(c,x+s*.62,y+.74,z,.136,.17,.136);
  }
  a.rock(0xf7524a,x+.04,h+.185,z,.11,.1,.11);
}
function arch(a,scene,z,label){
  for(const s of [-1,1]){
    mesa(a,10.6*s,z-1,6,range(6,9));
    a.box(wood,s*2.83,2.82,z,.58,5.74,.72);
    a.box(wood,s*2.22,3.9,z,.27,2.21,.32,0,0,-s*.76);
    for(const y of [.44,3,5])a.box(metal,s*2.83,y,z,.66,.26,.78);
    for(let j=0;j<7;j++)a.box(pick(timber),s*4.42,.25+j*.53,z,3.03,.5,.33);
  }
  a.box(wood,0,5,z,7.34,.68,.85);
  a.box(dark,0,5.22,z+.42,5.31,1.45,.13);
  sign(scene,label,0,5.22,z+.5,5.2,1.35);
  const gate=new Art();
  for(let i=-6;i<=6;i++)gate.box(pick(timber),i*.389,2.38,0,.373,4.69,.2);
  for(const y of [.51,4.07])gate.box(dark,0,y,.11,5.12,.24,.21);
  for(const s of [-1,1])gate.box(wood,s*1.24,2.3,.13,.26,4.4,.16,0,0,-s*.56);
  gate.cyl(metal,0,2.26,.28,.61,.61,.12,8,Math.PI/2);
  gate.box(0xe77035,0,2.26,.354,.6,.6,.08,0,0,.785);
  const obj=gate.mesh(scene);obj.position.z=z;obj.castShadow=false;
  return obj;
}
function windmill(a,scene,x,z){
  for(const s of [-1,1]){
    a.box(wood,x+s*.9,5,z,.26,10.4,.26,0,0,s*.158);
    a.box(wood,x,3.4,z,.15,7,.18,0,0,s*.34);
  }
  for(let i=1;i<5;i++)a.box(wood,x,2*i,z,3.8-i*.66,.23,.19);
  const b=new Art();
  for(let i=0;i<12;i++){
    const t=i*Math.PI/6;
    b.box(metal,Math.sin(t)*1.24,Math.cos(t)*1.24,0,.09,2.47,.09,0,0,-t);
    b.box(i%3?0xd6d4bc:0xc04a32,Math.sin(t)*2.18,Math.cos(t)*2.18,.08,.61,1.32,.09,0,.34,-t);
  }
  b.cyl(wood,0,0,.29,.32,.32,.44,10,Math.PI/2);
  const wheel=b.mesh(scene);wheel.position.set(x,10,z+.51);wheel.castShadow=false;
  return wheel;
}
export function buildWorld(scene){
  scene.background=new T.Color(0xffebbd);
  scene.fog=new T.FogExp2(0xffc09b,.0128);
  const sky=new T.Mesh(new T.SphereGeometry(170,32,18),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 dir;void main(){
    vec3 d=normalize(dir);float sun=max(dot(d,normalize(vec3(-.6,.49,-1.))),0.);
    vec3 c=mix(vec3(.98,.91,.71),vec3(.03,.46,.87),smoothstep(-.06,.52,d.y));
    c+=vec3(1.,.73,.34)*(.45*pow(sun,16.)+.6*pow(sun,110.)+1.8*pow(sun,1400.));
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    }`
  }));
  sky.renderOrder=10;
  scene.add(sky);
  const sun=new T.DirectionalLight(0xffe0ac,2.35);
  sun.position.set(-26,39,-4);
  sun.target.position.set(0,0,-26);
  sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-44,right:44,bottom:-51,top:51,near:.5,far:120});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.036;sun.shadow.bias=-.00035;
  scene.add(sun,sun.target,new T.HemisphereLight(0xfff5ec,0xbac4ed,1.62));
  const a=new Art();
  for(let j=0;j<62;j++){
    const t=j*2.4;
    mesa(a,Math.sin(t)*62,Math.cos(t)*72-27,range(5,15),range(13,38));
  }
  for(let j=0;j<25;j++){
    const x=range(-75,75),z=pick([-88,42]),y=range(24,52);
    for(let i=0;i<4;i++)a.rock(0xfffaf1,x+i*4,y+range(0,2),z,range(4,8),range(1,3),4,i);
  }
  for(const s of [-1,1]){
    for(let j=0;j<12;j++)mesa(a,s*range(24,30),20-j*8,range(4,8),range(6,22));
    for(const z of [-14,-42,-72])mesa(a,s*9,z-5,3.7,range(15,21));
  }
  const back=a.mesh(scene);back.castShadow=back.receiveShadow=false;back.renderOrder=5;
  back.material.side=T.FrontSide;
  const gates=[arch(a,scene,-15,'RED ROCK'),arch(a,scene,-43,'COPPER MINE')];
  const wheels=[windmill(a,scene,5.1,-9),windmill(a,scene,-9,-55)];
  a.box(0xe9a865,0,-.29,2,35,.57,36);
  a.box(0xcf7e4e,0,-.31,-57,35,.6,30);
  a.box(0x3c90a2,0,-11,-29,120,.2,110);
  a.box(wood,0,-.54,-29,9,1,28);
  for(let j=0;j<69;j++)a.box(pick(timber),0,-.033,-15-j*.413,8.84,.113,.394);
  for(let j=0;j<56;j++)a.box(wood,0,.025,-15-j*.97,3,.045,.31);
  for(const s of [-1,1]){
    a.box(metal,s*1.16,.056,-42,.13,.088,54);
    for(const y of [.43,1.08])a.box(wood,s*4.42,y,-29,.28,.23,28);
    for(let j=0;j<10;j++){
      const z=-15.7-j*2.98;
      a.box(wood,s*4.42,-.44,z,.37,3.7,.37);a.box(metal,s*4.42,1.38,z,.41,.19,.41);
    }
    for(const [z,L,x] of [[2,35,15],[-58,30,14]]){
      a.box(rocks[0],s*x,1,z,1,2.6,L);
      for(let j=0;j<L;j+=2)a.rock(pick(rocks),s*(x+1),2,z-L/2+j,1.4,range(1,3),1.8,j);
    }
    for(let j=0;j<5;j++){
      const z=13-j*6.4,x=s*5.35;
      a.box(wood,x,3.38,z,.21,6.78,.21);
      a.box(wood,x,6.32,z,1.56,.16,.18);
      for(const dx of [-.61,.61]){
        a.cyl(0x72949a,x+dx,6.5,z,.123,.12,.28,6);
        if(j<4)for(const k of [-1,1])a.box(dark,x+dx,6.36,z-3.2+k*1.6,.033,.03,3.25,-k*.16);
      }
    }
    for(const z of [-6,-29,-59]){
      const x=s*(z===-6?13:z===-29?15:10);
      for(const dx of [-1,1]){
        a.box(wood,x+dx*1.4,3.3,z,.25,6.6,.32);
        a.box(wood,x,3.5,z,.2,6.6,.25,0,0,dx*.46);
      }
      a.cyl(wood,x,6.34,z,2.31,2.31,.4,12);
      a.cyl(0xa75d36,x,8,z,1.93,1.93,3.26,14);
      for(let i=0;i<4;i++)a.cyl(metal,x,6.75+i*.85,z,1.98,1.98,.13,14);
      a.cyl(0x3c7d7c,x,10.25,z,.14,2.28,1.4,14);
    }
  }
  a.box(rocks[1],0,2,20,35,4,1);
  for(let j=-3;j<=3;j++)mesa(a,j*5,-77,5,range(9,16));
  a.box(0x271e29,0,3,-71.92,7,6,.2);
  a.box(wood,0,6,-71.75,9,1,1);
  for(const s of [-1,1]){
    a.box(wood,s*3.5,3,-71.75,.8,6,1);
    for(let i=0;i<4;i++)a.cyl(metal,s*(5+i*1.55),4,-70,.52,.52,8+i*1.88,9);
    for(let i=0;i<5;i++)a.box(0xc0572f,0,1+i,-71.48,6,.12,.18);
  }
  sign(scene,'NO. 07',0,6,-71.18,3.9,1);
  const ground=a.mesh(scene);ground.castShadow=false;ground.material.side=T.FrontSide;
  for(let j=0;j<1800;j++){
    const z=range(-71,19),x=range(-14,14);
    if(z< -14&&z> -44)continue;
    const c=z< -44?pick([0xbb6641,0xe78d55]):pick([0xd89051,0xf6be77,0xce8245]);
    a.box(c,x,.003,z,range(.08,.65),.01,range(.07,.32),0,range(-.3,.3));
    if(Math.abs(x)<3||j%3)continue;
    if(j%2)a.rock(pick(rocks),x,.028,z,.24,.17,.21,j);
    else for(let k=-2;k<=2;k++)a.tri(0xb58136,[x,0,z],[x+.1,0,z+.03],[x+k*.14,range(.14,.49),z-.06]);
  }
  for(const [x,z] of cacti)cactus(a,x,z,range(1.8,3.38));
  houseSites.forEach(([x,z],i)=>store(a,scene,x,z,['SALOON','BANK','HOTEL','DEPOT'][i],i));
  // Bunting over the street, low at the center and tied off to both poles.
  for(const z of [6.6,-6.2]){
    for(let j=-10;j<=10;j++){
      const x=j*.51,y=5.18+x*x*.038;
      a.box(wood,x,y,z,.57,.032,.028,0,0,x*.075);
      a.tri([0xc52f26,0xffd074,0x107679][(j+12)%3],[x-.21,y-x*.016,z],[x+.21,y+x*.016,z],[x+.08,y-.52,z+.08]);
    }
  }
  for(const [x,z,w] of fences){
    for(let i=0;i<3;i++)a.box(wood,x+(i-1)*w*.5,.61,z,.23,1.24,.26);
    for(const y of [.4,.94])a.box(0x96603e,x,y,z,w,.21,.13);
  }
  for(const [x,z] of crates){
    a.box(0xa56638,x,.55,z,1.09,1.1,1.09);
    for(const i of [-1,1]){
      a.box(wood,x,.56+i*.47,z,1.15,.15,1.15);
      a.box(wood,x+i*.48,.54,z,.15,1.06,1.16);
      a.box(0x724226,x,.54,z+i*.566,.12,1.1,.08,0,0,.76);
    }
  }
  a.mesh(scene);
  return (game,cam,dt)=>{
    sky.position.copy(cam.position);
    gates.forEach((g,i)=>g.position.y=game.gates[i]?0:Math.min(5,g.position.y+dt*4.8));
    for(const wheel of wheels)wheel.rotation.z=game.clock*.58;
  };
}
