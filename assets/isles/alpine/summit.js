import {T,group,mesh,v,seed,Kit,arch,spire,column} from '../craft.js';
import {fittings} from '../sakura/bathing.js';
import {mist} from '../sakura/onsen.js';
import {spur,world,local,peak as H,top,cabin,transferHeight,hanger,snowLine,base,TAU} from './plan.js';
import {carriage} from './rides.js';
import {soil} from '../land.js';
import {gold,ivory,navy,wood,snow,brass,trim,cord,fir,table,chair,basin8,sign} from './build.js';
const {sin,cos,PI,hypot,abs,min,max}=Math;
// The car and the cutout share the same center. Leave both doorways and the vertical shaft open.
function floorWithLift(k,color,y,z,width,thickness,depth,mat='solid'){
 const near=-94.7,far=-98.2;
 for(let s of [-1,1])k.box(color,s*(width/4+.91),y,z,width/2-1.82,thickness,depth,mat);
 for(let [a,b] of [[z-depth/2,far],[near,z+depth/2]])if(b>a)k.box(color,0,y,(a+b)/2,3.64,thickness,b-a,mat)
}
function suiteLift(ctx,k){
 const car=group(ctx.parent),q=new Kit(car,ctx.m),doors=[];
 car.name='Summit hotel elevator';
 q.box(0xd7b99b,0,-.074,0,3.46,.14,3.32,'stone');
 q.box(0xf3daa4,0,2.93,0,3.46,.094,3.32,'warm');
 q.box(0x90b6c9,0,1.45,-1.635,3.44,2.92,.055,'glass');
 k.box(0x54443e,0,H+11.55,-98.25,3.6,23.05,.1,'wood');
 for(let s of [-1,1]){
  k.box(wood,s*1.83,H+11.54,-96.45,.09,23.04,3.53,'wood');
  q.box(0xaadbf1,s*1.699,1.454,0,.036,2.91,3.28,'glass');
  for(let j of [-1,1])q.rod(gold,s*1.634,1.451,1.54*j,.049,2.91,'metal');
  q.box(gold,s*1.629,.95,0,.05,.054,3.16,'metal');
  for(let h of [H,top]){
   k.rod(gold,s*1.759,h+1.495,-94.66,.054,3,'metal');
   const door=group(ctx.parent),d=new Kit(door,ctx.m);
   d.box(0x94bdcb,0,1.43,0,1.756,2.86,.047,'glass');
   d.box(gold,-s*.855,1.43,0,.035,2.86,.054,'metal');d.finish(false);doors.push([door,h,s])
  }
 }
 for(let h of [H,top]){
  sign(k.parent,'ELEVATOR',0,h+3.37,-94.51,3,.572);
  k.box(wood,0,h+3.008,-94.677,3.69,.298,.136,'wood')
 }
 q.finish();ctx.ticks.push(w=>{
  const t=w.ride==='elevator'?(w.penthouse?w.rideTime:10-w.rideTime):(w.penthouse?0:10);
  const ease=x=>{x=min(1,max(x,0));return x*x*(3-2*x)};
  car.position.set(0,top-20*ease((t-2.6)/4.2),-96.45);
  for(let [o,h,s] of doors){
   let open=h===top?1-ease((t-2.08)/.51):ease((t-6.8)/.54);
   o.position.set(s*(.88+.788*open),h,-94.68)
  }
 })
}
function lodge(ctx){
 const k=ctx.zone(0,-87,Infinity),detail=ctx.zone(0,-87,97);
 for(let s of [-1,1]){
  k.box(wood,23*s,H+9.9,-92,.66,20,18,'wood');
  k.box(wood,13*s,H+2.38,-83,20,4.68,.37,'wood');
  k.box(wood,s*16.2,H+22.87,-92,14.33,5.95,17.9,'wood');
  for(let j=0;j<4;j++){
   let y=H+4.97+j*3.76;
   if(s===1)floorWithLift(k,j%2?0x854b2e:0x543224,y+1.83,-92,46,3.73,17.2,'wood');
   for(let a=-10;a<=10;a++){
    k.box(0xffcf86,a*2.1,y+1.95,-92+8.66*s,1.55,2.42,.15,'warm');
    k.box(wood,a*2.1,y+1.95,-92+8.81*s,.116,2.59,.118);
    k.box(wood,a*2.1,y+2.37,-92+8.81*s,1.64,.1,.118)
   }
   k.box(wood,0,y,-92+s*9,47,.31,2.84,'wood');
   k.box(snow,0,y+.169,-92+s*10.32,47,.128,.34);
   for(let h of [.45,.91])k.box(0x773b26,0,y+h,-92+s*10.29,47,.078,.105);
   for(let j=-31;j<=31;j++)detail.rod(brass,j*.731,y+.512,-92+s*10.29,.046,.986);
   if(s>0)for(let j=-3;j<3;j++)cord(detail,[j*7.5,y+.91,-81.61],[(j+1)*7.5,y+.91,-81.61],11,.451)
  }
  for(let i of [-1,1]){
   let x=s*(i===1?16.5:4.65);
   k.box(snow,x,top+7.29,-92,13.64,.446,20.91,'solid',0,0,x>0?-.47:.47);
   k.box(wood,x,top+6.99,-92,13.64,.35,20.85,'wood',0,0,x>0?-.47:.47)
  }
  for(let i=-1;i<=1;i++){
   let x=s*(14.9+4.53*i);
   k.box(0xffc584,x,top+2.02,-82.911,3.25,3.65,.167,'warm');
   k.add('gable','wood',wood,x,top+4.04,-83.21,5,2,3.31);
   for(let f of [-1,1])k.box(snow,x+f*1.29,top+5.12,-83.21,3.52,.29,3.53,'solid',0,0,-f*.674)
  }
  k.box(0x614233,s*19.72,H+29.54,-93,1.62,6,1.71,'stone');k.box(snow,s*19.72,H+32.6,-93,2.03,.32,2);
  for(let a of [4.69,9.34,14.08,18.82]){
   column(k,s*a,H,-81.9,.312,4.77,ivory);
   arch(k,s*(a+2.33),H+2.37,-81.9,2.31,.247,gold,'metal');
   k.box(0xffd692,s*(a+2.3),H+2.21,-82.76,3.77,3.06,.104,'warm')
  }
 }
 k.box(wood,0,H+2.5,-101,46,5.09,.5,'wood');k.box(0xe8d4b9,0,H-.119,-92,46,.25,18,'stone');
 floorWithLift(k,0xffe2ba,H+4.9,-92,46,.29,18);suiteLift(ctx,k);
 for(let i of [-17,-10,10,17]){
  table(detail,i,H+.063,-91.29,.855);chair(detail,i,H,-90);
  for(let s of [-1,1])chair(detail,i+s*1.24,H,-91.13);
  detail.rod(gold,i,H+4.03,-91,.025,1.9,'metal');detail.hoop(gold,i,H+3.26,-91,.849);
  for(let j=0;j<9;j++)detail.ball(0xffd47c,i+.84*cos(j*TAU/9),H+3.31,-91+.84*sin(j*TAU/9),.112,'warm')
 }
 for(let j=-3;j<=3;j++)detail.box(gold,j*.93,H+.022,-91,.024,.018,17,'metal');
 detail.box(0x7f2739,0,H+.034,-92,3.71,.02,17,'solid');
 sign(detail.parent,'SUMMIT  HOTEL',0,H+4.14,-81.41,6,1.22);
 
 
 // Two pools built into the cliff terrace, under snow-covered porches.
 for(let [x,hot]of [[12,true],[-14,false]]){
  basin8(ctx,k,x,-75,7,5,H,hot);if(hot)fittings(k,x,H,-70,0);if(hot)mist(ctx,k.parent,x,H+.14,-75,14,10,72,.73);
  for(let s of [-1,1])for(let j=0;j<4;j++)detail.box(wood,x+s*6.62,H+.22,-79.5+j*.51,.52,.199,.41,'wood');
  for(let j=-3;j<=3;j++){if(!j)continue;detail.rod(gold,x+j*2.33,H+.62,-67.86,.032,1.22);detail.box(0xb6e7ff,x+j*2.33,H+.686,-67.86,2.3,1.107,.025,'glass')}
  for(let s of [-1,1])k.box(brass,x+s*4.33,H+1.24,-67.86,6.32,.073,.069,'metal')
 }
 // Return of the stepped lodge below the viewing deck, beyond the pistes.
 for(let i=0;i<5;i++){
  let x=111+i*5,b=-47+13*i,y=soil(...world(x,b-spur));
  k.box(wood,x,y+4,b,20,14,11,'wood');k.box(snow,x,y+11.3,b,21,.46,12);
  for(let u=-4;u<=4;u++){
   const xx=x+2.23*u,foot=min(...[b,b+3,b+6,b+7.5].map(z=>soil(...world(xx,z-spur))))-4;
   k.box(0x706257,xx,(y+foot)/2,b+1.35,2.25,y-foot,11.3,'stone');
   k.rod(0xb4a99a,xx,(y+foot)/2,b+6.92,.37,y-foot+.3,'stone')
  }
  for(let h of [0,3.31,6.62,10.05]){
   k.box(wood,x,y+h,b+5.99,21,.246,2.56,'wood');
   k.box(snow,x,y+h+.174,b+7.17,21,.162,.377);
   k.box(wood,x,y+h+1.07,b+7.1,21,.099,.098,'wood');
   for(let j=-10;j<=10;j++)detail.rod(brass,x+j,y+h+.54,b+7.09,.047,1.03)
  }
  for(let s of [-1,1])k.box(snow,x+s*5.22,y+13.64,b,11.83,.483,13.8,'solid',0,0,-s*.434);
  k.add('gable','wood',wood,x,y+11.51,b,11.1,4.73,20.64,PI/2)
  for(let h=0;h<3;h++)for(let j=-4;j<=4;j++)k.box(0xffc683,x+2*j,y+2+h*3.25,b+5.55,1.32,1.77,.13,'warm')
 }
 k.finish();detail.finish()
}
function suite(ctx){
 const k=ctx.zone(0,-91,72),y=top;
 floorWithLift(k,0xe9dfda,y-.138,-92,18.19,.31,17.93,'stone');
 k.box(0xe2d6d2,0,y+3.53,-100.29,18,7,.41);
 k.box(0xc1e5fb,0,y+3.06,-83.26,18,6.2,.072,'glass');
 for(let i=-5;i<=5;i++){
  let x=i*1.764;k.box(ivory,x,y+3.26,-83.356,.099,6.51,.178);
  for(let h of [1.56,3.33,5.08,6.28])k.box(ivory,x,y+h,-83.37,1.8,.103,.196)
 }
 for(let s of [-1,1]){
  k.box(0xf2e9e2,s*9.05,y+3,-92,.23,6.3,17.8);
  for(let j=0;j<6;j++)k.rod(j%2?0xa5b4c7:0xd6dce6,s*(7.27+j*.242),y+3.2,-83.72,.242,6.4);
  for(let j=0;j<4;j++)k.box(ivory,s*4.5,y+6.88,-84-j*4.3,10.32,.262,.235,'solid',0,0,-s*.457)
 }
 k.box(ivory,0,y+6.07,-92,17.93,.27,17.94);
 for(let j=-24;j<=24;j++)if(abs(4.45+j*.349)>1.78)k.box(0xccb69f,0,y+.021,-92+j*.349,17.81,.004,.009);
 for(let s of [-1,1]){
  for(let i=0;i<9;i++)k.box(ivory,8.87*s,y+3.06,-83.66-i*1.96,.139,6.1,.145);
  k.rod(gold,s*7.86,y+1.97,-83.78,.875,.151,'metal');
  k.box(0x84603e,s*8.63,y+2.59,-85.32,.294,1.51,.39,'metal');
  k.rod(0xffdaa3,s*8.43,y+2.59,-85.32,.18,1.36,'warm');
  for(let t of [1.9,3.27])k.rod(gold,s*8.43,y+t,-85.32,.211,.066,'metal')
 }
 for(let i=-1;i<=1;i++){
  let z=-91+i*2.84;
  k.box(0xd4c9b8,7.78,y+.274,z,1.78,.511,2.83);
  k.box(gold,7.78,y+.531,z,1.78,.058,2.83,'metal');
  k.box(0xffead6,7.78,y+4.41,z,1.76,.19,2.83);
  k.box(0xffe6a7,7.24,y+4.29,z,.078,.055,2.76,'warm');
  for(let j of [-1,1]){
   k.box(ivory,7.78,y+2.46,z+j*1.398,1.72,3.96,.117);
   k.rod(gold,6.95,y+2.322,z+j*1.345,.042,4.49,'metal');
   k.rod(gold,6.85,y+.29,z+j*.38,.041,.097,'metal')
  }
 }
 for(let i of [-1,1])for(let j of [-1,1])k.rod(gold,-8.29+i*.36,y+.464,-86.4+j*1.53,.045,.929,'metal');
 k.box(0xa9c6d4,-8.858,y+2,-86.4,.083,2.75,1.461,'glass');
 k.rod(0x658996,-8.16,y+1.224,-86.14,.189,.422,'glass');
 for(let j=0;j<12;j++){
  let a=TAU*j/12,b=-86.14+.37*sin(a),h=y+1.82+.2*cos(a*3);
  k.span(0x3c6a35,[-8.16,y+1.27,-86.14],[-8.16+.18*cos(a),h,b],.019);
  k.ball(j%3?0xb91724:0xe5382c,-8.16+.18*cos(a),h,b,.123,'solid',.114,.141)
 }
 for(let i of [-1,1])for(let j of [-1,1]){
  let z=-91+1.7*i+.325*j;
  if(j===1)k.rod(gold,-7.7,y+.62,z,.139,1.24,'metal');
  else k.rod(0xffaa2e,-7.74,y+.44,z,.147,.88,'warm')
 }
 k.rod(gold,0,y+5.36,-90,.045,1.38,'metal');
 for(let j=1;j<=3;j++){
  k.hoop(gold,0,y+3.71+j*.41,-90,j*.45);
  for(let i=0;i<12*j;i++){let a=i*TAU/(12*j);k.add('taper','warm',0xffeacc,j*.45*cos(a),y+3.57+j*.41,-90+j*.45*sin(a),.064,.39,.064)}
 }
 for(let j=-1;j<=1;j++){
  let z=-91+j*2.84;k.box(0xf7ede2,8.39,y+2.21,z,.63,4.43,2.64);trim(k,8.39,y+4.31,z,1,2.68);
  k.span(gold,[7.99,y+3.12,z-1.31],[7.99,y+3.12,z+1.31],.047,'metal');
  for(let i=-1;i<=1;i++){
   let b=z+i*.774;k.add('taper','solid',0xaac3da,7.93,y+1.74,b,.36,2.47,.322);
   k.box(ivory,7.72,y+1.88,b,.37,.093,.72);
   for(let f of [-1,1])k.box(0xcddfea,7.89,y+2.356,b+f*.246,.432,.995,.292,'solid',0,0,.11*f)
  }
 }
 k.box(0xf5e7d9,-8.55,y+2.24,-91,.89,4.53,3.45,'stone');
 k.box(navy,-8,y+.94,-91,.25,1.83,2.59);k.box(ivory,-7.92,y+2.12,-91,.46,.23,3.83,'stone');
 for(let i=-4;i<=4;i++)k.cone(i%2?0xffbb28:0xff7810,-7.78,y+.563+.14*cos(i),-91+.22*i,.264,.973+.29*sin(i),'warm');
 k.box(0xf4e8dd,-8.32,y+.942,-86.4,1,.174,3.52);
 k.rod(ivory,-7.26,y+.32,-86.4,.49,.64);k.hoop(gold,-8.75,y+2,-86.4,.901,'metal',0,PI/2);
 const flames=[];
 for(let i=-4;i<=4;i++){
  let fire=mesh(k.parent,ctx.m.geo.cone,new T.MeshBasicMaterial({color:i%2?0xffce51:0xffa12a,transparent:true,blending:T.AdditiveBlending,opacity:.63,depthWrite:false}),-7.63,y+.44,-91.03+i*.222);
  flames.push(fire)
 }
 ctx.ticks.push(w=>{for(let [i,fire] of flames.entries()){
  let h=.65+.28*sin(7.2*w.time+i)+.14*sin(18*w.time+4*i);
  fire.position.y=y+.17+h*.5;fire.rotation.z=.154*cos(i+w.time*5);fire.scale.set(.17,h,.149)
 }});
 k.finish()
}
function cabins(ctx){
 const K=ctx.zone(63,-21,Infinity),cars=[];
 // The platform ends behind each vehicle. No fixed slab extends into the inclined line.
 for(let u of [0,1]){
  let [x,y,z]=cabin(u),d=u?1:-1;
  if(u){
   K.box(0xdfe7ea,x+2.5,y-.19,z+2.91,11,.354,2.98,'stone');
   for(let [dx,width]of [[-2.4,1.2],[4.9,6.2]])K.box(0xdfe7ea,x+dx,y-.19,z+5.34,width,.354,1.88,'stone')
  }else K.box(0xdfe7ea,x+2.5,y-.19,z-3.85,11,.354,4.86,'stone');
  for(let s of [-1,1]){
   K.rod(navy,x+2.5+s*5.2,y+2.23,z+d*5.7,.116,4.51);
   K.box(aquaGlass,x+2.5+s*5.35,y+.623,z+d*3.89,.043,1.26,4.72,'glass');
   K.box(gold,x+2.5+s*5.35,y+1.25,z+d*3.89,.044,.044,4.72,'metal')
  }
  K.box(navy,x+2.5,y+4.44,z+d*(u?4.15:5.72),11.44,.214,.71,'metal');
  sign(K.parent,u?'COAST':'SUMMIT',x+2.5,y+3.83,z+d*(u?4.34:5.91),4,.86,u?0:PI)
 }
 // Glass express lift. Gates face the promenade below and the gondola above.
 const lift=group(ctx.parent),L=new Kit(lift,ctx.m),gates=[];
 lift.name='Glass express lift';
 L.box(0xbddde3,0,-.055,0,3.4,.11,3.2,'glass');L.box(navy,0,2.72,0,3.48,.105,3.2,'metal');
 for(let s of [-1,1]){
  L.box(aquaGlass,1.64*s,1.34,0,.042,2.66,3.14,'glass');
  for(let j of [-1,1]){
   const x=90+s*1.82,z=34+j*1.73,mid=(base+transferHeight)/2;
   K.rod(navy,x,mid+2,z,.092,transferHeight-base+4.08,'metal');
   K.rod(gold,x+s*.12,mid+2,z,.027,transferHeight-base+4.08,'fest');
   L.rod(brass,1.64*s,1.33,1.54*j,.04,2.66,'metal');
   const gate=group(lift),d=new Kit(gate,ctx.m);d.box(aquaGlass,0,1.316,0,1.642,2.641,.03,'glass');
   d.rod(gold,-j*.808,1.32,0,.022,2.65,'metal');d.finish(false);gates.push([gate,j,s])
  }
  K.box(0xc3e6f6,90+s*1.837,(base+transferHeight)/2+1.9,34,.053,transferHeight-base+3.7,3.51,'glass');
  for(let h=base+4;h<transferHeight;h+=7.2)K.box(navy,90+s*1.84,h,34,.108,.126,3.59,'metal');
  for(let h of [.067,2.609])L.box(gold,0,h,1.56*s,3.35,.054,.077,'metal')
 }
 L.box(0xffeeaf,0,2.64,0,2.3,.051,.741,'warm');
 L.finish();sign(K.parent,'SKY  LIFT',90,base+3.75,35.81,3.52,.71);
 K.box(navy,90,transferHeight+3.9,34,4,.18,3.96,'metal');
 for(let j of [0,5]){
  let prev;
  for(let i=0;i<=96;i++){
   let [x,y,z]=cabin(i/96),p=[x+j,y+hanger,z];if(prev)K.span(navy,prev,p,.044,'metal');prev=p;
   if(!j&&i%24===0){
    const h=soil(...world(x+2.5,z));K.rod(navy,x+2.5,(h+y+hanger+.31)/2,z,.162,y+hanger+.31-h,'metal');
    K.box(navy,x+2.5,y+hanger+.38,z,6.25,.21,.32);
    for(let u of [0,5])K.ball(brass,x+u,y+hanger+.159,z,.151,'metal')
   }
  }
  let car=group(ctx.parent),k=new Kit(car,ctx.m);let doors=[];
  car.name='Skyline gondola '+j;
  k.box(navy,0,-.058,0,3.22,.116,2.83,'metal');k.box(navy,0,2.56,0,3.22,.16,2.91,'metal');
  for(let side of [-1,1]){
   k.box(aquaGlass,side*1.56,1.27,0,.034,2.48,2.78,'glass');k.box(0x1c4e5f,side*1.25,.429,0,.524,.223,1.85);
   for(let p of [-1,1]){
    k.rod(brass,p*1.538,1.27,side*1.38,.039,2.52,'metal');
    const panel=group(car),d=new Kit(panel,ctx.m);
    d.box(aquaGlass,0,1.252,0,1.528,2.451,.033,'glass');
    d.box(brass,-p*.755,1.25,0,.027,2.45,.042,'metal');d.finish(false);doors.push([panel,p,side])
   }
   for(let h of [.074,2.412]){
    k.box(j?navy:0xffcb31,0,h,1.402*side,3.22,.14,.12);k.box(j?navy:0xffcb31,1.56*side,h,0,.106,.14,2.71)
   }
   k.span(navy,[side*1.37,2.63,0],[0,3.43,0],.07,'metal')
  }
  k.span(navy,[0,3.35,0],[0,hanger,0],.085,'metal');k.ball(gold,0,hanger,0,.151,'metal');
  k.box(0xffdc96,0,2.431,0,1.81,.065,.536,'warm');k.finish();
  cars.push([car,doors,j])
 }
 K.finish();
 ctx.ticks.push(w=>{
  let moving=['up','down'].includes(w.ride),r=moving?carriage(w):null,u=r?r.u:w.ride==='ski'?Math.min(1,w.rideTime/80):w.y>100?0:1;
  lift.position.set(90,r?r.lift:base,34);
  for(let [gate,p,s] of gates){
   let open=r?s>0?r.front:r.back:s>0?1:0;
   gate.position.set((.82+.72*open)*p,0,1.57*s)
  }
  for(let [car,doors,j]of cars){
   let route=j?1-u:u,[x,y,z]=cabin(route);car.position.set(x+j,y,z);
   let open=moving?r.door:(u>0&&u<1?0:1);
   for(let [o,p,s]of doors)o.position.set(p*(.761+(s===(route>.5?1:-1)?.68*open:0)),0,1.414*s)
  }
 })
}

