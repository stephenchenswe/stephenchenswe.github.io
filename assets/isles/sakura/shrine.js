import {stairs} from '../../voyage/layout.js';
import {T,v,mesh,Kit,group,seed} from '../craft.js';
import {H,S,TAU} from './plan.js';
import {treads,gates,top,shrineRise} from './stairs.js';
import {roof,red,beam,toro,pine,white,brass,black,lantern,shoji} from './house.js';
import {tree,shrubs,basin,cascade,land} from './garden.js';
import {dancer} from './performance.js';
const {PI,sin,cos,abs,min,max}=Math;
export const altar=H+shrineRise+1.28+.038;
export function torii(k,s=1,large=false,col=red){
 for(let t of [-1,1]){
  let x=t*1.42*s;
  k.rod(col,x,1.869*s,0,.156*s,3.89*s);
  k.rod(0x28232a,x,.31*s,0,.161*s,.62*s);
  k.rod(0x454048,x,-.08*s,0,.213*s,.37*s,'stone');
  k.rod(black,x,3.655*s,0,.208*s,.129*s);
  if(large){
   for(let b of [-1,1]){
    k.rod(col,x,.65*s,b*s,.11*s,1.82*s);k.rod(black,x,.13*s,b*s,.122*s,.54*s)
   }
   k.box(col,x,1.39*s,0,.155*s,.23*s,2.63*s);
   k.rod(brass,x,.633*s,0,.164*s,.054*s)
  }
 }
 k.box(col,0,3.102*s,0,3.66*s,.203*s,.153*s);
 k.box(col,0,3.427*s,0,.191*s,.55*s,.12*s);
 for(let i=-1;i<=1;i++){
  let x=i*1.435*s,l=i?.97:1.95;
  k.box(col,x,(3.81+abs(i)*.057)*s,0,l*s,.225*s,.272*s,'solid',0,0,i*.117);
  k.box(black,x,(3.98+abs(i)*.06)*s,0,(l+(i?.116:0))*s,.144*s,.356*s,'solid',0,0,i*.12)
 }
 if(large){
  k.box(brass,0,3.418*s,0,.451*s,.67*s,.191*s);k.box(black,0,3.418*s,0,.398*s,.614*s,.2*s);
  for(let j=-1;j<=1;j++)k.box(brass,0,(3.418+.142*j)*s,0,.143*s,.039*s,.212*s)
 }
}
function fox(k,x,y,z,side,s=1){
 k.at(x,y,z,-side*.18);
 let c=0xb9b4a4;
 for(let [h,w,d]of [[.11,1.13,.22],[.49,.916,.56],[.86,1.14,.18]])k.box(0x8a897e,0,h*s,0,w*s,d*s,1.25*s,'stone');
 k.ball(c,0,1.349*s,-.11*s,.31*s,'stone',.45*s,.35*s);
 k.add('orb','stone',c,0,1.72*s,.124*s,.215*s,.5*s,.272*s,0,.26);
 for(let j of [-1,1]){
  k.rod(c,j*.132*s,1.298*s,.267*s,.074*s,.719*s,'stone');
  k.ball(c,j*.132*s,1.015*s,.331*s,.094*s,'stone',.087*s,.134*s);
  k.add('cone','stone',c,j*.157*s,2.346*s,.178*s,.124*s,.398*s,.098*s,0,0,-j*.217);
  k.ball(black,j*.111*s,2.178*s,.41*s,.042*s,'solid',.025*s)
 }
 k.ball(c,0,2.122*s,.208*s,.237*s,'stone',.227*s,.252*s);
 k.add('taper','stone',c,0,2.07*s,.473*s,.124*s,.29*s,.124*s,0,1.52);
 k.ball(black,0,2.088*s,.622*s,.053*s);
 k.rod(red,0,1.88*s,.18*s,.279*s,.139*s);k.box(red,0,1.701*s,.419*s,.39*s,.39*s,.049*s,'solid',.15);
 k.add('orb','stone',c,-side*.281*s,1.616*s,-.365*s,.162*s,.62*s,.188*s,0,-.516,-side*.21)
}
function balustrade(k,x,y,z,width){
 for(let j=0;j<=10;j++)k.rod(red,x+(j/10-.5)*width,y+.46,z,.062,.913);
 for(let h of [.17,.56,.94])k.box(h===.94?black:red,x,y+h,z,width+.25,.103,.172);
 for(let s of [-1,1]){k.rod(red,x+s*width/2,y+.61,z,.119,1.22);k.ball(brass,x+s*width/2,y+1.26,z,.131)}
}
function eaves(k,y,w,d,h){
 roof(k,0,y,0,w,d,h,false,0x35343a);
 for(let i of [-1,1]){
  k.box(0xffecda,0,y-.438,i*(d*.41),w*.88,.19,.384);
  k.box(red,0,y-.67,i*(d*.41),w*.84,.32,.39);
  for(let j=-15;j<=15;j++){
   let x=w*j/34;
   k.box(red,x,y-.234,i*d*.426,.161,.202,d*.14,'solid',0,i*.143);
   k.box(j%4?white:brass,x,y-.313,i*d*.495,.155,.194,.181)
  }
 }
}
function pillar(k,x,z,h,r=.22){
 k.rod(red,x,h*.5,z,r,h);
 for(let [d,s,c]of [[.08,1.4,black],[.27,1.12,brass],[h-.42,1.25,brass]])k.rod(c,x,d,z,r*s,.153);
 for(let i=0;i<3;i++)k.box(i===1?white:red,x,h-.287+i*.234,z,r*3.4+i*.36,.208,r*3.5+i*.28)
}
function shrineGrounds(ctx){
 let far=ctx.zone(-6,-100,Infinity),k=ctx.zone(-6,-100,120);
 const h=H+shrineRise+.038;
 far.box(0x988476,-12.2,H-.124,-25.7,8.6,.324,3.41,'path');
 for(let [i,[x,z,w,d,rise]] of stairs.entries()){
   const y=H+rise+.038;
   far.box(i%2?0xb5a28f:0xac9985,x,y-rise*.5-.24,z,w,rise+.48,d+.002,'stone');
   k.box(red,x,y-.102,z+d*.5+.009,5.35,.15,.035,'wood');
   k.box(brass,x,y-.017,z+d*.5+.018,5.35,.026,.036,'metal');
   for(const s of [-1,1])k.box(red,x+s*2.279,y+.006,z,.45,.022,d,'wood');
 }
 const balustrade=(x,y,z,hw,n,run,rise)=>{
   for(let side of [-1,1]){
    let a=x+hw*side;
    for(let i=0;i<=n;i+=n/(n===20?4:2)){
      let b=z-run*i,c=y+rise*i;
      k.rod(red,a,c+.43,b,.091,1.32);k.rod(black,a,c+.087,b,.12,.26);k.rod(brass,a,c+1.08,b,.123,.085,'metal');
      if(!i||i===n)k.ball(0xffc473,a,c+1.26,b,.153,'warm',.214)
    }
    for(let h of [.46,.99])k.span(red,[a,y+h,z],[a,y+h+n*rise,z-run*n],.074,'solid');
   }
 };
 for(let j=0;j<7;j++)balustrade(-10.6,H+j*3.6,-27.4-j*7.6,2.56,20,.32,.18);
 balustrade(-6,H+top,-81.6,5.37,9,.5,.16);balustrade(-6,h,-104,4.95,8,.375,.16);
 // Open forecourt, front stair, roofed eastern and western galleries.
 far.box(0x928778,-5.2,h-.64,-103.2,35.8,1.273,34.6,'stone');
 far.box(0xc2b8a3,-14,H+top-.45,-83.9,20.4,.97,9,'path');
 for(let j=0;j<9;j++)k.box(0xbeb5a7,-6,H+top+.16*(j+1)-.17,-81.85-.5*j,11.2,.407,.512,'stone');
 for(let j=0;j<8;j++)k.box(0xbeb5a7,-6,h+.16*(j+1)-.18,-104.1875-j*.375,10.2,.36,.381,'stone');
 for(let s of [-1,1]){
  far.at(-6+s*17.9,h,-105,PI*.5);
  far.box(white,0,1.59,0,26,3.21,2.64);roof(far,0,3.31,0,27.7,4.26,1.73);
  for(let j=-6;j<=6;j++){
   far.box(red,2.06*j,1.65,1.353*s,.176,3.3,.23);
   if(j%2)lantern(ctx,far,2.06*j,2.47,s*1.92,.278)
  }
  for(let z of [-90.9,-96,-101,-106])toro(ctx,k,-6+14*s,h,z,1.34);
  fox(k,-6+s*6.4,H+top,-82.3,s,1.46);fox(k,-6+s*7,h,-106,s,1.09);
  k.at(0,0,0);tree(k,-6+13*s,h,-110,1.49,'sakura');k.at(0,0,0);
 }
 // Two-story romon with a clear central passage.
 far.at(-6,h,-87.46);
 for(let s of [-1,1]){
  far.box(red,s*6.72,2.6,0,6.56,5.21,3.81);
  for(let i of [-1,1]){
   shoji(far,6.72*s,.71,1.96*i,5.75,3.16,red,17,5);
   for(let j of [3.31,6.75,9.94])pillar(far,s*j,i*2.06,5.4,.316)
  }
 }
 far.box(red,0,5.53,0,21.73,.64,5.3);
 for(let s of [-1,1]){
  shoji(far,0,5.8,s*1.87,18.1,3.2,red,23,5);
  balustrade(far,0,5.84,s*2.67,20.86);
  for(let j of [-1,1])lantern(ctx,far,2.74*j,4.16,s*2.33,.426)
 }
 eaves(far,9.5,25,9.34,4.42);
 ctx.sign(far,'Inari',0,7.76,2.85,2.8,1.54);
 k.box(0xbdb7a9,-6,h+.62,-108.23,10.2,1.32,2.46,'stone');
 // Open-sided kagura hall with suspended festival lights; broad aisles on each side.
 far.at(-6,h,-97);
 far.box(beam,0,.36,0,12.63,.72,8.06,'wood');far.box(pine,0,.78,0,12.79,.144,8.21,'wood');
 for(let s of [-1,1]){
  for(let j of [-1,1]){
   pillar(far,j*5.76,s*3.58,5.67,.25);pillar(far,j*4.06,s*3.58,5.67,.189)
  }
  far.box(red,0,4.79,s*3.62,12.62,.38,.46);
  for(let i=-4;i<=4;i++){
   let y=4.02+.024*i*i;
   lantern(ctx,far,i*1.216,y,3.81*s,.227);
   far.rod(black,i*1.216,(y+4.77)/2,3.81*s,.015,4.77-y)
  }
 }
 eaves(far,5.88,16.81,12.21,4.33);
 dancer(ctx,-6,h+.854,-96,true);
 // Honden, raised front portico and attached worship station.
 far.at(-6,h,-115);
 far.box(0xa8a49b,0,.644,0,25.6,1.28,11.62,'stone');
 far.box(red,0,4.586,0,24.87,6.64,10.21,'wood');
 for(let i=-2;i<=2;i++){
  let x=4.49*i;
  shoji(far,x,1.37,5.163,4.16,4.16,red,12,7);
  for(let s of [-1,1]){
   far.box(0x77231b,x+1.076*s,3.53,5.284,2.07,4.21,.135,'wood');
   for(let d of [1.85,5.24])far.box(brass,x+1.079*s,d,5.386,1.789,.096,.097);
   far.ball(brass,x+s*.198,3.37,5.435,.095)
  }
 }
 for(let j=-3;j<=3;j++)for(let s of [-1,1])pillar(far,j*3.88,s*5.39,7.86,.313);
 eaves(far,8.23,30.5,16.44,6.25);
 for(let s of [-1,1]){
  balustrade(far,s*8.6,1.28,6.12,6.84);pillar(far,4.05*s,7.09,6.096,.247);
  for(let i of [2.85,5.26,8.41,10.95])lantern(ctx,far,i*s,5.83,5.89,.465);
 }
 roof(far,0,6.36,6.75,12.68,5.82,3.25,false,0x34363e);
 far.box(red,0,6.077,7.2,10.8,.423,.483);
 ctx.sign(far,'Sakura Inari',0,5.42,7.46,3.12,.8,'#ffe499','#241f27');
 k.at(-19.5,H+top,-87);
 for(let s of [-1,1])for(let j of [-1,1])k.rod(beam,1.57*j,1.55,.98*s,.107,3.12,'wood');
 roof(k,0,3.24,0,4.8,3.87,1.32);
 k.box(0x87877d,0,.417,0,3.16,.884,1.49,'stone');
 for(let j=-3;j<=3;j++){k.rod(pine,j*.43,.973,.224,.122,.134);k.span(pine,[j*.43,1,.226],[j*.43,1.04,.84],.023)}
 basin(ctx,k.parent,-19.5,H+top+.923,-87,1.46,.652);
 cascade(ctx,k.parent,-19.5,H+top+.923,-87.51,.093,.64);
 k.box(beam,0,1.248,-.56,.146,.736,.143);k.box(pine,0,1.62,-.39,.16,.13,.51);
 far.finish();k.finish();
}
function offertory(ctx){
 const k=ctx.zone(-6,-109,68),y=altar;
 k.at(-6,y,-108.94);
 k.box(0x82472a,0,.331,0,3.55,.63,1.08,'wood');
 for(let j=-9;j<=9;j++)k.box(pine,j*.179,.693,0,.082,.152,1.015,'wood',0,0,.31);
 for(let s of [-1,1]){
  for(let h of [.1,.612])k.box(0x61341d,0,h,s*.561,3.75,.156,.134,'wood');
  k.box(black,1.74*s,.347,.56,.158,.717,.162);k.ball(brass,1.74*s,.461,.647,.038);
  for(let t of [-1,1])k.rod(brass,s*.177,.359+t*.065,.553,.046,.111)
 }
 k.hoop(brass,0,.354,.622,.151,'solid',0);k.finish();
 const rig=group(ctx.parent,-6,y+4.1,-107.996),r=new Kit(rig,ctx.m);
 r.ball(brass,0,-.32,0,.328,'solid',.329,.328);r.rod(0xb17529,0,-.41,0,.35,.051);
 r.box(black,0,-.601,0,.331,.048,.258);
 for(let j=0;j<98;j++)for(let p=0;p<2;p++){
  let a=j*.392+PI*p,f=n=>[.027*cos(n),-.541-j*.027-(n-a)*.0689,.027*sin(n)];
  r.span(p?white:0xb92e1d,f(a),f(a+.392),.029)
 }
 r.box(pine,0,-3.16,0,.22,.196,.21,'wood');r.add('taper','solid',0xd49536,0,-3.455,0,.131,.435,.13);
 r.finish();
 let coin=mesh(ctx.parent,new T.CylinderGeometry(.042,.042,.009,22),ctx.m.solid);
 // A separate gold material keeps the toss visible against dark wood.
 coin.material=new T.MeshBasicMaterial({color:0xffcb42});coin.visible=false;
 ctx.ticks.push(w=>{
  let t=w.rest==='pray'?w.time-w.started:-1;
  let q=min(1,max(0,(t-.58)/.58));
  coin.visible=t>=.46&&t<1.17;
  if(coin.visible){coin.position.set(-6-.152*(1-q),y+1.24-.68*q+1.51*q*(1-q),-107.92-.94*q);coin.rotation.x=q*11}
  rig.rotation.x=t>1.45&&t<2.87?-.063*sin((t-1.45)*PI*4.2)*sin((t-1.45)/1.42*PI):0
 })
}
export function shrine(ctx){
 const steps=ctx.zone(-45,-57,268),high=ctx.zone(-45,-57,284),silhouette=ctx.zone(-45,-57,Infinity);
 for(let [x,z,h,w,d,a]of treads)steps.box(0x9b958a,x,H+h-.29,z,w-.006,.652,d,'stone',a);
 for(let [i,{x,z,h,j,lane,yaw}]of gates.entries()){
  high.at(x,H+h+.038,z,yaw);torii(high,1,false,[red,0xf14312,0xdd3b12,0xe74715][i%4]);
  if(i%14===0){steps.at(x,H+h+.038,z,yaw);lantern(ctx,steps,1.19,2.535,0,.143)}
 }
 for(let j=0;j<6;j++){
  let x=j%2?-73:-18,z=-31-10*j,y=H+3.6*(j+1);
  steps.at(0,0,0);toro(ctx,steps,x+(j%2?5.97:-5.97),y,z,.99)
 }
 silhouette.at(-75,H,-26,PI*.5);torii(silhouette,1.965,true);
 silhouette.at(0,S-.46,161,0);torii(silhouette,4.34,true);
 high.finish();silhouette.finish();steps.finish();shrineGrounds(ctx);offertory(ctx)
}
