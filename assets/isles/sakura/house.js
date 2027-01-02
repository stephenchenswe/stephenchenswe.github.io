import {T,group,v,mesh,Kit,seed} from '../craft.js';
import {home,H,S,deck,TAU,local} from './plan.js';
const {sin,cos,PI,abs,hypot}=Math;
export const red=0xe94718,black=0x27232c,beam=0x673823,pine=0xbc8051,brass=0xedb854,white=0xffefd6,slate=0x3e4a54;
export function roof(k,x,y,z,w,d,h,hip=false,tint=slate,ends=true){
 let kind=hip?'spireRoof':'irimoya';
 k.add(kind,'wood',0x442321,x,y-.19,z,w*.995,h,d*.995);
 k.add(kind,'tile',tint,x,y,z,w,h,d);
 let r=hip?.036:.31;
 k.box(tint,x,y+h,z,w*r*2,.22,.24);
 k.box(black,x,y+h+.13,z,w*r*2+.12,.088,.28);
 if(!ends)return;
 for(let s of [-1,1]){
  k.box(tint,x+s*r*w,y+h+.1,z,.19,.5,.33);
  k.ball(brass,x+s*r*w,y+h+.4,z,.1);
  for(let t of [-1,1]){
   let p;
   for(let i=0;i<=9;i++){
    let u=i/9,a=1-(hip?.98:.44)*u,b=1-.991*u;
    let q=[x+w*.5*s*a,y+h*(.68*u*u+.32*u+(.13*a**4+.06*b**4)*(1-u))+.04,z+d*.5*t*b];
    if(p)k.span(tint,p,q,.098);p=q
   }
  }
 }
}
export function lantern(ctx,k,x,y,z,r=.23,col=0xffbe63){
 k.ball(col,x,y,z,r,'warm',r*1.29,r);
 for(let s of [-1,1])k.rod(black,x,y+s*r*1.2,z,r*.52,r*.22);
 k.rod(0xcf3722,x,y-r*1.58,z,r*.076,r*.53);
 ctx.light(k,x,y,z)
}
export function toro(ctx,k,x,y,z,s=1){
 let c=0x948f7e;
 k.box(c,x,y+.1*s,z,.68*s,.21*s,.68*s,'stone');
 k.add('taper','stone',c,x,y+.54*s,z,.19*s,.83*s,.19*s);
 k.box(c,x,y+.94*s,z,.59*s,.135*s,.59*s,'stone');
 k.box(white,x,y+1.207*s,z,.336*s,.412*s,.336*s,'warm');
 for(let a of [-1,1])for(let b of [-1,1])k.box(c,x+a*.183*s,y+1.21*s,z+b*.183*s,.068*s,.43*s,.068*s,'stone');
 k.add('spireRoof','stone',c,x,y+1.434*s,z,s,.36*s,s);
 k.ball(c,x,y+1.8*s,z,.11*s,'stone',.143*s);ctx.light(k,x,y+1.24*s,z)
}
export function shoji(k,x,y,z,w,h,c=beam,n=7,m=6){
 k.box(0xffefd5,x,y+h*.5,z,w,h,.054,'paper');
 for(let i=0;i<=n;i++)k.box(c,x+(i/n-.5)*w,y+h*.5,z,i===0||i===n?.079:.027,h,.084,'wood');
 for(let i=0;i<=m;i++)k.box(c,x,y+i*h/m,z,w,i===0||i===m?.096:.027,.084,'wood')
}
function lamp(ctx,k,x,y,z,h){
 k.box(0xffe4c2,x,y+h*.5,z,.33,h,.33,'warm');
 for(let s of [-1,1])for(let t of [-1,1])k.box(beam,x+.17*s,y+h*.5,z+.17*t,.021,h,.021);
 for(let i of [.01,.36,.68,.99])k.box(beam,x,y+h*i,z,.37,.025,.37);
 ctx.light(k,x,y+h*.6,z)
}
function flowerJar(k,x,y,z,s){
 let r=seed(71);
 k.ball(0x83804c,x,y+.21*s,z,.18*s,'solid',.227*s);
 k.rod(0x8c8649,x,y+.388*s,z,.085*s,.18*s);
 for(let i=0;i<7;i++){
  let a=TAU*i/7,p=[x,y+.43*s,z];
  for(let j=1;j<=5;j++){
   let q=[x+(.041+.05*r())*s*j*cos(a),y+(.43+j*(.114+.061*r()))*s,z+.054*s*j*sin(a)];
   k.span(beam,p,q,.008*s);p=q;
   if(j>2)for(let f=0;f<5;f++)k.ball(0xffefec,q[0]+s*.028*cos(f*1.257),q[1]+s*.028*sin(f*1.257),q[2],s*.021)
  }
 }
}
// The fitting room is the local anchor. Its north elevation opens onto the pond.
export function atelier(ctx){
 const k=ctx.zone(...home,57),shell=ctx.zone(...home,Infinity),[x,z]=home;
 k.at(x,deck,z);shell.at(x,deck,z);
 shell.box(pine,0,-.28,-.4,10.81,.54,9.92,'wood');
 for(let j=0;j<36;j++)k.box([0xe3b782,0xf0c590,0xe8bb89,0xe5b680][j%4],0,-.006,-5.33+.274*j,10.81,.016,.272,'wood');
 for(let s of [-1,1]){
  shell.box(0xf3dfba,5.2*s,1.87,0,.15,3.74,8.4);
  for(let i=-2;i<=2;i++)k.box(pine,s*5.13,1.97,i*2.08,.18,3.94,.18,'wood');
  for(let j=0;j<3;j++)k.box(pine,s*5.07,[.1,2.92,3.68][j],0,.18,.16,8.58,'wood');
  shoji(k,3.99*s,0,-4.2,2.39,2.94,0x9a6034,5,7);
  k.box(pine,2.81*s,1.52,-4.2,.15,3.08,.17,'wood');
  k.box(pine,0,3.68,s*4.2,10.4,.21,.22,'wood');
  for(let j=0;j<15;j++)k.box(0xbc865b,0,3.76+.118*j,s*(4.17-.295*j),10.47,.11,.33,'wood',0,s*.38);
  for(let j=-4;j<=4;j++)k.box(pine,j*1.21,4.52,2.08*s,.15,.19,4.68,'wood',0,s*.38);
  for(let j=0;j<5;j++)shoji(k,(j-2)*2.05,3.02,s*4.2,2.04,.6,pine,13,4);
  lamp(ctx,k,4.23*s,0,-3.77,1.53)
 }
 shell.box(0xffe7c9,0,1.82,4.22,10.5,3.64,.17);
 shoji(k,0,.24,4.075,9.8,2.7,pine,20,6);
 shell.box(pine,0,2.986,-4.2,10.44,.15,.25,'wood');
 shell.box(0xb07c49,0,3.7,0,10.4,.17,.24,'wood');
 roof(shell,0,3.86,0,13.46,11.12,2.49);
 for(let s of [-1,1]){
  let q=group(ctx.parent,x,deck,z-4.075),p=new Kit(q,ctx.m);
  shoji(p,0,0,0,2.79,2.92,0x9e693e,7,7);p.box(black,-s*1.27,1.21,0,.046,.255,.115);p.finish();
  let u=1;ctx.ticks.push(w=>{u+=(Number(w.openDoor!==false)-u)*.14;q.position.x=x+s*(1.4+2.624*u)})
 }
 // Drawer fronts, slatted dressing table, round brass mirror, stool and ceramic vases.
 k.box(0xdfac74,-4.67,.76,-1.3,1,.09,3.5,'wood');
 for(let t of [-1,1])for(let i=0;i<3;i++){
  k.box(0xdbad79,-4.69,.14+i*.235,-1.3+1.28*t,1,.221,.88,'wood');
  k.box(brass,-4.167,.16+i*.235,-1.3+1.28*t,.048,.045,.21)
 }
 for(let j=0;j<27;j++)k.box(0xb1774c,-4.22,.65,-2.093+j*.061,.038,.166,.031,'wood');
 k.add('orb','solid',0xa6bac1,-5,1.77,-1.28,.022,.86,.86);
 k.hoop(brass,-4.965,1.77,-1.28,.866,'solid',0,PI/2);
 k.rod(0xa19c68,-3.79,.271,-1.31,.375,.52);k.rod(brass,-3.79,.046,-1.31,.38,.092);
 lamp(ctx,k,-4.6,.81,-2.63,.79);flowerJar(k,-4.58,.82,-.13,.88);
 for(let i=0;i<16;i++)k.box(0xbc8a58,-5.05,1.68,1.11+i*.16,.095,3.38,.065,'wood');
 // Wardrobe with lit niches, rolled obi, robe and polished hanging rail.
 for(let j=0;j<4;j++){
  let z=-3.93+j*2.6;
  k.box(0xbe864f,4.74,1.53,z,.91,3.06,.109,'wood');
  if(j===3)break;
  for(let h of j===1?[.11,2.47,3.04]:[.12,.46,.8,1.13,1.78,2.43,3.04]){
   k.box(0xd8a773,4.74,h,z+1.3,.93,.09,2.59,'wood');
   if(h>1.15)k.box(0xffdd84,4.326,h-.065,z+1.3,.047,.036,2.57,'warm');
   if(h<1&&j!==1){
    k.box(0xe5bb89,4.33,h+.174,z+1.3,.103,.293,2.47,'wood');
    k.box(brass,4.251,h+.211,z+1.3,.06,.049,.32)
   }
  }
  if(j!==1)for(let i=0;i<4;i++)for(let m of [0,1])for(let t of [0,1]){
   k.box([0xd5c08b,0xfff2c9,0xa4a167,0xeadbbd][(i+j+m)%4],4.68,1.247+i*.13+m*.65,z+.67+t*1.23,.63,.122,1.06,'silk')
  }
 }
 k.add('rod','solid',brass,4.57,2.345,0,.023,2.54,.023,0,PI/2);
 k.box(0xfaf1db,4.526,1.16,0,.295,1.97,.74,'silk');
 for(let s of [-1,1]){
  k.span(brass,[4.57,2.32,0],[4.57,2.07,s*.49],.027);
  k.box(0xffeee1,4.485,1.62,s*.59,.283,.92,.52,'silk',0,-.12*s);
  k.box(white,4.351,1.852,s*.11,.049,.63,.087,'solid',0,-s*.49)
 }
 k.box(0x899059,4.431,1.431,0,.32,.276,.827,'silk');flowerJar(k,4.55,2.52,0,.48);
 k.box(0xdca058,0,-.316,-5.71,6,.209,.76,'wood');
 shell.finish();k.finish()
}
export function suite(ctx,x,z,w,d,bed=false){
 const k=ctx.zone(x,z,105),shell=ctx.zone(x,z,Infinity),y=bed?deck:H+.24;
 shell.at(x,y,z);k.at(x,y,z);
 shell.box(0x925c33,0,-.276,.15,w+.4,.545,d+.8,'wood');
 shell.box(white,0,1.66,-d/2,w,3.32,.17);
 for(let s of [-1,1]){
  shell.box(white,s*w*.5,1.66,0,.175,3.32,d);
  for(let i=-2;i<=2;i++)k.box(beam,w*.498*s,1.72,i*d/4,.196,3.44,.19,'wood');
  shoji(k,s*w*.364,0,d*.5,w*.272,2.77,beam);
  k.box(beam,s*w*.231,1.66,d*.5,.16,3.33,.2,'wood');
  for(let h of [2.77,3.33])k.box(beam,0,h,s*d*.5,w+.26,.16,.25,'wood');
  for(let t of [-1,1])lamp(ctx,k,s*(w*.5-.46),.025,t*(d*.5-.6),1.05);
  for(let i=0;i<6;i++)k.box(0xe2cd91,s*w/4,0,-d/2+(i+.5)*d/6,w/2-.053,.054,d/6-.052,'wood');
  if(bed){
   k.box(0xf3f0e5,s*3,.14,-1,2,.23,3.36);
   k.box(0xdba390,s*3,.277,-.48,2.06,.17,2.39,'silk');
   k.ball(white,s*3,.317,-2.129,.64,'solid',.134,.39)
  }
 }
 shoji(k,0,.16,-d*.5+.145,w-.4,2.55,beam,24);
 k.box(beam,0,3.296,0,w,.116,d,'wood');
 if(!bed){
  k.box(0x673520,0,.242,0,3,.115,1.6,'wood');
  for(let s of [-1,1])for(let t of [-1,1]){
   k.box(0x984747,s*.79,.082,1.28*t,.82,.126,.73,'silk');
   k.rod(0xe7e4cf,s*.79,.36,.47*t,.123,.135);
   k.rod(0x9eb652,s*.79,.431,.47*t,.093,.01)
  }
  k.ball(0x5f7151,0,.432,0,.21);k.hoop(beam,0,.615,0,.155,'solid',0)
 }else k.box(pine,0,-.323,d*.5+1.6,5,.219,.81,'wood');
 roof(shell,0,3.36,0,w+2.8,d+2.61,2.3);
 shell.finish();k.finish()
}
export function court(ctx){
 const k=ctx.zone(-48,0,100);
 for(let s of [-1,1]){
  for(let b of [-9,11.5]){
   let d=b<0?21.8:14.6;
   k.box(white,-48+s*16,H+.94,b,.31,1.89,d);
   k.box(slate,-48+s*16,H+1.94,b,.53,.195,d+.1)
  }
  for(let z of [2.06,4.08])k.rod(beam,-48+s*16,H+1.46,z,.133,2.94,'wood');
  let y=k.identity.clone();k.at(-48+s*16,H,3.08,PI/2);
  roof(k,0,2.94,0,4.69,2.8,.83);k.at(0,0,0);
  for(let b of [-20,19]){
   k.box(white,-48,H+.94,b,32,1.89,.32);
   k.box(slate,-48,H+1.94,b,32.4,.192,.53)
  }
  for(let j=0;j<9;j++){
   let z=2.8-1.33*j;
   k.add('rubble','stone',0xc1bab0,-48+s*(5.67+.42*cos(j*.68)),H-.018,z,.91,.122,.799,.71*j)
  }
  toro(ctx,k,-48+4.82*s,H,1.52,1.08);
  for(let j=0;j<10;j++)k.add('rubble','stone',0xddd2b7,-48+s*(1+j*1.53),H-.088,3.02,.99,.134,.72,j*.534)
 }
 k.finish()
}