const aquaGlass=0x89d8ff;
export function mountain(ctx){
 const ridge=group(ctx.parent,0,0,-spur);
 const high={...ctx,parent:ridge,zone:(a,b,d,root=ridge)=>ctx.zone(a,b-spur,d,root)};
 lodge(high);suite(high);cabins(ctx);
 const k=high.zone(0,-73,Infinity),rnd=seed(318),line=Array.from({length:401},(_,i)=>snowLine(i/400));
 k.box(ivory,-70,H+7.75,-87,30,15.66,19,'stone');
 for(let s of [-1,1])for(let j of [-1,1])spire(k,-70+s*14,H,-87+j*9.1,3.84,33+5*j,0x36527a);
 for(let j=-1;j<=1;j++)spire(k,-70+6*j,H+9,-88,5.6,33-abs(j)*8,0x304a71);
 k.box(snow,-70,H+15.74,-87,33,.55,19);
 for(let j=-6;j<=6;j++)for(let i=1;i<=3;i++)k.box(0xffca83,-70+j*1.94,H+i*4,-77.42,.814,1.91,.132,'warm');
 for(let j=0;j<11;j++){
  let x=-31+j*.341;k.box(j%2?0x2582a1:0xda4641,x,H+1.02,-70,.132,2.12,.082,'metal',0,.121);
  k.span(gold,[x+.159,H,-70],[x+.159,H+1.48,-69.77],.021)
 }
 sign(k.parent,'SKI RENTAL',-29,H+2.69,-70,4.55,.88);
 k.finish();
 const pisteKit=ctx.zone(0,-570,Infinity);
 // Lay the piste strip directly on the survey. The groomed surface follows every switchback.
 const piste=new T.BufferGeometry(),pv=[],pu=[],pi=[];
 for(let i=0;i<=1190;i++){
  let t=i/1190,[a,,b]=snowLine(t),[xa,,xb]=snowLine(max(0,t-.0012)),[ya,,yb]=snowLine(min(1,t+.0012));
  let dx=ya-xa,dz=yb-xb,l=hypot(dx,dz);
  for(let n=-5;n<=5;n++){
   let d=n*1.69,x=a+dz*d/l,z=b-dx*d/l,y=soil(...world(x,z));
   pv.push(x,y+.051,z);pu.push((n+5)/10,t);
   let j=i*11+n+5;
   if(i&&n> -5)pi.push(j-12,j-11,j,j-12,j,j-1)
  }
 }
 piste.setAttribute('position',new T.Float32BufferAttribute(pv,3));piste.setAttribute('uv',new T.Float32BufferAttribute(pu,2));piste.setIndex(pi);
 const mat=new T.ShaderMaterial({uniforms:ctx.U,transparent:true,depthWrite:false,side:T.DoubleSide,
 vertexShader:`varying vec2 Q;void main(){Q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 Q;uniform float day;
 void main(){float e=abs(Q.x-.5),stripe=smoothstep(.09,.91,cos(Q.x*180.));
 vec3 c=mix(vec3(.436,.709,.882),vec3(.894,.946,.998),smoothstep(.005,.032,abs(e-.326)));
 c*=.933+.064*stripe;
 gl_FragColor=vec4(c*mix(vec3(.108,.219,.409),vec3(1.),day),.844*(1.-smoothstep(.334,.5,e)));
 #include <colorspace_fragment>
 }`});
 mesh(pisteKit.parent,piste,mat).renderOrder=2;
 // Cliffs and summer rock along both shoulders.
 for(let s of [-1,1])for(let i=0;i<295;i++){
  let x=s*(162+rnd()*97),b=-1240+rnd()*1232,y=soil(...world(x,b));
  if(y<4)continue;
  const h=6+rnd()*31,w=6+.44*h;
  pisteKit.add('rock','stone',0x697d95,x,y-6,b,w,h,w*.937,rnd()*PI);
  pisteKit.add('rock','solid',0xdceefb,x,y+h*.23-3,b-.621,w*.93,h*.813,w*.97,0)
 }
 for(let i=2;i<398;i+=5){
  let [x,y,b]=line[i],[l,,d]=line[i+1],len=hypot(l-x,d-b),s=i%2===0?1:-1;
  let a=x-7.81*s*(d-b)/len,z=b+7.81*s*(l-x)/len,h=soil(...world(a,z));
  if(line.some(p=>hypot(p[0]-a,p[2]-z)<2.86))continue;
  pisteKit.rod(s>0?0x3289cf:0xfc4049,a,h+.846,z,.051,1.91);
  pisteKit.box(s>0?0x3289cf:0xfc4049,a,h+1.43,z,.628,.396,.055,'solid',0)
 }
 pisteKit.finish()
}
