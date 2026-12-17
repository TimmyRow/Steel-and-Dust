import * as T from 'three';
import {Art,rng,group} from './art.js';
import {houseSites,trees,crates,fences} from './kingdom-layout.js';

const rand=rng(42),pick=a=>a[Math.floor(rand()*a.length)],range=(a,b)=>a+rand()*(b-a);
const stone=[0x999599,0xa39d99,0xb1aba1,0x999397,0x898998],wood=0x5f3730,dark=0x352b38;
const red=0xb72434, gold=0xffc656;
function banner(a,x,y,z,h,w){
  const b=y-h;
  a.box(wood,x,y,z,w+.34,.095,.1);
  a.box(red,x,y-h*.45,z,w,h*.90,.048);
  a.tri(red,[x-w/2,b+.1*h,z],[x,b-.13*h,z],[x+w/2,b+.1*h,z]);
  for(const s of [-1,1])a.box(gold,x+s*w*.43,y-h*.46,z+.034,.032,h*.87,.022);
  const mid=y-h*.43;
  a.box(gold,x,mid,z+.053,w*.36,w*.36,.034,0,0,.785);
  a.box(red,x,mid,z+.082,w*.17,w*.17,.022,0,0,.785);
  a.box(gold,x,mid-w*.36,z+.055,w*.052,w*.4,.02);
  a.box(gold,x,mid+w*.34,z+.055,w*.062,w*.24,.02);
}
function battlements(a,x,y,z,w){
  a.box(0x787688,x,y-.35,z,w,.38,1.75);
  a.box(0xb3acaa,x,y-.08,z,w,.18,1.9);
  for(let i=-w/2+.53;i<w/2;i+=1.55)a.box(pick(stone),x+i,y+.47,z,.9,1,1.32);
}
function tower(a,x,z,r,h,spire=false){
  const n=12;
  a.cyl(0x898899,x,h/2,z,r,r,h,n);
  for(let j=0;j<h/.65-2;j++){
    const angle=range(0,Math.PI*2),k=Math.round(angle*n/6.283)*6.283/n+Math.PI/n;
    a.box(pick(stone),x+Math.sin(k)*r*.97,.35+j*.65,z+Math.cos(k)*r*.97,r*.43,.58,.09,0,k);
  }
  for(const y of [1,h*.59,h-.85,h-.37])a.cyl(y===1?0x777684:0xb9b4aa,x,y,z,r*1.055,r*1.055,.22,n);
  a.cyl(0x797583,x,h-.35,z,r*1.15,r,.7,n);
  for(let i=0;i<n;i++){
    const k=(i+.5)*Math.PI*2/n;
    if(!spire)a.box(pick(stone),x+Math.sin(k)*r,h+.41,z+Math.cos(k)*r,.30*r,.92,.59,0,k);
    if(i%2===0)a.box(0x302c40,x+Math.sin(k)*r*.98,h-2.3,z+Math.cos(k)*r*.98,.21,1,.07,0,k);
  }
  if(spire){
    a.cyl(0x384066,x,h+r*1.22,z,.09,r*1.36,r*2.6,n);
    a.cyl(0x4a527c,x,h+.24,z,r*1.19,r*1.48,.65,n);
    const y=h+r*2.53;
    a.cyl(wood,x,y+.85,z,.055,.06,2.1);
    a.rock(gold,x,y+2,z,.15,.19,.15);
    a.tri(red,[x,y+1.8,z],[x,y+.62,z],[x+2.65,y+1.27,z+.3]);
  }
}
function gate(a,z){
  a.box(0x898493,0,5.62,z,8,3,1.6);
  a.box(0x716b78,0,4.22,z,5.9,.3,1.95);
  for(const s of [-1,1]){
    a.box(0x979096,s*10,2.6,z,15,5.2,1.5);
    battlements(a,s*10,5.2,z,14);
    for(let j=0;j<7;j++)a.box(pick(stone),s*2.74,.31+j*.61,z+.84,.53,.57,.42);
    tower(a,s*5.4,z,2.38,8.6);
    banner(a,s*5.4,7.35,z+2.45,3.7,1.6);
    for(let j=0;j<16;j++)a.box(pick(stone),s*range(8,14),range(.6,4.4),z+.76,1.28,.55,.12);
  }
  battlements(a,0,7,z,7);
  for(let i=0;i<11;i++){
    const t=Math.PI*i/10;
    a.box(pick(stone),2.64*Math.cos(t),3.03+2.09*Math.sin(t),z+1,.73,.81,.48,0,0,t);
  }
  a.box(gold,0,5.28,z+1.26,.62,.62,.18,0,0,.785);
}
function house(a,x,z){
  const side=-Math.sign(x);
  a.box(0xe6c492,x,2.18,z,5.8,4.35,6.2);
  a.box(0x817877,x,.3,z,6,.6,6.4);
  for(const y of [.65,2.45,4.21]){
    a.box(wood,x,y,z,6,.21,6.36);
  }
  for(const end of [-1,1]){
    const zz=z+3.1*end;
    a.tri(0xdfb989,[x-2.9,4.3,zz],[x+2.9,4.3,zz],[x,7.28,zz]);
    for(const dx of [-2.85,-1.44,0,1.44,2.85]){
      const h=7.16-Math.abs(dx);a.box(wood,x+dx,h*.5,zz,.17,h,.23);
    }
    for(const dx of [-2.14,2.14]){
      a.box(wood,x+dx,1.53,zz,.16,2.18,.24,0,0,-Math.sign(dx)*.59);
      a.box(dark,x+dx,3.3,zz,.93,1.17,.26);
      a.box(0xf3ae54,x+dx,3.3,zz,.77,.97,.27);
      a.box(wood,x+dx,3.3,zz,.07,1,.31);
      a.box(wood,x+dx,3.3,zz,.8,.07,.31);
    }
    a.box(wood,x+1.62*end,5.65,z,.3,4.95,7.1,0,0,.79*end);
    for(let j=0;j<9;j++)for(let k=0;k<9;k++){
      a.box(pick([0xa6422e,0xad4a32,0x913832,0xb95134]),x+end*(j*.37+.17),7.39-j*.37,z+(k-4)*.78,.64,.14,.775,0,0,-end*.785);
    }
  }
  const xx=x+side*2.96;
  for(let i=-3;i<=3;i++)a.box(wood,xx,2.4,z+i,.14,3.9,.12);
  a.box(dark,xx,1.23,z,.2,2.4,1.4);
  for(let i=-2;i<=2;i++)a.box(0x895137,xx+side*.105,1.12,z+i*.235,.12,2.22,.218);
  for(const dz of [-2,2]){
    for(const y of [1.46,3.32]){
      a.box(dark,xx,y,z+dz,.24,1.14,.87);
      a.box(0xf6ba5d,xx,y,z+dz,.25,.91,.68);
      a.box(wood,xx,y,z+dz,.27,1,.08);
      a.box(wood,xx,y,z+dz,.29,.08,.74);
      a.box(wood,xx,y-.56,z+dz,.46,.14,1.2);
    }
  }
  a.box(wood,xx+side*.4,2.52,z,1.4,.14,2.22,0,.0,-side*.21);
  a.box(0x80777a,x+1,6.48,z-1.6,.9,3,.87);a.box(0x5b5160,x+1,8,z-1.6,1.05,.24,1.02);
}
function tree(a,x,z,h,fall){
  a.cyl(wood,x,h*.3,z,.16,.4,h*.6,7);
  if(fall){
    const palette=rand()<.5?[0xe87916,0xf29b14,0xffb71f,0xffcf3b]:[0xba3920,0xe55719,0xeb721b,0xfb9726];
    for(let j=0;j<8;j++){
      const b=j*2.4,r=range(1,2.3),dx=Math.sin(b),dz=Math.cos(b);
      a.cyl(wood,x+dx*r*.43,h*.49,z+dz*r*.43,.07,.2,3.2,6,.68,b);
      a.rock(palette[j%4],x+dx*r,h*.66+j*.16,z+dz*r,range(1.25,2.1),range(1,1.6),range(1.3,2),b);
    }
    a.rock(palette[3],x,h*.91,z,2,1.45,2.1);
  }else{
    for(let j=0;j<4;j++)a.cyl([0x204849,0x245c51,0x34755c,0x498768][j],x,h*(.41+j*.14),z,.04,h*(.25-.034*j),h*.42,8,0,j);
  }
}

