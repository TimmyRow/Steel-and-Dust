import * as T from 'three';
import {Art,group,shadow} from './art.js';
import {guns} from './game.js';

const steel=0x91a7bf,blue=0x42516c,ink=0x212239,black=0x101325,brass=0xd5862d,gold=0xffce68,teal=0x1cb6ae,wood=0x803e28;
const tube=(a,c,x,y,z,r,h,n=12)=>a.cyl(c,x,y,z,r,r,h,n,Math.PI/2);
function firearm(i){
  const a=new Art(),color=[brass,0x963239,0x1b928a][i],len=[.54,.68,.85][i];
  const barrel=i===1?[-.053,.053]:[0];
  for(const x of barrel){
    tube(a,blue,x,.053,-len*.5-.08,.052,len-.1,8);
    for(const z of [-len,-len+.046,-.28])tube(a,gold,x,.053,z,.057,.024,8);
  }
  a.box(ink,0,.112,-len+.026,.024,.058,.044);
  a.box(0xffc444,0,.127,-len+.05,.013,.025,.006);
  a.box(blue,0,.105,-len*.48,.038,.023,len*.86);
  tube(a,ink,0,-.026,-.314,.033,.32);
  a.box(color,0,0,-.075,.167,.167,.318);
  a.box(ink,0,.094,-.077,.164,.038,.334);
  a.box(gold,0,.114,-.077,.106,.015,.31);
  a.box(steel,0,.123,-.077,.026,.009,.29);
  if(i===0){
    tube(a,ink,0,0,-.055,.123,.211,12);
    for(let j=0;j<6;j++){
      const t=j*Math.PI/3,x=.085*Math.sin(t),y=.085*Math.cos(t);
      tube(a,blue,x,y,-.055,.042,.187,8);
      tube(a,brass,x,y,.045,.035,.022,10);
      tube(a,gold,x,y,.06,.018,.009,8);
    }
    for(const z of [-.154,.026])tube(a,gold,0,0,z,.125,.015,12);
    tube(a,brass,0,0,.061,.089,.082);
    tube(a,ink,0,0,.103,.064,.01);
    a.box(gold,0,0,.112,.063,.063,.016,0,0,.785);
    a.box(teal,0,0,.123,.039,.039,.012,0,0,.785);
  }else{
    a.box(wood,0,-.026,-.377,.183,.128,.28);
    for(let k=0;k<6;k++)a.box(brass,0,-.039,-.27-k*.043,.194,.123,.014);
    a.box(blue,0,-.053,.179,.145,.18,.29);
    for(const z of [.107,.235])a.box(color,0,-.052,z,.154,.19,.04);
    a.box(wood,0,-.118,.33,.133,.15,.26,.39);
    if(i===2){
      tube(a,ink,0,.174,-.08,.062,.295);
      for(const z of [-.209,.069])tube(a,gold,0,.174,z,.071,.035);
      tube(a,teal,0,.174,.091,.057,.01);
    }
  }
  for(const s of [-1,1]){
    a.box(ink,s*.053,.136,.065,.052,.045,.069);
    a.box(teal,s*.053,.137,.101,.022,.02,.006);
    a.box(gold,s*.087,.027,-.196,.012,.09,.043);
  }
  a.box(blue,0,.101,.094,.041,.098,.052,.32);
  a.box(steel,0,.144,.116,.053,.024,.05);
  a.box(wood,0,-.168,.077,.124,.277,.151,-.32);
  // Leather grip, brass cuff and sleeve.
  a.box(0x542e2a,.028,-.19,.119,.189,.178,.155,-.23);
  for(let j=0;j<4;j++)a.box(0x924737,-.059,-.123-j*.047,.023,.094,.042,.135,0,0,-.08);
  a.box(0xab5933,-.053,-.099,.129,.083,.078,.186,-.29);
  a.box(ink,.092,-.297,.217,.225,.21,.3,.5,-.36);
  a.box(teal,.061,-.251,.171,.232,.222,.109,.5,-.36);
  a.box(gold,.075,-.27,.205,.238,.228,.036,.5,-.36);
  a.box(0x275570,.166,-.389,.358,.238,.23,.31,.5,-.46);
  if(i){
    a.box(0x633629,-.048,-.134,-.387,.242,.136,.229);
    a.box(0x255573,-.26,-.272,-.257,.46,.167,.184,.12,.54,.52);
    for(let j=0;j<4;j++)a.box(0x965032,.074,-.081,-.46+j*.052,.083,.124,.048);
  }
  return a;
}
export function hands(){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(56,1,.03,8);
  scene.add(new T.HemisphereLight(0xfff7ef,0xc1ceef,2.05));
  const light=new T.DirectionalLight(0xffe5c3,2.18);
  light.position.set(-3,4,2);scene.add(light);
  const tools=guns.map((_,i)=>{
    const root=group(scene);
    firearm(i).mesh(root);
    const fire=new Art();
    fire.rock(0xff7613,0,.06,-.15,.124,.122,.22);
    fire.rock(0xfffb99,0,.068,-.11,.09,.1,.167);
    for(let j=0;j<7;j++)fire.box(0xffdb61,Math.sin(j*6.28/7)*.109,.06+Math.cos(j*6.28/7)*.109,-.142,.024,.31,.022,0,0,-j*6.28/7);
    const flash=fire.mesh(root,true);
    flash.position.z=-[.54,.68,.85][i];
    return {root,flash};
  });
  return {scene,camera,draw(game,ratio){
    camera.aspect=ratio;camera.updateProjectionMatrix();
    const p=game.p,t=game.clock,bob=.009*Math.sin(p.step)*p.speed*.2+Math.sin(t*1.9)*.004;
    tools.forEach(({root},i)=>root.visible=p.slot===i);
    const {root,flash}=tools[p.slot],kick=p.swing**2*[1,1.56,.54][p.slot];
    const r=Math.sin(Math.PI*p.reload/guns[p.slot].reload);
    const z=p.zoom,small=Math.min(1,ratio/1.14),size=.62+small*.38;
    const x=Math.min(.34,ratio*.223)*(1-z);
    const y=-.234+bob-(p.slot===2?.104:.024)*z-.09*r;
    root.scale.setScalar(size);
    root.position.set(x,y,-.79+kick*.06+z*.056);
    root.rotation.set(.076+kick*.215+.29*r,.48*x+.29*r,-.08*(1-z)+.87*r,'YXZ');
    flash.visible=p.swing>.65;
    flash.rotation.z=t*28;
  }};
}
export function robot(parent,e){
  const root=group(parent),g=group(root);
  const big=e.type==='overlord',elite=big||e.type==='marshal',drone=e.type==='drone';
  const panel=big?0x67233f:drone?0xdf7830:0xb93228;
  const trim=elite?brass:steel;
  g.scale.setScalar(big?1.83:elite?1.29:1);
  const a=new Art();
  a.cyl(ink,0,1.12,0,.447,.29,.73,8);
  a.cyl(panel,0,1.242,0,.453,.35,.457,8);
  a.cyl(trim,0,1.434,0,.454,.451,.092,8);
  tube(a,ink,0,1.235,.384,.222,.126);
  tube(a,gold,0,1.235,.46,.164,.029);
  tube(a,black,0,1.235,.485,.114,.034);
  a.cyl(ink,0,1.744,0,.331,.34,.443,9);
  a.cyl(trim,0,1.58,0,.362,.275,.14,9);
  a.box(black,0,1.778,.309,.557,.172,.11);
  if(!drone){
    a.cyl(0x362336,0,1.984,0,.59,.59,.095,12);
    a.cyl(0x432738,0,2.116,0,.288,.396,.303,9);
    a.cyl(panel,0,2.056,0,.38,.398,.09,9);
    a.box(gold,0,2.079,.395,.14,.14,.061,0,0,.785);
    a.cyl(wood,0,.863,0,.36,.34,.157,10);
    a.box(brass,0,.865,.361,.182,.133,.032);
  }
  for(const s of [-1,1]){
    a.box(blue,s*.49,1.223,0,.234,.438,.242);
    a.rock(panel,s*.508,1.41,0,.284,.23,.311);
    if(drone){
      a.cyl(blue,s*.608,1.06,0,.218,.15,.382,8);
      a.cyl(gold,s*.608,.858,0,.144,.052,.211,8);
    }else{
      a.cyl(trim,s*.514,1.384,0,.237,.267,.086,8);
      tube(a,ink,s*.515,1.14,.46,.14,.72,8);
      tube(a,trim,s*.515,1.14,.722,.175,.139,8);
      tube(a,black,s*.515,1.14,.814,.104,.072,8);
    }
    if(elite){
      a.cyl(ink,s*.504,1.64,-.213,.101,.136,1,8);
      a.cyl(brass,s*.504,2.111,-.213,.141,.143,.123,8);
    }
  }
  const body=a.mesh(g);
  tube(a,0xff6422,0,1.235,.51,.092,.032);
  for(const s of [-1,1])a.box(0xff4322,.121*s,1.78,.377,.193,.066,.023,0,0,s*.18);
  const glow=a.mesh(g,true);
  const legs=[];
  if(!drone)for(const s of [-1,1]){
    a.box(black,0,-.268,0,.222,.56,.245);
    a.box(blue,0,-.467,0,.249,.308,.274);
    a.box(trim,0,-.344,.05,.244,.061,.265);
    a.box(ink,0,-.65,.055,.257,.2,.363);
    const leg=a.mesh(g);leg.position.set(s*.187,.75,.04*s);legs.push(leg);
  }
  const blob=shadow(root,0,0,.75,.53,.29);
  const ring=new T.Mesh(new T.RingGeometry(.89,1,40),new T.MeshBasicMaterial({color:0xff6127,side:T.DoubleSide}));
  ring.rotation.x=-Math.PI/2;ring.position.y=.08;root.add(ring);
  return (time)=>{
    root.position.set(e.x,0,e.z);root.rotation.y=Math.PI-e.yaw;
    g.position.y=.025*Math.sin(time*4)+Math.abs(Math.sin(time*7))*(e.walk?.085:0);
    g.rotation.z=e.flash?-.11:0;
    if(drone)g.position.y+=.22+.14*Math.sin(time*4);
    for(const [i,leg] of legs.entries())leg.rotation.x=e.walk?Math.sin(time*8+i*Math.PI)*.56:0;
    body.material.emissive.setHex(e.flash?0xff5421:e.wind?0x802206:0);
    glow.material.color.setHex(e.wind?0xffe549:0xffffff);
    ring.visible=!!e.wind;
    ring.scale.setScalar((big?1.9:1)*(.75+.51*e.wind));
    if(!e.hp){g.rotation.x=-Math.min(1.54,e.dead*6);g.position.y=.33-e.dead*.49;blob.visible=false;root.visible=e.dead<1.1;}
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
    a.box(0xe62e39,0,0,0,.49,.39,.2);
    a.box(0xffffff,0,0,.11,.074,.262,.028);
    a.box(0xffffff,0,0,.11,.262,.074,.028);
  }else if(item.type==='power'){
    for(let j=-1;j<=1;j++){
      a.cyl(brass,j*.174,0,0,.071,.071,.31,8);
      a.cyl(gold,j*.174,.21,0,.018,.072,.13,8);
    }
  }else{
    a.cyl(steel,0,0,0,.27,.145,.416,7);
    a.box(gold,0,0,.23,.092,.27,.052);
  }
  const icon=a.mesh(root);
  return time=>{root.visible=!item.taken;icon.position.y=1.1+.116*Math.sin(time*2.6);icon.rotation.y=.67*Math.sin(time*1.84);};
}
