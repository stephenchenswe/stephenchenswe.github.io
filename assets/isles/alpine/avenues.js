import {T,group,seed,Kit,mesh} from '../craft.js';
import {base as H,TAU,river} from './plan.js';
import {gold,brass,wood,ivory,aqua,coral,navy,palm,lamp8,cord} from './build.js';
const {sin,cos,hypot,abs,PI,atan2}=Math;
// Promenades follow the real shoreline. Each path terminates on an attraction forecourt.
export function avenues(ctx){
 const k=ctx.zone(0,75,Infinity),r=seed(8241);
 function way(a,b,x,z,w=6,y=.008,col=0xd4c3ac){
  let h=hypot(a-x,b-z),q=atan2(x-a,z-b),u=(x+a)/2,v=(z+b)/2;
  k.box(col,u,H+y-.086,v,w,.172,h+.24,'path',q);
  for(let s of [-1,1]){
   let d=s*(w/2-.24);k.box(ivory,u+d*cos(q),H+y-.028,v-d*sin(q),.148,.064,h+.2,'stone',q)
  }
 }
 function plaza(x,z,r,c=0xe8cfa7){
  for(let i=0;i<3;i++)k.rod([c,0xcfa478,ivory][i],x,H-.066+.007*i,z,r-i*.53,.182,'path')
 }
 function tropical(x,b,r,count){
  k.rod(0xbfa470,x,H+.125,b,r,.317,'stone');k.rod(0x365837,x,H+.308,b,r-.2,.088);
  for(let j=0;j<count;j++){
   let t=(j+.4)*TAU/count;palm(k,x+r*.56*sin(t),H+.3,b+r*.56*cos(t),5+3.2*sin(j*1.8+b)+r*.6)
  }
  for(let i=0;i<19;i++){
   let a=i*TAU/19,dx=x+sin(a)*r*.79,dz=b+cos(a)*r*.79;
   k.add('leaf','solid',i%3?0x2e8547:0x8ab94b,dx,H+.49,dz,r*.31,.7+rng(i),r*.239,a);
   for(let j=-1;j<=1;j++)k.add('lightbulb','solid',[0xda4048,0xffb72c,0xed7792][i%3],dx+j*.283,H+1.185+.377*sin(j+i),dz+.33*cos(j),.161,.196,.158)
  }
 }
 function rng(i){return .5+.367*cos(i*4.71)}
 function cabana(x,z,col){
  k.box(wood,x,H+.041,z,6.38,.171,5.61,'wood');
  k.add('roof','solid',col,x,H+4.17,z,3.91,2.31,3.44);
  k.box(ivory,x,H+3.043,z,7.424,.194,6.472);k.ball(gold,x,H+5.5,z,.21);
  for(let s of [-1,1]){
   for(let j of [-1,1]){
    k.rod(ivory,x+2.74*s,H+1.577,z+2.19*j,.126,3.16);
    k.rod(gold,x+2.74*s,H+1.26,z+2.19*j,.17,.145,'metal');
    k.box(ivory,x+2.48*s,H+1.997,z+2.19*j,.55,2.15,.26,'solid',0,0,-s*.2)
   }
   k.box(ivory,x+s*1.172,H+.427,z,1.78,.532,3.44);
   k.box(col,x+s*1.172,H+.717,z+.97,1.781,.065,.61);
   k.box(ivory,x+s*1.172,H+.837,z-1.16,1.433,.344,.724,'solid',0,.19)
  }
 }
 // West. The parade avenue connects both castle plazas, the maze, and the seaward pier.
 way(-290,81,-121,81,9);way(-103,57,-103,102,8,.013);way(-103,84,-86,84,7);
 way(-99,110,-1,110,6,.013);way(-108,60,-108,111,6,.008);
 way(-160,92,-160,126,7,.023);way(-160,79,-160,98,7,.018);
 way(-252,72,-252,108,8);way(-252,104,-202,118,7);
 way(-199,85,-199,119,6,.016);way(-212,49,-125,49,6);way(-199,48,-199,86,6,.011);
 way(-103,65,-22,46,5);way(-22,46,7,46);way(-21,37,-21,110,7,.016);
 way(-20,112,12,112,5,.02);
 for(let [x,z,a] of [[-160,100,8.2],[-108,110,10.32],[-104,66,8.23],[-199,81,8.41],[-22,46,7.98],[-20,109,7.66],[-48,59,5.64]])plaza(x,z,a);
 for(let [x,z] of [[-230,99],[-268,101],[-280,69],[-270,28],[-230,32],[-218,90],[-184,109],[-144,107],[-123,96],[-90,115],[-33,90],[-10,65],[-40,29],[-67,37],[-105,28],[-143,28],[-179,27],[-216,26]])tropical(x,z,3.26,2);
 for(let i=0;i<19;i++){
  let x=-284+9.1*i;
  if(abs(x+252)<15||abs(x+160)<9||abs(x+199)<4)continue;
  lamp8(k,x,H,86.7);
  if(i<5||i>10)k.box(0x257560,x,H+.423,88.7,8.83,.793,1.13)
 }
 for(let j=0;j<8;j++)cabana(-285+j*7.94,20,j%2?0xca5343:0x21557f);
 // East. Continuous paths run around the three slide towers, the falls and the aquarium.
 way(1,22,121,22,6,.009);way(89,22,89,43,5,.01);plaza(91,38,6.52);
 way(139,55,139,133,6);way(139,59,235,59,6,.016);
 way(136,93,169,93,6,.019);way(151,55,151,95,6,.013);
 way(139,128,225,128,6,.016);way(220,59,220,128,7,.013);
 way(220,91,331,91,5.3,.02);way(330,66,330,121,7,.023);
 way(276,66,276,93,6,.026);way(236,92,236,127,6,.023);
 way(235,128,304,128,5,.018);way(218,115,206,115,5);
 way(18,83,18,125,4);way(18,123,25,123,4);way(25,123,120,123,4,.016);
 way(121,100,121,122,4);way(71,120,71,130,4,.022);
 for(let [x,z,d] of [[220,91,6.47],[276,70,5.31],[141,93,6.06],[190,92,6.58],[236,94,4.27],[316,93,4.21],[121,104,4.65],[29,122,5.45]])plaza(x,z,d,0xcde3da);
 for(let [x,z] of [[201,101],[212,109],[211,38],[184,42],[189,23],[162,75],[150,105],[227,106],[227,79],[254,76],[301,76],[325,74],[249,137],[273,137],[295,137],[62,62],[47,62],[14,28],[40,70],[24,79],[109,111],[105,40]])tropical(x,z,3.14,2);
 for(let i=0;i<8;i++)cabana(174+i*7.83,31,i%2?0x259fab:ivory);
 for(let i=0;i<7;i++)cabana(246+i*9.83,81,i%2?0xd27435:0x247c8c);
 for(let [x,z]of [[160,125],[193,125],[206,125],[209,83],[155,84],[229,122],[228,94],[247,94],[261,94],[290,94],[304,94],[320,94],[309,123],[307,67],[260,67],[130,129]])lamp8(k,x,H,z);
 // Continuous stone aprons around the sunken pools. The centers stay open for swimmers.
 for(let [x,z,w,d]of [[72,99,32,19],[286,110,38,16],[276,49,35,16],[153,43,19,10],[177,112,15,8]]){
  for(let j of [-1,1]){
   k.box(0xe0d0b8,x,H-.04,z+j*(d+1.92),2*w+7.58,.124,3.79,'path');
   k.box(0xe0d0b8,x+j*(w+1.93),H-.043,z,3.81,.121,2*d,'path')
  }
 }
 // Riverbank foliage, interrupted at landings and paths.
 for(let i=0;i<130;i++){
  let [a,,b]=river(i/130),[x,,z]=river((i+.24)/130),theta=atan2(x-a,z-b);
  for(let s of [-1,1]){
   let u=a+s*4.45*cos(theta),v=b-s*4.45*sin(theta);
   if(v<50||v>124||abs(v-95)<4||abs(u-121)<5||u>132||abs(u-72)<34&&abs(v-99)<21||abs(u-90)<6||abs(u-25)<3||abs(v-123)<2)continue;
   k.add('leaf','solid',i%3?0x398254:0x82b348,u,H+.458,v,1+r()*.46,.76+r()*.71,1.74,theta);
   for(let j=0;j<3;j++)k.add('lightbulb','solid',i%2?0xef7745:0xffc045,u+r()-.5,H+1+r()*.42,v+r(),.163,.245,.16)
  }
 }
 k.finish()
}