export function buildWorld(scene){
  scene.background=new T.Color(0xffebbd);
  scene.fog=new T.FogExp2(0xb4d5e0,.0148);
  const sky=new T.Mesh(new T.SphereGeometry(170,32,18),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 dir;void main(){
    vec3 d=normalize(dir);float sun=max(dot(d,normalize(vec3(-.6,.49,-1.))),0.);
    vec3 c=mix(vec3(.98,.91,.71),vec3(.11,.52,.94),smoothstep(-.06,.52,d.y));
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
  for(let j=0;j<44;j++){
    const t=j*2.4;
    a.cyl(pick([0x6679a5,0x7f8eb0,0x6485a0]),Math.sin(t)*63,1,Math.cos(t)*76-27,.3,range(9,23),range(27,68),6,0,t);
  }
  for(let j=0;j<28;j++){
    const x=range(-75,75),z=pick([-88,42]),y=range(16,41);
    for(let i=0;i<4;i++)a.rock(0xfffaf1,x+i*4,y+range(0,2),z,range(4,8),range(1,3),4,i);
  }
  for(let i=0;i<125;i++){
    const z=range(-83,34),side=pick([-1,1]);
    tree(a,side*range(16,38),z,range(5,18),i%7===0);
  }
  // Draw the distant treeline behind opaque buildings without sampling shadows.
  const backdrop=a.mesh(scene);
  backdrop.castShadow=backdrop.receiveShadow=false;
  backdrop.material.side=T.FrontSide;
  backdrop.renderOrder=5;
  for(const s of [-1,1]){
    tower(a,s*10,-69,4,18,true);tower(a,s*4,-73,3,23,true);
    tower(a,s*15,-43,3,13,true);tower(a,s*14,-16,2.8,10,true);
    a.box(0x8e8e9e,s*14,3,-58,1,6,30);
    a.box(0x8a8585,s*15,1.7,2,1,3.4,35);
  }
  tower(a,0,-80,5,28,true);
  a.box(0x87848c,0,7,-73,28,14,2);battlements(a,0,14,-72,28);
  a.box(0x333044,0,4,-71.85,5,8,.4);
  banner(a,0,12,-71.5,7,3.6);
  a.box(0x557c55,0,-.28,2,36,.54,36);
  a.box(0x827f7f,0,-.32,-57,36,.62,30);
  a.box(0x827579,0,-.64,-29,9,1.25,30);
  a.box(0x3096a7,0,-4,-29,90,.2,100);
  a.box(0x808090,0,2,20,34,4,1);
  for(const s of [-1,1]){
    a.box(0x736c75,s*4.51,.35,-29,.76,.86,28);
    for(let j=0;j<19;j++){
      a.box(pick(stone),s*4.51,.87,-16-j*1.45,.88,.24,1.42);
      if(j%3===1)a.box(pick(stone),s*4.51,1,-16-j*1.45,1,.88,1);
    }
  }
  a.mesh(scene).castShadow=false;
  for(let row=0;row<119;row++){
    const z=19.7-row*.77,n=z>-14?3:z>-44?5:15;
    for(let i=-n;i<=n;i++){
      const x=(i+row%2*.5)*.92+Math.sin(z*.55)*.19;
      if(z>-14&&Math.abs(x)>2.48&&rand()<.65)continue;
      a.box(pick([0xbca993,0xc6ad90,0xa99f96,0xb9a494,0xb7a28c]),x,.003,z,.88,.06,.735,0,range(-.04,.04));
    }
  }
  const paving=a.mesh(scene);
  paving.material.side=T.FrontSide;paving.castShadow=false;
  for(let j=0;j<2100;j++){
    const x=range(-14,14),z=range(-14,18);
    if(Math.abs(x)<2.9){
      if(rand()<.53)a.box(pick([0xba631e,0xf4b231,0xc17132]),x,.044,z,.08,.009,.15,0,j);
      continue;
    }
    const c=pick([0x96aa47,0xb1c455,0x708f37,0x90a542]);
    const h=range(.1,.36);
    for(let i=-1;i<=1;i++)a.tri(c,[x+i*.07,0,z],[x+i*.07+.087,0,z+.03],[x+i*.18,h,z-.07]);
    if(j%10===0)a.rock(pick([0xffcf36,0xfaf0d4,0xe76638]),x,h,z,.09,.085,.09);
  }
  for(const [x,z] of trees)tree(a,x,z,range(6.4,9),true);
  for(const [x,z] of houseSites)house(a,x,z);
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
  const gates=[];
  for(const z of [-15,-43]){
    gate(a,z);
    const g=new Art();
    for(let j=-4;j<=4;j++){
      g.box(dark,j*.55,2.4,0,.13,4.6,.15);
      g.cyl(dark,j*.55,.21,0,.15,.01,.4,5);
    }
    for(let j=0;j<4;j++)g.box(0x514350,0,j*1.1+.51,0,5.05,.21,.23);
    const obj=g.mesh(scene);obj.position.z=z;obj.castShadow=false;gates.push(obj);
  }
  for(const side of [-1,1]){
    banner(a,side*4.15,4.45,1,2.26,1.12);
    a.box(wood,side*4.76,2.32,1,.14,4.72,.14);
    a.rock(gold,side*4.76,4.8,1,.13,.26,.13);
  }
  const fires=[];
  for(const z of [10,-12,-22,-36,-41,-54,-66]){
    for(const side of [-1,1]){
      const x=side*(z===10?3.85:z< -45?7:3.65);
      a.cyl(wood,x,.74,z,.11,.16,1.48,7);
      a.cyl(0x392e38,x,1.54,z,.29,.16,.45,8);
      a.cyl(0xb28042,x,1.73,z,.31,.31,.08,8);
      const flame=new Art();
      flame.rock(0xff651a,0,.16,0,.23,.45,.23).rock(0xffec76,.06,.07,.075,.164,.34,.164);
      flame.cyl(0xffab17,-.04,.54,0,.005,.15,.56,5,0,0,-.2);
      const f=flame.mesh(scene,true);f.position.set(x,1.79,z);fires.push(f);
    }
  }
  a.mesh(scene);
  const dust=new Float32Array(480*3);
  for(let i=0;i<dust.length;i+=3){dust[i]=range(-13,13);dust[i+1]=rand()*10;dust[i+2]=range(-70,18);}
  const points=new T.Points(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(dust,3)),new T.PointsMaterial({color:0xffec93,size:.055}));
  scene.add(points);
  return (game,cam,dt)=>{
    sky.position.copy(cam.position);
    gates.forEach((g,i)=>g.position.y=game.gates[i]?0:Math.min(5,g.position.y+dt*4.8));
    fires.forEach((f,i)=>{f.scale.y=1+.18*Math.sin(game.clock*13+i);f.rotation.y=game.clock*3+i;});
    points.position.x=Math.sin(game.clock*.6)*1.5;points.position.y=Math.sin(game.clock*.43);
  };
}
