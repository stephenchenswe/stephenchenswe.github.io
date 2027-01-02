import {T,Kit,group,seed} from '../craft.js';
import {H,S,river,bridges,piers,pierHeight,houses,stalls,TAU} from './plan.js';
import {roof,shoji,toro,lantern,beam,pine,white,black,red,brass,slate,suite} from './house.js';
import {land,tree,shrubs} from './garden.js';
import {dancer,fan} from './performance.js';
const {PI,cos,sin,atan2,max,min,abs,hypot,ceil}=Math;
function road(k,pts,width,detail=false){
 for(let j=1;j<pts.length;j++){
  let [a,b]=pts[j-1],[x,z]=pts[j],d=hypot(x-a,z-b),n=ceil(d/(detail?.87:1.4)),yaw=atan2(x-a,z-b);
  for(let i=0;i<n;i++){
   let A=a+(x-a)*i/n,B=b+(z-b)*i/n,dh=land(A+(x-a)/n,B+(z-b)/n)-land(A,B);
   if(abs(dh)>1.05||land(A,B)<S+.5)continue;
   k.at(A+(x-a)*.5/n,land(A,B)+dh*.5,B+(z-b)*.5/n,yaw);
   let m=detail?5:2;
   for(let l=0;l<m;l++)k.box([0xc2b9ab,0xd5cabe,0xc8c1b5,0xb8b3a9][(i*3+l*5)%4],width*((l+.5)/m-.5),-.056+.0017*j,0,width/m-.012,.17,hypot(d/n,dh)-.012,'path',0,-Math.atan2(dh,d/n));
   if(detail)for(let s of [-1,1])k.box(0x80766c,s*(width/2+.114),-.058,0,.21,.205,d/n-.016,'stone')
  }
 }
 k.at(0,0,0)
}
function machiya(ctx){
 const k=ctx.zone(-85,15,100),far=ctx.zone(-85,15,Infinity);
 const labels=['Matcha','Sakura','Silk','Soba','Wagashi','Paper','Incense','Pottery','Fans','Lanterns'];
 for(let [i,[a,b,yaw]]of houses.entries()){
  k.at(a,H,b,yaw);far.at(a,H,b,yaw);
  let y=i%3===2?3.72:6.45,col=[0x4f2b22,0x865134,0x6d4030,0x38231f][i%4],cloth=[0x192d51,0xa23235,0x4b665e,0x833644][i%4];
  far.box(col,0,1.56,0,10.2,3.35,8.4,'wood');
  far.box(0xeee0c7,0,(y+3.12)/2,0,10.1,y-3.12,8.24);
  far.box(0x8f8a7d,0,.105,.15,10.3,.31,8.71,'stone');
  roof(far,0,y,0,11.6,10.85,2.05,false,[slate,0x48474a,0x334154][i%3]);
  if(y>5){
   roof(far,0,3.04,3.98,11.21,3.72,.95,false,slate,false);
   shoji(k,0,4.08,4.18,9.5,1.88,col,34,5);
   for(let j=-3;j<=3;j++)k.box(beam,j*1.64,4.72,4.24,.127,3.24,.192,'wood');
   for(let j=-21;j<=21;j++)k.box(col,j*.214,4.52,4.64,.078,.98,.088,'wood');
   for(let h of [4.09,5.04])k.box(beam,0,h,4.64,9.8,.099,.13,'wood')
  }
  for(let s of [-1,1]){
   shoji(k,s*3.53,.82,4.225,2.82,1.69,col,12,4);
   for(let j=0;j<9;j++)k.box(col,s*(2.35+.293*j),.58,4.335,.105,1.05,.075,'wood');
   k.box(pine,s*3.54,.838,4.355,2.96,.097,.34,'wood');
   k.box(beam,s*4.87,1.52,4.28,.22,3.21,.25,'wood');
   shoji(k,s*.96,.33,4.23,1.89,2.39,col,9,3);
   lantern(ctx,k,s*2.127,2.22,4.956,.36,i%2?0xf86732:0xffd089);
   k.rod(black,s*2.127,2.911,4.956,.02,.56)
  }
  k.box(beam,0,2.826,4.781,4.01,.079,.097);
  for(let j=-2;j<=2;j++){
   k.box(cloth,j*.709,2.35,4.783,.696,.927,.032);
   k.ball(white,j*.709,2.29,4.809,.135,'solid',.135,.01);
   k.ball(cloth,j*.709,2.29,4.822,.103,'solid',.103,.01)
  }
  ctx.sign(k,labels[i],0,3.06,4.98,3.36,.62,'#ffefd3','#412925');
 }
 k.at(0,0,0);
 for(let i=0;i<=8;i++)for(let s of [-1,1]){
  let x=-85+s*4.46,b=-22+i*10;
  if(abs(b-4)<5||abs(b+26)<5)continue;
  if(i%2===(s===1?1:0))toro(ctx,k,x,H,b,1.09);else {tree(k,x,H,b,1.39);shrubs(k,x,H,b)}
 }
 for(let [x,z]of [[-70,10],[-69,32],[-64,25],[-58,38],[-46,29],[-37,36],[-35,48],[-29,40],[-22,47],[-18,24],[-19,18],[-27,8],[-27,-1]])tree(k,x,land(x,z),z,1.28+sin(x*7)*.19);
 k.finish();far.finish()
}
function hanami(ctx){
 suite(ctx,-24,28,10,8);
 let k=ctx.zone(-29,37,92);
 for(let [x,z] of [[-32,44],[-46,38],[-40,50]]){
  k.at(x,H,z);k.box(0xa21d35,0,.023,0,4.55,.036,2.92);
  for(let s of [-1,1]){
   k.box(brass,0,.043,s*1.346,4.5,.01,.04);
   for(let i=-5;i<=5;i++)k.box(white,.38*i,.054,s*1.232,.08,.01,.08,'solid',PI/4)
  }
  k.box(black,.91,.126,.47,1.03,.156,.72);k.box(red,.91,.208,.47,.962,.012,.665);
  for(let i=0;i<10;i++)k.ball([0xffefe2,0x78904e,0xf3979e][i%3],.548+i%5*.18,.26,i<5?.306:.59,.079);
  k.rod(0x345057,-.656,.18,.61,.139,.244);k.rod(0x88ac43,-.656,.308,.61,.124,.027);
  fan(k,-1.5,.054,-.81,1.22,red)
 }
 k.at(-28,H,45);
 k.rod(pine,0,1.42,0,.047,2.84);
 k.cone(0xbb2c38,0,2.751,0,1.89,.686,'solid');
 for(let i=0;i<24;i++)k.span(beam,[0,3.05,0],[1.85*cos(i*TAU/24),2.394,1.85*sin(i*TAU/24)],.022);
 k.finish()
}
export function town(ctx){
 machiya(ctx);hanami(ctx);
 let k=ctx.zone(-34,0,228);
 road(k,[[-85,-25],[-85,61]],5.55,true);
 road(k,[[-85,3],[-64,3]],1.9);road(k,[[-32,3],[-12,4]],2.55);
 road(k,[[-19,3],[-19,14],[-17,36],[-22,58],[-25,85],[-17,116]],2.98);
 road(k,[[-18,35],[-24,35],[-24,32]],2.11);
 road(k,[[-85,-23],[-82,-26],[-67,-26]],3.28);
 road(k,[[-103,58],[-85,58],[-54,58],[-40,65],[-15,65]],3.3);
 road(k,[[-23,85],[-40,90],[-76,60]],2.8);
 for(let z of piers)road(k,[[-17,z],[river(z)-12,z]],2.58);
 k.finish()
}
function crossing(ctx){
 let k=ctx.zone(0,57,Infinity);
 for(let z of bridges){
  let x=river(z),Y=d=>H-.03+1.24*cos(d*PI/24);
  for(let j=-40;j<=40;j++){
   let d=j*.30,y=Y(d),angle=-.161*sin(d*PI/24);
   k.box(0xa55b34,x+d,y,z,.301,.18,3.89,'wood',0,0,angle);
   for(let s of [-1,1]){
    let b=z+s*1.88;
    if(j%4===0){
     k.rod(red,x+d,y+.475,b,.084,1.23);k.ball(brass,x+d,y+1.128,b,.113)
    }
    for(let h of [-.18,.455,1.009])if(j<40)k.span(h<0?beam:red,[x+d,y+h,b],[x+d+.3,Y(d+.3)+h,b],h<0?.182:.071)
   }
  }
  for(let s of [-1,1])for(let t of [-1,1]){
   k.box(0x797d78,x+10*s,H-2.39,z+t*1.586,.89,4.58,.84,'stone');
   toro(ctx,k,x+12.51*s,H,z+2.263*t,1.37)
  }
 }
 for(let z of piers){
  let a=river(z);
  for(let j=0;j<30;j++){
   let x=a-13.35+j*.3,y=pierHeight(x,z);
   k.box(0xbe8253,x,y-.067,z,j<11?.296:.34,.13,3.48,'wood',0,0,x<=a-10?0:-.489);
   if(j%5===0||j===29)for(let s of [-1,1]){
    k.rod(beam,x,y-2.53,z+s*1.59,.114,6.37,'wood');
    k.rod(black,x,y+.59,z+s*1.59,.124,.082)
   }
  }
  for(let s of [-1,1])lantern(ctx,k,a-13.35,H+1.21,z+s*1.59,.29)
 }
 k.finish();
 for(let side of [-1,1]){
  let l=ctx.zone(0,55,195);
  for(let i=0;i<23;i++){
   let z=-31+i*7.62,x=river(z)+side*(11.6+sin(i)*1.228),y=land(x,z);
   if([...piers,...bridges].some(t=>abs(t-z)<4)||y<S+2)continue;
   tree(l,x,y,z,1.19+.44*(1+sin(z)),i%7===5?'maple':'sakura');
   if(i%2===0)shrubs(l,x,y,z,1.23)
  }l.finish()
 }
}
function castle(ctx){
 const k=ctx.zone(89,23,Infinity),l=ctx.zone(89,23,156);
 // Inward-sloping stone courses, plaster walls and staggered gables.
 for(let [a,b,w,d,tall]of [[89,23,31,27,5],[68,23,8,9,2],[110,23,8,9,2]]){
  k.at(a,H,b);l.at(a,H,b);let h=tall>2?7.2:3.96;
  for(let i=0;i<9;i++){
   let c=i/8,sm=1-.214*c;
   k.box(0x706c64,0,h*(i+.5)/9,0,w*sm,h/9+.02,d*sm,'stone');
   for(let s of [-1,1]){
    let count=ceil(w*sm/1.92);
    for(let m=0;m<count;m++)l.box([0x898377,0xa09686,0x858479][(m+i)%3],(m+.5-count*.5)*w*sm/count,h*(i+.5)/9,s*(d*sm*.5+.03),w*sm/count-.036,h/9-.027,.24,'stone')
   }
  }
  for(let j=0;j<tall;j++){
   let f=tall>2?19.5-j*2.74:6-j*1.55,g=tall>2?16.4-j*2.22:5.96-j*1.55,y=h+j*4.385;
   k.box(0xfffef5,0,y+2.08,0,f,4.32,g);
   k.box(slate,0,y+.235,0,f+.45,.32,g+.45);
   for(let s of [-1,1]){
    let num=Math.floor(f/1.64);
    for(let i=0;i<num;i++){
     let x=(i-(num-1)*.5)*1.64;
     l.box(black,x,y+2.41,s*(g*.5+.046),.773,1.278,.084);
     l.box(0xffbd79,x,y+2.41,s*(g*.5+.105),.503,.97,.056,'paper');
     l.box(black,x,y+2.41,s*(g*.5+.136),.096,1.01,.052);
     l.box(black,s*(f*.5+.066),y+2.41,x*g/f,.147,1.193,.56)
    }
    k.box(black,0,y+3.77,s*g/2,f+.33,.211,.22)
   }
   roof(k,0,y+4.14,0,f+5,g+5.4,j===tall-1?3.45:2.193,false,0x364858);
   if(tall>2)for(let s of j%2?[0]:[-1,1]){
    let x=f*.292*s,z=g*.5+.368,dormer=abs(s)>0?f*.32:f*.544;
    k.add('gable','solid',white,x,y+4.09,z,dormer,2.02,3.62,PI/2);
    for(let t of [-1,1])k.span(slate,[x,y+6.33,z+1.812],[x+t*1.924,y+4.087,z+1.812],.191);
    k.ball(brass,x,y+5.05,z+1.866,.259,'solid',.259,.05)
   }
   if(j===tall-1)for(let s of [-1,1]){
    let x=s*(f+5)*.304; k.ball(brass,x,y+7.854,0,.379);
    k.add('cone','solid',brass,x+s*.279,y+8.32,0,.341,1.36,.239,0,0,-s*.63)
   }
  }
 }
 k.at(89,H,23);k.box(black,0,2.2,13.81,6.27,4.42,.5,'wood');
 for(let j=-8;j<=8;j++)k.box(beam,j*.32,2.024,14.116,.282,4.12,.17,'wood');
 roof(k,0,4.04,13.95,8.39,4.23,1.76);
 for(let s of [-1,1]){
  k.box(white,s*14.2,3.51,0,15.2,3.73,3);roof(k,s*14.2,5.24,0,15.4,5,1.15);
  toro(ctx,k,4.15*s,0,15.91,1.77)
 }
 k.at(0,0,0);
 for(let s of [-1,1])for(let j=0;j<6;j++){
  let x=89+s*(6+j*3.78),z=42.06+sin(j*4)*3.07;
  tree(l.at(0,0,0),x,land(x,z),z,1.267+j*.083,j===4?'maple':'sakura');shrubs(l,x,land(x,z),z,1.77)
 }
 k.finish();l.finish()
}
function temple(ctx){
 let k=ctx.zone(-85,72,Infinity);k.at(-85,H,72);
 k.box(0x979486,0,.599,0,15,1.3,15,'stone');
 for(let j=0;j<5;j++){
  let w=10.32-j*1.01,y=1.25+j*4.191;
  k.box(0x712b21,0,y+1.729,0,w,3.62,w,'wood');
  for(let s of [-1,1]){
   shoji(k,0,y+.34,s*(w*.5+.063),w*.93,2.46,0x542521,17,5);
   for(let g=-2;g<=2;g++){
    k.rod(red,g*w*.25,y+1.82,s*w*.5,.162,3.7);
    k.rod(red,s*w*.5,y+1.82,g*w*.25,.162,3.7)
   }
   k.box(red,0,y+2.85,w*.5*s,w+.66,.23,.277);
   k.box(black,0,y+.28,w*.5*s,w+.55,.117,.291)
  }
  roof(k,0,y+3.27,0,w+7.38,w+7.38,j<4?2.746:4.85,true,0x263a44)
 }
 k.rod(black,0,29.25,0,.158,7.33);
 for(let j=0;j<9;j++)k.rod(brass,0,27.89+j*.442,0,.977-j*.084,.131);
 k.ball(brass,0,33,0,.282);
 k.at(-109,H,66,PI);
 k.box(beam,0,2.46,0,15,5.11,11,'wood');
 shoji(k,0,.52,5.53,14.5,3.7,red,28,9);roof(k,0,5.03,0,18,14.82,4.18);
 for(let s of [-1,1]){
  for(let j=0;j<4;j++)k.rod(red,s*(.785+j*2.08),2.4,5.73,.192,5.22);
  lantern(ctx,k,s*2.92,3.556,6.18,.677)
 }
 k.at(0,0,0);
 for(let x of [-91,-79]){
  for(let z of [51,56,61])toro(ctx,k,x,H,z,1.31);
  for(let z of [51,62,77,84])tree(k,x+(x<-85?-5:5),land(x,z),z,1.49,z===51?'sakura':'maple',0)
 }
 k.finish()
}
function market(ctx){
 let k=ctx.zone(54,65,129),m=ctx.zone(54,65,Infinity);
 let names=['Dango','Ring Toss','Taiyaki','Shaved Ice'],colors=[0x9a2637,0x1a5273,0xe66b31,0x39728d];
 for(let [i,[x,b,yaw]] of stalls.entries()){
  let a=i%4;
  m.at(x,H,b,yaw);k.at(x,H,b,yaw);
  m.box(beam,0,.459,0,4.525,.915,3.13,'wood');
  m.box(colors[a],0,1.871,-1.55,4.5,2,.15);
  for(let s of [-1,1])for(let t of [-1,1])m.rod(beam,s*2.17,1.54,t*1.486,.075,3.19,'wood');
  for(let j=-4;j<=4;j++){
   m.box(j%2===0?colors[a]:white,j*.524,3.173,0,.528,.136,4.2,'solid',0,.227);
   k.box(j%2===0?colors[a]:white,j*.524,2.51,2.01,.504,.424,.06)
  }
  k.box(pine,0,.97,1.124,4.689,.116,1.015,'wood');
  ctx.sign(k,names[a],0,2.673,2.078,3.17,.78);
  for(let s of [-1,1])lantern(ctx,k,s*1.94,2.096,1.86,.288);
  for(let j=-2;j<=2;j++){
   let p=j*.737;
   k.rod(0xf5edd9,p,1.047,1.23,.233,.054);
   if(a===1){
    k.rod(brass,p,1.316,1.23,.048,.464);k.hoop(red,p,1.143,1.23,.178,'solid')
   }else if(!a){
    k.rod(beam,p,1.34,1.23,.017,.566);
    for(let l=0;l<3;l++)k.ball([0x93b754,white,0xff8a97][l],p,1.168+l*.158,1.23,.089)
   }else if(a===2){
    k.ball(0xc67e38,p,1.14,1.23,.217,'solid',.099,.11);k.ball(black,p+.113,1.176,1.318,.015)
   }else{
    k.rod(0x1883a4,p,1.183,1.23,.166,.227);k.ball(white,p,1.302,1.23,.166);k.ball(0xe7354d,p,1.38,1.23,.131)
   }
  }
 }
 // Striped yagura, a taiko drum, and a raised dance floor. The north opening is kept clear.
 m.at(57,H,75);k.at(57,H,75);
 for(let j=-10;j<=10;j++)k.box(pine,j*.4,.211,0,.394,.284,8.41,'wood');
 m.box(beam,0,.125,0,8.41,.29,8.4,'wood');
 for(let s of [-1,1]){
  for(let j=-4;j<=4;j++){
   m.box(j%2?white:red,j*.329,1.811,1.417*s,.329,2.98,.14);
   m.box(j%2?white:red,1.417*s,1.811,j*.329,.14,2.98,.329)
  }
  for(let t of [-1,1])m.rod(red,s*2.06,5.199,t*2.06,.128,4.39);
  for(let h of [3.67,4.14]){
   k.box(red,0,h,s*2.02,4.311,.088,.154);k.box(red,s*2.02,h,0,.154,.088,4.311)
  }
  for(let j=-3;j<=3;j++){
   lantern(ctx,k,j*.669,6.483,s*2.205,.236,j%2===0?0xff6131:0xffc96b);
   lantern(ctx,k,s*2.204,6.483,j*.669,.236)
  }
 }
 m.box(beam,0,3.248,0,5.33,.314,5.33,'wood');
 roof(m,0,7.18,0,7.216,7.216,1.966,true);
 k.add('rod','wood',0x632317,0,4.605,0,.927,1.298,.927,0,PI/2);
 for(let s of [-1,1])k.add('rod','solid',white,0,4.605,s*.655,.891,.043,.891,0,PI/2);
 for(let i=0;i<7;i++){
  let t=i*TAU/8;dancer(ctx,57+3.16*cos(t),H+.372,75+3.16*sin(t),false,i,-t)
 }
 k.at(0,0,0);
 function festoon(a,b,y,x,z,h,n){
  let pt=[a,H+y,b];
  for(let j=1;j<=n;j++){
   let t=j/n,u=a+(x-a)*t,v=b+(z-b)*t,w=H+y+(h-y)*t-.91*sin(t*PI);
   k.span(black,pt,[u,w,v],.027);pt=[u,w,v];
   if(j<n)lantern(ctx,k,u,w-.34,v,.219,j%3===0?0xff5632:0xffce77)
  }
 }
 for(let a of [21,28,35,42,49,53.6,60.4,65,72,79,86]){
  for(let b of [60.46,69.55])k.rod(beam,a,H+2.37,b,.079,4.833);
  festoon(a,60.46,4.79,a,69.55,4.79,8)
 }
 for(let [x,z]of [[34,82],[43,89],[77,89],[85,72],[65,60.46],[49,60.46]]){
  k.rod(beam,x,H+2.47,z,.108,4.94,'wood');festoon(57,75,7.24,x,z,4.92,16)
 }
 m.finish();k.finish()
}
export function coast(ctx){
 crossing(ctx);castle(ctx);temple(ctx);market(ctx);
 let k=ctx.zone(60,15,197);
 road(k,[[12,4],[54,4],[88,4],[102,-23],[102,-41]],3.37);
 road(k,[[52,4],[39,-5],[38,-18]],2.6);
 road(k,[[65,-18],[78,-29],[102,-33]],2.56);
 road(k,[[9,65],[57,65],[89,65],[89,37]],5.5,true);
 road(k,[[57,65],[57,71]],3.2);road(k,[[57,79],[55,90]],3.2);
 for(let [a,b]of [[22,8],[31,1],[43,8],[57,1],[63,8],[72,0],[82,8],[93,-14],[104,-27],[63,-35],[46,53],[29,46],[24,77],[68,83],[35,87],[87,72],[100,36],[105,56]]){
  tree(k,a,land(a,b),b,1.41+.19*sin(a),a%5===1?'maple':'sakura');
  if(a%2)shrubs(k,a,land(a,b),b,1.86)
 }
 for(let z of [-37,-31,-25,-19,-13,-7])for(let s of [-1,1]){
  let a=102+(z+23>0?-.52*(z+23):0)+s*2.914;
  toro(ctx,k,a,land(a,z),z,1.19)
 }
 k.finish()
}
