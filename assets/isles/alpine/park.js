import {gallery} from "../../voyage/gallery.js";
import {T,v,mesh,group,seed,Kit,spire,column,arch,cupola} from '../craft.js';
import {base as H,maze,cellAt,cell,TAU,wheel,horse,rotation} from './plan.js';
import {brass,ivory,aqua,coral,gold,navy,wood,chair,cord,palm,table,trim,lamp8,pipe,sign} from './build.js';
import {hanabi} from '../sakura/season.js';
const {PI,cos,sin,abs}=Math;
function ferris(ctx){
 // Cantilever the glass pods toward the bay. All tension spokes stay behind the cabin envelope.
 const cy=H+35.94,k=ctx.zone(-160,94,Infinity),ring=group(ctx.parent,-160,cy,89.3),p=new Kit(ring,ctx.m);
 ring.name='Observation wheel · rear rim';
 for(let s of [-1,1]){
  for(let j of [-1,1]){
   const foot=[-160+s*20,H,84+j*3.46];
   k.span(ivory,foot,[-160,cy,87.98],.528,'metal');k.rod(brass,foot[0],H+.45,foot[2],1.03,.91,'metal')
  }
  p.ball(gold,0,0,s*.71,2.28,'gem',2.28,.337);
  for(let r of [4,29.2,33]){
   for(let j=0;j<120;j++){
    const a=j*TAU/120,b=a+TAU/120;
    p.span(r===33?ivory:gold,[r*sin(a),-r*cos(a),s*.59],[r*sin(b),-r*cos(b),s*.59],r===33?.128:.062,'metal');
    p.add('lightbulb','fest',j%3===0?aqua:gold,r*sin(a),-r*cos(a),s*.68,.141,.141,.141)
   }
  }
 }
 k.span(navy,[-160,cy,86],[-160,cy,90],.73,'metal');
 for(let i=0;i<24;i++){
  let a=i*TAU/24,b=a+TAU/24;
  for(let s of [-1,1]){
   p.span(ivory,[0,0,s*.59],[33*sin(a),-33*cos(a),s*.59],.041,'metal');
   p.span(gold,[29.2*sin(a),-29.2*cos(a),s*.59],[33*sin(b),-33*cos(b),-s*.59],.044,'metal');
   for(let j=1;j<16;j++)p.add('lightbulb','fest',i%2?0xffaf52:0xff7fa8,2*j*sin(a),-2*j*cos(a),s*.61,.076,.076,.076)
  }
  p.span(brass,[33*sin(a),-33*cos(a),-.74],[33*sin(a),-33*cos(a),4.7],.111,'metal');
  const g=group(ctx.parent),q=new Kit(g,ctx.m),doors=[],c=[0xb38750,0x539da9,0xddd3ad,0x7991bc][i%4];
  g.name='Crystal pod '+i;
  q.box(0xbdebf4,0,-.02,0,3.46,.12,2.91,'glass');
  q.box(0xa8d6ec,0,2.518,0,3.46,.083,2.91,'glass');
  q.box(navy,0,.427,-.187,2.19,.177,.486);q.box(0x448192,0,.693,-.468,2.19,.55,.093);
  q.box(gold,0,.314,-.187,2.16,.055,.42,'metal');
  for(let s of [-1,1]){
   q.box(0xaadbf1,s*1.695,1.26,0,.036,2.5,2.83,'glass');
   for(let h of [.043,2.485]){
    q.box(c,0,h,s*1.425,3.45,.044,.048,'metal');q.box(gold,s*1.693,h,0,.052,.036,2.84,'metal')
   }
   q.box(gold,s*.842,.161,-.187,.054,.307,.323,'metal');
   q.span(brass,[0,2.875,0],[s*1.52,2.53,0],.058,'metal');
   q.ball(0xffefb9,s*1.61,2.536,0,.086,'fest');
   const door=group(g),d=new Kit(door,ctx.m);
   d.box(0xb2e5f3,0,1.264,1.422,1.68,2.461,.027,'glass');d.finish(false);doors.push([door,s])
  }
  q.box(0xb3def0,0,1.267,-1.422,3.43,2.5,.034,'glass');
  q.ball(brass,0,2.872,0,.195,'metal');
  q.finish();
  ctx.ticks.push(w=>{
   g.position.set(...wheel(rotation(w,'wheel')+a));
   let open=w.ride==='wheel'&&w.index8===i?w.boarding.doors:0;
   for(let [door,s]of doors)door.position.x=s*(.84+.73*open)
  })
 }
 k.box(ivory,-160,H-.037,97,10,.188,3.12,'stone');
 for(let j=0;j<=26;j++)k.ball(gold,-164.6+j*.354,H+.069,95.66,.037,'fest');
 for(let s of [-1,1])k.rod(navy,-167+s*2.55,H+1.475,99,.059,2.95);
 sign(k.parent,'OBSERVATION WHEEL',-167,H+3.47,99,6.8,1.04);
 k.finish();p.finish();ctx.ticks.push(w=>ring.rotation.z=rotation(w,'wheel'))
}

