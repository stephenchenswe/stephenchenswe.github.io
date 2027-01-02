import {T,group,mesh,Kit} from '../craft.js';
import {red,black,white,brass,pine,beam} from './house.js';
const {PI,sin,cos}=Math;
export function fan(k,x,y,z,s,col){
 for(let j=-5;j<=5;j++){
  let a=j*.216;
  k.span(beam,[x,y,z],[x+.46*s*sin(a),y+.46*s*cos(a),z],.008*s);
  k.box(j%2?col:white,x+.348*s*sin(a),y+.348*s*cos(a),z,.089*s,.216*s,.017*s,'solid',0,0,-a)
 }
}
export function dancer(ctx,x,y,z,ritual,variant=0,angle=0){
 let o=group(ctx.parent,x,y,z),k=new Kit(o,ctx.m),arms=[],skin=0xf7d4b9,hair=0x2b1e23;
 const fabric=ritual?0xfff5e8:[0x2b4580,0xab454b,0x527e88,0xefc796][variant%4],sash=ritual?red:variant%2?0xd7ad46:0xc83d35;
 k.add('taper','solid',ritual?0xbc281a:fabric,0,.514,0,.345,.936,.275);
 for(let i=-3;i<=3;i++)if(ritual)k.box(0x93261f,.071*i,.521,.214-.009*i*i,.022,.856,.021,'solid',0,0,-i*.018);
 k.ball(fabric,0,1.139,0,.226,'solid',.333,.169);
 for(let s of [-1,1]){
  k.box(white,s*.084,1.257,.129,.051,.366,.052,'solid',0,0,-s*.421);
  k.ball(black,s*.11,.05,.049,.082,'solid',.045,.141)
 }
 k.rod(sash,0,1,0,.231,.228);k.rod(brass,0,1,0,.238,.024);
 k.rod(skin,0,1.446,0,.074,.147);
 k.ball(skin,0,1.604,0,.144,'solid',.179,.143);
 k.ball(hair,0,1.661,-.048,.158,'solid',.171,.164);
 k.ball(hair,0,1.692,-.173,.098);
 for(let s of [-1,1]){
  k.ball(black,s*.066,1.614,.126,.022,'solid',.011,.011);
  k.ball(red,s*.132,1.714,.069,.041);
  k.ball(brass,s*.132,1.759,.055,.024)
 }
 k.ball(0xa02e1a,0,1.539,.133,.027,'solid',.008,.009);
 if(ritual){
  for(let j=-2;j<=2;j++)k.rod(brass,j*.036,1.843,.077,.013,.224-.037*abs(j));
  k.ball(hair,0,1.347,-.179,.107,'solid',.384,.089)
 }
 k.finish();
 for(let side of [-1,1]){
  let upper=group(o,side*.174,1.34,0),sleeve=group(upper,side*.228,0,0),q=new Kit(upper,ctx.m);
  q.span(fabric,[0,0,0],[side*.51,0,0],.106);q.ball(skin,side*.565,0,0,.067);q.finish();
  let p=new Kit(sleeve,ctx.m);p.box(fabric,0,-.218,0,.408,.57,.185);p.box(sash,0,-.48,0,.425,.033,.187);p.finish();
  if(side===1){
   let f=new Kit(upper,ctx.m);fan(f,.589,0,0,.93,ritual?brass:red);f.finish()
  }
  arms.push([upper,sleeve,side])
 }
 ctx.ticks.push((w,a,b)=>{
  o.visible=Math.hypot(a-x,b-z)<60&&(!ritual||w.hour>16.6||w.performanceUntil>w.time);
  if(!o.visible)return;
  let t=w.time*(ritual?1.42:3.07)+variant*.47;
  o.rotation.y=angle+(ritual?1.62*sin(t*.427):.31*cos(t));
  o.position.y=y+.022*sin(t*2);
  o.position.x=x+(ritual?.95:.19)*sin(t*.72);
  o.rotation.z=.047*sin(t);
  for(let [u,v,s]of arms){
   u.rotation.z=s*(.39+(ritual?.72:.949)*sin(t+s*.83));u.rotation.y=-s*(.4+.42*cos(t));
   v.rotation.z=-u.rotation.z*.82
  }
 })
}
const abs=Math.abs;
