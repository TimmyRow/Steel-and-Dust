import * as T from 'three';
import {Art,group,shadow} from './art.js';

const steel=0xaac2dc,shade=0x596885,white=0xeffaff,ink=0x22213a,black=0x121627,brass=0xc88735,gold=0xffcf56,blue=0x164799,gem=0x35deff;
function diamond(a,x,y,z,r,c){
  a.box(c,x,y,z,r,r,.02,0,0,Math.PI/4);
}
function blade(a,size,enemy=false){
  const u=size,tip=u*1.22,w=u*.098;
  const l=[-w,0,0],r=[w,0,0],m=[0,0,w*.5],lt=[-w*.65,u,0],rt=[w*.65,u,0],mt=[0,u,w*.38],p=[0,tip,0];
  const c=enemy?0x797b9d:steel;
  a.tri(c,l,m,lt).tri(c,lt,m,mt).tri(white,m,r,mt).tri(white,r,rt,mt).tri(white,mt,rt,p).tri(c,lt,mt,p);
  a.tri(shade,l,lt,[-w*.82,0,w*.105]).tri(white,[w*.85,0,w*.11],r,rt);
  a.tri(ink,[-w*.17,0,w*.54],[w*.17,0,w*.54],[0,u*.93,w*.46]);
  const trim=enemy?shade:brass;
  a.cyl(0x462837,0,-.24*u,0,.052*u,.05*u,u*.49,9);
  for(let j=1;j<7;j++)a.cyl(ink,0,-u*(.052*j+.055),0,.055*u,.055*u,.013*u,8);
  a.rock(trim,0,-.5*u,0,.085*u,.1*u,.085*u);
  for(const side of [-1,1]){
    a.box(trim,side*.15*u,0,0,.32*u,.082*u,.13*u,0,0,side*.21);
    a.box(enemy?steel:gold,side*.15*u,.03*u,.01*u,.32*u,.029*u,.142*u,0,0,side*.21);
    a.rock(trim,side*.309*u,.047*u,0,.048*u,.069*u,.069*u);
  }
  a.box(trim,0,.055*u,0,.175*u,.175*u,.17*u,0,0,.785);
  if(!enemy){
    diamond(a,0,.058*u,.089*u,.142*u,gold);
    diamond(a,0,.058*u,.105*u,.099*u,ink);
    diamond(a,0,.058*u,.122*u,.072*u,gem);
    for(let j=0;j<3;j++)diamond(a,0,u*(.24+j*.105),u*.055,.028*u,0x4edffa);
  }
}
function disc(a,c,r,z,h=.04){a.cyl(c,0,0,z,r,r,h,32,Math.PI/2)}
function shieldArt(){
  const a=new Art();
  disc(a,ink,.57,0,.15);disc(a,shade,.562,.085);
  disc(a,steel,.55,.118);disc(a,ink,.492,.147);
  disc(a,gold,.475,.158);disc(a,blue,.45,.177);
  for(let i=0;i<18;i++){
    const x=Math.cos(i*.349),y=Math.sin(i*.349);
    a.rock(brass,x*.524,y*.524,.151,.018,.018,.018);
    a.box(0x235bad,x*.309,y*.309,.199,.23,.007,.009,0,0,i*.349);
  }
  diamond(a,0,0,.2,.358,gold);diamond(a,0,0,.215,.283,ink);
  diamond(a,0,0,.232,.195,brass);
  for(let i=0;i<4;i++){
    const x=Math.cos(i*Math.PI/2),y=Math.sin(i*Math.PI/2);
    a.tri(gold,[x*.41,y*.41,.235],[x*.18-y*.068,y*.18+x*.068,.235],[x*.18+y*.068,y*.18-x*.068,.235]);
  }
  a.rock(gem,0,0,.26,.094,.094,.075);
  return a;
}
function bowArt(){
  const a=new Art();
  a.cyl(0x532e21,0,0,0,.042,.042,.45);
  for(const side of [-1,1]){
    a.box(0x9b5024,-.08,side*.43,0,.07,.58,.077,0,0,side*.3);
    a.box(brass,-.246,side*.78,0,.052,.28,.06,0,0,side*.79);
    a.box(0xf9dfa3,-.32,side*.432,0,.007,.86,.007);
    a.cyl(gold,0,.2*side,0,.056,.056,.06);
  }
  a.box(woodColor,-.07,.02,.04,.92,.022,.022);
  a.cyl(steel,-.58,.02,.04,.001,.061,.2,5,0,0,Math.PI/2);
  return a;
}
const woodColor=0x7a4727;
export function hands(){
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,10);
  camera.position.z=4;
  scene.add(new T.HemisphereLight(0xfff8ef,0xb6cdfa,2.12));
  const light=new T.DirectionalLight(0xffe3ac,1.85);
  light.position.set(-3,4,2);scene.add(light);
  const shield=shieldArt().mesh(scene);
  const sword=new Art();blade(sword,1);
  for(let j=0;j<4;j++)sword.box(j===0?steel:shade,.015,-.15-j*.065,.059,.184,.059,.13,0,0,.045);
  sword.box(ink,.067,-.419,0,.22,.27,.23,0,0,.25);
  sword.box(brass,.068,-.37,0,.23,.042,.25,0,0,.25);
  const staff=new Art();
  staff.cyl(woodColor,0,0,0,.052,.07,1.58);
  for(let i=0;i<3;i++)staff.cyl(gold,0,.51+i*.065,0,.08,.08,.034);
  for(const side of [-1,1])staff.box(brass,.113*side,.78,0,.063,.32,.065,0,0,-side*.54);
  staff.rock(0x4ae4ff,0,.92,0,.125,.247,.12);
  const tools=[sword.mesh(scene),bowArt().mesh(scene),staff.mesh(scene)];
  let raised=0;
  return {scene,camera,draw(game,ratio,dt){
    camera.left=-ratio;camera.right=ratio;camera.updateProjectionMatrix();
    const p=game.p,t=game.clock,bob=.017*Math.sin(p.step)*p.speed*.24+Math.sin(t*1.9)*.009;
    const small=ratio<1.1,scale=Math.min(1,ratio*.95);
    const hand=(small?.81:.70)*ratio;
    raised+=(Number(p.blocking)-raised)*(1-Math.exp(-dt*18));
    shield.visible=p.slot===0||raised>.03;
    shield.scale.setScalar(scale*1.17);
    shield.position.set(-hand*1.15+raised*hand*.83,-.85+bob+raised*.63,.6);
    shield.rotation.set(-.22,.46-.3*raised,-.13);
    tools.forEach((o,i)=>o.visible=p.slot===i);
    const o=tools[p.slot],slash=Math.sin(p.swing*Math.PI);
    o.scale.setScalar(scale);
    if(p.slot===1){
      o.position.set(.53*ratio,-.45+bob-slash*.18,0);o.rotation.set(.3,-.14,-.23);
    }else{
      const cut=p.slot===0?slash:slash*.24;
      o.position.set(hand-cut*ratio*.52+raised*.14-(small&&p.slot===2?.16:0),-.62-bob+cut*.22-raised*.26,0);
      o.rotation.set(-.09,.13,(p.slot===2?-.18:.265)+cut*1.19+.015*Math.sin(t));
    }
  }};
}
export function soldier(parent,e){
  const root=group(parent);
  const big=e.type==='king',elite=big||e.type==='warden',archer=e.type==='archer';
  const armor=big?0x302642:0x3a405a,edge=elite?brass:0x8089a4,cloth=big?0x651865:0x9f192c;
  const a=new Art();
  const g=group(root);g.scale.setScalar(big?1.68:elite?1.24:1);
  a.box(ink,0,.96,0,.54,.68,.38);
  a.cyl(armor,0,1.16,0,.418,.29,.62,8);
  a.cyl(edge,0,1.375,0,.36,.4,.08,8);
  a.box(cloth,0,.91,.349,.286,.78,.056);
  a.box(gold,0,1.216,.386,.061,.28,.022);
  a.box(gold,0,1.26,.386,.181,.06,.023);
  a.cyl(black,0,.891,0,.355,.341,.098,9);
  a.box(edge,0,.897,.403,.125,.116,.05);
  a.box(cloth,0,1.38,0,.86,.12,.61);
  a.box(cloth,0,.9,-.31,.78,1.16,.12,.19);
  for(const i of [-1,1]){
    a.rock(armor,i*.42,1.315,0,.268,.214,.31);
    a.cyl(edge,i*.444,1.32,0,.231,.26,.057,8);
    a.box(black,i*.46,1.126,0,.21,.294,.245);
    if(elite)a.cyl(edge,i*.49,1.57,0,.01,.104,.39,6,0,0,-i*.34);
  }
  a.cyl(black,0,1.689,0,.304,.30,.47,10);
  a.rock(armor,0,1.848,0,.369,.258,.35);
  a.cyl(edge,0,1.829,0,.346,.349,.071,10);
  a.cyl(armor,0,1.562,0,.321,.224,.229,10);
  a.box(edge,0,1.725,.314,.051,.318,.053);
  if(big){
    a.cyl(gold,0,1.98,0,.34,.315,.143);
    for(let j=0;j<8;j++)a.cyl(brass,Math.sin(j*.785)*.29,2.14,Math.cos(j*.785)*.29,.012,.103,.32,5);
  }else{
    a.rock(cloth,0,2.12,-.063,.112,.23,.276);
    a.rock(cloth,0,2.078,-.368,.097,.117,.303);
  }
  const body=a.mesh(g);body.castShadow=false;
  for(const i of [-1,1])a.box(0xff481a,i*.129,1.75,.296,.151,.044,.048,0,0,i*.18);
  a.mesh(g,true);
  const legs=[];
  for(const s of [-1,1]){
    a.box(black,0,-.268,0,.218,.56,.245);
    a.box(armor,0,-.467,0,.249,.308,.274);
    a.box(edge,0,-.344,.05,.244,.061,.265);
    a.box(ink,0,-.65,.055,.257,.2,.363);
    const leg=a.mesh(g);leg.position.set(s*.175,.75,.04*s);legs.push(leg);
  }
  const arm=group(g,-.49,1.24,.1);
  a.box(armor,0,-.219,.136,.215,.371,.282);
  a.box(black,0,-.313,.312,.206,.183,.239);a.mesh(arm);
  if(!archer){
    blade(a,elite?1.27:.93,true);const sw=a.mesh(arm);sw.position.set(-.07,-.081,.34);sw.rotation.z=.4;
  }else{
    const bow=bowArt().mesh(arm);bow.position.set(.12,-.21,.36);
  }
  a.box(ink,.46,.998,.153,.216,.316,.283);
  if(!archer){
    a.cyl(edge,.45,1,.398,.345,.345,.143,10,Math.PI/2);
    a.cyl(cloth,.45,1,.48,.292,.292,.046,10,Math.PI/2);
    diamond(a,.45,1,.515,.212,edge);
  }
  a.mesh(g);
  const blob=shadow(root,0,0,.75,.53,.29);
  const ring=new T.Mesh(new T.RingGeometry(.89,1,40),new T.MeshBasicMaterial({color:0xff6127,side:T.DoubleSide}));
  ring.rotation.x=-Math.PI/2;ring.position.y=.08;root.add(ring);
  return (time)=>{
    root.position.set(e.x,0,e.z);root.rotation.y=Math.PI-e.yaw;
    g.position.y=.025*Math.sin(time*4)+Math.abs(Math.sin(time*7))*(e.walk?.085:0);
    g.rotation.z=e.stun?.29:e.flash?-.11:0;
    arm.rotation.x=e.wind?-1.5:e.slash?.4:-.02;
    arm.rotation.z=e.wind?.74:e.slash?-1.4:.07;
    for(let i=0;i<2;i++)legs[i].rotation.x=e.walk?Math.sin(time*8+i*Math.PI)*.56:0;
    body.material.emissive.setHex(e.flash?0xff5421:e.wind?0x692407:0);
    ring.visible=!!(e.wind||e.stun);ring.material.color.setHex(e.stun?0x48ecff:0xff5724);
    ring.scale.setScalar(e.mode==='slam'&&e.wind?5.1:big?1.65:1);
    if(e.dead||e.hp<=0){g.rotation.x=-Math.min(1.54,e.dead*6);g.position.y=.33-e.dead*.42;blob.visible=false;root.visible=e.dead<1.1;}
  };
}
export function pickup(parent,item){
  const root=group(parent,item.x,0,item.z);
  shadow(root,0,0,.45,.32);
  const a=new Art();
  a.box(0x6a3821,0,.26,0,.9,.52,.6);
  a.box(0x99532c,0,.55,0,.91,.14,.63);
  for(const x of [-.32,.32])a.box(brass,x,.32,0,.104,.62,.638);
  a.box(gold,0,.42,.35,.13,.178,.05);
  a.mesh(root);
  if(item.type==='kit'){
    a.rock(0xef1641,0,0,0,.205,.24,.21);a.cyl(gold,0,.2,0,.079,.083,.116);
    a.box(white,0,0,.207,.05,.192,.025);a.box(white,0,0,.207,.156,.05,.025);
  }else if(item.type==='sword')blade(a,.42);
  else{a.cyl(steel,0,0,0,.27,.145,.416,7);a.box(gold,0,0,.23,.092,.27,.052);}
  const icon=a.mesh(root);
  return time=>{root.visible=!item.taken;icon.position.y=1.1+.116*Math.sin(time*2.6);icon.rotation.y=.67*Math.sin(time*1.84);icon.rotation.z=item.type==='sword'?-.59:0;};
}