function merry(ctx){
 const k=ctx.zone(-108,110,156);k.at(-108,H,110);
 k.rod(wood,0,.167,0,7.34,.34,'wood');k.rod(brass,0,3.44,0,1.33,6.88,'metal');
 k.rod(coral,0,5.38,0,7.6,1.032);k.cone(coral,0,7.51,0,8.25,3.35);k.ball(gold,0,9.34,0,.541,'fest');
 for(let i=0;i<20;i++){
  let a=i*TAU/20,b=a+TAU/20;
  k.span(gold,[0,9.08,0],[8.25*sin(a),5.88,8.25*cos(a)],.071,'metal');
  k.ball(i%2?ivory:gold,7.59*sin(a),5.43,7.59*cos(a),.64,'fest');
  cord(k,[7.51*sin(a),5.36,7.51*cos(a)],[7.51*sin(b),5.36,7.51*cos(b)],8,.53,0xffcf74,.079);
  for(let t=0;t<=18;t++){
    let f=t/18,q=a+f*(b-a),r=7.72-.12*sin(f*PI);
    k.ball(t%3?0xffe6a0:0xff9847,r*sin(q),5.88-1.073*sin(PI*f),r*cos(q),.088,'fest')
   }
   k.ball(gold,7.67*sin(a),5.97,7.67*cos(a),.172,'gem');
   for(let j=1;j<8;j++)k.ball(gold,j*sin(a),9.2-j*.398,j*cos(a),.078,'fest')
 }
 k.finish();
 const ride=group(ctx.parent);
 for(let i=0;i<10;i++){
  const o=group(ride),p=new Kit(o,ctx.m),color=[ivory,0x824833,0xe1b674,0xffffff][i%4];
  o.name="Carousel horse "+i;
  p.rod(gold,.694,1.375,0,.033,4.88,'metal');p.ball(color,0,0,0,.81,'solid',.393,.284);
  p.ball(coral,-.042,.305,0,.417,'solid',.13,.322);
  p.span(brass,[.456,.66,-.24],[.456,.66,.24],.037,'metal');
  for(let s of [-1,1]){
   p.span(wood,[.82,.519,.133*s],[.456,.66,.17*s],.018);
   p.span(gold,[-.11,.371,.29*s],[.193,-.067,.451*s],.019,'metal');
   p.box(gold,.152,-.079,.451*s,.239,.041,.133,'metal')
  }
  p.span(color,[.414,0,0],[.655,.584,0],.176);
  p.ball(color,.791,.547,0,.295,'solid',.194,.14);
  for(let j=0;j<7;j++)p.ball(wood,.533-j*.041,.651-j*.082,0,.113);
  for(let s of [-1,1]){
   p.cone(color,.723,.759,s*.081,.051,.177);
   p.ball(navy,.828,.584,s*.137,.041);
   for(let a of [-1,1]){
    let A=[a*.48,-.123,s*.14],B=[a*.71,-.389+s*.129,s*.187],D=[a*.64,-.805+s*.132,s*.195];
    p.span(color,A,B,.087);p.span(color,B,D,.059);p.ball(wood,...D,.098)
   }
  }
  p.span(wood,[-.63,.153,0],[-1.09,-.41,0],.114);
  p.finish();ctx.ticks.push(w=>{const a=rotation(w,'horse')+TAU*i/10;o.position.set(...horse(a));o.rotation.y=a})
 }
 ctx.ticks.push((w,a,b)=>ride.visible=Math.hypot(a+108,b-110)<172)
}
function palace(ctx){
 const k=ctx.zone(-103,49,Infinity);k.at(-103,H,49);
 for(let s of [-1,1]){
  k.box(ivory,s*14.6,5.94,0,.76,12.01,22,'stone');
  k.box(ivory,s*8.9,5.83,10.81,12.1,11.63,.61,'stone');
  column(k,s*3.09,0,11.36,.47,6.61);
  for(let d of [-1,1])spire(k,15*s,0,11*d,4.58,d===1?28:32,0x3163a3);
  spire(k,s*6,10,-3.66,4.53,26,0x3c75b0);
  for(let b=-7;b<10;b+=4){
   column(k,s*9.21,0,b,.443,11.56);
   k.box(0x507fc1,s*14.16,5.42,b,.15,6.23,2.97,'glass');
   k.box(0xe5b464,s*14.02,5.42,b,.074,6.25,.08,'metal');
   k.ball(0xffda99,s*9.21,3.11,b,.292,'warm')
  }
 }
 arch(k,0,5.98,11,3,.46,brass,'metal',24);
 k.box(ivory,0,10.63,10.81,6,3.33,.62,'stone');
 k.box(ivory,0,6,-11,29,12,.49,'stone');k.box(navy,0,12,0,31,.51,23);
 k.box(0xa5223b,0,.069,0,5,.103,21.5);
 k.box(0x27537d,0,3.3,-9.61,5,6.53,.85);k.box(gold,0,.51,-8,5.92,.995,3.11,'metal');
 spire(k,0,11.88,-1,6.71,36.28,navy);
 for(let y of [7,8.4,9.8]){k.hoop(gold,0,y,0,y-5);for(let i=0;i<24;i++)k.ball(0xffcd70,(y-5)*sin(i*TAU/24),y, (y-5)*cos(i*TAU/24),.151,'fest')}
 k.rod(gold,0,9.42,0,.083,5.22);gallery(k,1);
 k.finish()
}
export function park(ctx){
 ferris(ctx);merry(ctx);palace(ctx);
 let k=ctx.zone(-131,85,Infinity),r=seed(734);
 for(let j=0;j<15;j++)for(let i=0;i<15;i++){
  let [a,b]=cellAt(i,j);
  if(maze[j][i]){
   k.box(0x144635,a,H+1.178,b,cell,2.38,cell);k.box(0x347451,a,H+2.32,b,cell,.265,cell);
   for(let q=0;q<6;q++)k.add('leaf','solid',q%2?0x316944:0x458a53,a+r()*2-1,H+2.43,b+2*r()-1,.481,.26,.379);
  }else k.box(0xe7c792,a,H+.005,b,cell,.038,cell,'path')
 }
 for(let s of [-1,1])k.rod(navy,-78.6+s*1.8,H+1.327,104.45,.06,2.655);
 sign(k.parent,'HEDGE MAZE',-78.6,H+3.09,104.45,4.65,.87);
 for(let s of [-1,1])k.rod(gold,-78.6+s*1.51,H+1.61,104.349,.088,3.23);
 // A seaward promenade, roller-coaster rails, pavilions, balustrades and light strings.
 for(let j=0;j<21;j++){
  let x=-211+j*9,z=117+12*sin(j*.15);
  k.box(0xd2af84,x,H-.098,z,9.14,.31,9,'wood',0);
  lamp8(k,x-4.49,H,z+4);cord(k,[x-4.5,H+3.37,z+4],[x+4.5,H+3.37,117+12*sin((j+1)*.15)+4],18,.811);
  for(let n=0;n<6;n++)k.rod(ivory,x+n*1.5-4.45,H+.63,z+4.33,.062,1.28);
  k.box(ivory,x,H+1.26,z+4.3,9,.092,.115);
  if(j%4===0)palm(k,x,H,z-7.1,7.25);
  if(j%3===0){let a=x,b=z-10.5;
   k.rod(ivory,a,H+.317,b,3.31,.634);k.cone(j%2?coral:0x26878a,a,H+4.94,b,4.33,3.27);
   for(let q=0;q<10;q++){let t=q*TAU/10;k.rod(gold,a+3*cos(t),H+2,b+3*sin(t),.108,3.73);k.ball(gold,a+3.63*cos(t),H+3.63,b+3.63*sin(t),.206,'fest')}
  }
 }
 const track=t=>[-152+66*cos(t),H+17+9*cos(3*t)+4*cos(5*t),66+22*sin(t)+7*sin(2*t)];
 let rail=[],prev;
 for(let j=0;j<200;j++){
  let t=j*TAU/200,p=track(t);rail.push(p);
  if(!(j%4)){
   const [x,y,z]=p;for(let s of [-1,1])k.span(navy,[x+2.41*s,H,z],[x,y,z],.149,'metal');
  }
  k.span(ivory,[p[0],p[1]-.17,p[2]-.94],[p[0],p[1]-.17,p[2]+.94],.104,'metal')
 }
 for(let s of [-1,1])pipe(k.parent,rail.map(([x,y,z])=>[x,y,z+s*.83]),.15,new T.MeshStandardMaterial({color:coral}),true);
 for(let j=0;j<5;j++){
  const car=group(ctx.parent),p=new Kit(car,ctx.m);p.box(j%2?aqua:coral,0,.52,0,2.19,.88,1.87);p.box(gold,0,.626,0,2.22,.144,1.9,'fest');p.finish();
  ctx.ticks.push(w=>{const t=w.time*.19-j*.043,pt=track(t),q=track(t+.009);car.position.set(...pt);car.rotation.y=Math.atan2(pt[2]-q[2],q[0]-pt[0])})
 }
 for(let j=0;j<15;j++){
  let x=-210+10*j;
  if(x>-124)continue;
  k.box(j%2?0xecaf87:ivory,x,H+2.62,42,8.83,5.21,8.33,'stone');
  k.add('gable','roof',j%2?navy:coral,x,H+5.2,42,9.53,3.46,9.91);
  for(let s of [-1,1])k.box(gold,x+2*s,H+2.61,46.23,3,3.609,.094,'fest');
  cord(k,[x-4.3,H+4.96,46.71],[x+4.3,H+4.96,46.71])
 }
 k.finish();
 for(let v of [[-221,0,-16],[-100,6,-32],[76,0,-20]])hanabi(ctx,v)
}
