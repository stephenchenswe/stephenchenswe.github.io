import {spur,world as snowAnchor} from '../alpine/plan.js';
import {toWorld as gardenAnchor} from './plan.js';
// Positions along the pool normal, in metres. The foot targets and the deck share the same profile.
const {min,max,PI,hypot,sin,cos,atan2}=Math;
// Insert an unhurried test of the water between stepping on the coping and transferring weight.
const toeDelay=2.75,stepTime=3.95/9,probeStart=6.74+stepTime*3,probeLength=stepTime+toeDelay;
const settleTime=.886,arcTime=1.49,reachTime=probeStart+probeLength,arcStart=reachTime+settleTime;
const arcEnd=arcStart+arcTime,finishSteps=arcEnd+5*stepTime,entryTime=finishSteps+1.73;
export const railOffset=.434;
const sat=x=>max(0,min(x,1)),smooth=x=>(x=sat(x),x*x*(3-2*x));
const mix=(a,b,t)=>a+(b-a)*t;
const bump=(t,a,b,c,d)=>smooth((t-a)/(b-a))*(1-smooth((t-c)/(d-c)));
const angle=(a,b,t)=>a+atan2(sin(b-a),cos(b-a))*t;
export const rail=d=>1.07-.16*d-.212*max(0,d-.35);
export function fittings(k,a,h,b,deck){
 const x=a+.275,z=b+.62;
 // Open staves leave space for the dipper below the surface.
 k.rod(0xac673b,x,h+deck+.019,z,.166,.038,'wood');
 for(let j=0;j<24;j++){
  let a=j*PI/12;k.box(j%2?0xb27143:0xc67f4b,x+.165*sin(a),h+deck+.203,z+.165*cos(a),.045,.4,.016,'wood',a)
 }
 k.rod(0x75cadd,x,h+deck+.396,z,.155,.007);
 for(let y of [.045,.347])k.rod(0xc09855,x,h+deck+y,z,.169,.02,'metal');
 // Tread, submerged bench and a short grab rail, kept clear of the seated legs.
 for(const [d,y,depth] of [[.45,.025,.5],[1.424,-.185,1.47]]){
  k.box(0x9d6539,a,h+y-.114,b-d,1.72,.12,depth,'wood');
  const n=Math.ceil(depth/.147);
  for(let i=0;i<n;i++)k.box(0xd99d5d,a,h+y-.032,b-d+depth*((i+.5)/n-.5),1.72,.064,depth/n-.008,'wood')
 }
 for(let i of [-1,1])k.box(0x975934,a+i*.68,h-.57,b-1.426,.104,.59,1.29,'wood');
 let prev;
 for(const d of [-.68,.35,1.45]){
  const height=rail(d),p=[a-railOffset,h+height,b-d];
  k.rod(0xb08953,a-railOffset,h+(height-.18)/2,b-d,.026,height+.18,'metal');
  if(prev)k.span(0xbc985a,prev,p,.032,'metal');prev=p
 }
}
export function startBath(w,alpine,h){
 const [x,z]=alpine?snowAnchor(12,-70-spur):gardenAnchor(102,-43),deck=alpine?0:.19;
 const len=hypot(x-1.07-w.x,z-w.z),approach=max(.85,len/.99);
 const from={x:w.x,y:w.y,z:w.z,face:w.face,az:w.az,pitch:w.pitch,dist:w.dist};
 w.bathMotion={from,alpine,h,x,z,deck,begin:w.time,approach,finish:approach+entryTime,last:w.time,relax:0};
 w.bathStyle=0;w.first=false;w.bathStart=approach+entryTime;w.started=w.time+w.bathStart;
 animateBath(w)
}
// Finish a throw before moving to the handrail or changing to a relaxed pose.
export function bathKey(w,k){
 const m=w.bathMotion;if(!m?.ready||m.exit)return;
 const q=m.clock%4.8;
 if(k==='E'){
  if(w.bathStyle===0&&q>.08&&q<2.95)m.leaving=true;
  else standBath(w);
 }else if(!m.leaving){
  if(k==='Q'&&!w.bathStyle){
   if(q>.08&&q<2.95)m.settle=!m.settle;
   else w.bathStyle=1
  }else if(k==='Space'||k==='Q'){
   m.settle=false;
   if(w.bathStyle||q>2.95){w.bathStyle=0;w.started=w.time;m.clock=0}
  }
 }
}
function standBath(w){
 const m=w.bathMotion;
 if(m?.ready&&!m.exit){m.returnView={az:w.az,dist:w.dist,pitch:w.pitch};m.exit=w.time;m.ready=false;w.bathStyle=0}
}
export function animateBath(w){
 const m=w.bathMotion,{x,z,h,deck,approach,from}=m;
 const q=(w.time-w.started)%4.8;
 if(m.ready&&q>=2.95){
  if(m.leaving)standBath(w);
  else if(m.settle){w.bathStyle=1;m.settle=false}
 }
 const age=w.time-m.begin,dt=w.time-m.last;m.last=w.time;
 if(m.exit!=null)return exitBath(w,m,dt);
 const t=age;
 const p=t-approach;
 const test=sat((p-probeStart)/probeLength);
 const r=p-toeDelay*test;
 const load=smooth((p-reachTime)/settleTime),arc=sat((p-arcStart)/arcTime);
 const sweep=sin(PI*arc)**2;
 const reach=(a,b)=>smooth((test-a)/(b-a));
 // Hold ankle extension through the descent. Settle the heel only after toe contact.
 const heel=smooth((p-reachTime-.068)/.54);
 const point=reach(.12,.51)*(1-heel),weight=reach(.31,.63)*(1-reach(.76,1));
 const toeContact=p-probeStart-probeLength*.587;
 const walk=smooth(t/approach);
 const squat=bump(p,0,1.27,5.49,6.69),take=bump(p,.51,1.74,5.05,5.73);
 const fill=bump(p,1.8,2.11,2.25,2.63),raise=bump(p,2.37,3.29,4.14,5.03);
 const pour=bump(p,3.32,3.73,4.09,4.54);
 const marks=[[-1.07,deck],[-.62,deck],[-.385,deck],[0,m.alpine?.24:.29],[.423,.025],[.824,-.185],[1.178,-.185],[1.55,-.185],[1.866,-.185],[1.866,-.185]];
 marks.splice(5,0,[.466,.025]);
 const count=marks.length-1;
 const phase=p<reachTime?sat((r-6.74)/3.95)*9:4+arc+min(5,max(0,(p-arcEnd)/stepTime));
 const i=min(count-1,Math.floor(phase)),f=phase-i;
 const feet=[1,-1].map(s=>{
  if(i===4&&s<0)return [.423+.078*point,.025+.064*point+.0078*sin(heel*PI)**2,0];
  if(i===4&&s>0){
   // The lead leg is loaded before the trailing knee opens to the outside.
   const y0=marks[3][1],lift=smooth(arc/.34),down=smooth((arc-.38)/.62);
   const y=mix(y0+.202*lift,.025,down);
   return [.466*smooth((arc-.11)/.72),y,sweep]
  }
  if(i===3&&s<0){
   const z=mix(-.385,.373,reach(.099,.523))-.012*bump(test,.622,.702,.733,.874)+.128*reach(.783,1);
   const air=mix(deck,.477,reach(0,.301));
   // Touch with the ball of the toes, lift just clear, then lower onto the submerged tread.
   const toe=mix(air,.178,reach(.325,.62))+.028*bump(test,.625,.697,.726,.795);
   return [z,mix(toe,.089,reach(.773,1)),0]
  }
  const swing=(i%2===0)===(s===1),u=swing?smooth(f):0,up=swing?sin(f*PI):0;
  const A=marks[swing?max(0,i-1):i],B=marks[i+1];
  return [mix(A[0],B[0],u),mix(A[1],B[1],u)+up*(i>=1&&i<5?.222:.117),up]
 });
 const sit=smooth((p-finishSteps)/1.73),carry=smooth(phase*2)*smooth((count-phase)*2);
 const transfer=load*(1-smooth(arc)),firm=load*(1-smooth((phase-5)/.55));
 const d=(feet[0][0]+feet[1][0])/2-.113*squat+.202*sit-.131*weight+.134*transfer;
 const baseY=(feet[0][1]+feet[1][1])/2+1.083-.607*squat-.209*carry+.045*weight;
 const y=mix(mix(baseY,.926-.042*sweep,firm),-.036,sit);
 const walkBlend=sin(PI*walk),stride=walkBlend*sin(t*6.81);
 w.x=mix(from.x,x+d,walk);w.z=mix(from.z,z+.037*firm,walk);
 w.y=mix(from.y,h,walk);w.bathSag=mix(1.083,y,walk);
 w.face=angle(angle(from.face,atan2(x-1.07-from.x,z-from.z),smooth(t*3)),PI/2,smooth((walk-.51)*2.05));w.course=w.face;
 const view=smooth(t/(approach+.76)),near=smooth((r-9.4)/3.02);
 if(!m.cameraReady){
  w.az=angle(from.az,.516+.415*firm,view);w.pitch=mix(from.pitch,.164+.112*weight+.166*firm,view);w.dist=mix(from.dist,2.94-.71*near-.45*weight,view);
  if(near===1)m.cameraReady=true
 }
 if(m.alpine){w.seat=w.bathSag;w.seated=sit;w.aim8=w.bathSag+.23}
 m.ready=age>=m.finish;
 m.relax=sat(m.relax+(w.bathStyle?1:-1)*dt*1.65);
 Object.assign(m,{point,weight,probe:max(reach(0,.182)*(1-reach(.855,1)),firm*.61),firm,sweep,arc,toeContact,test,squat,take,fill,raise,pour,feet,sit,carry,d,y,stride,phase,r,grip:bump(phase,.98,2.32,count-3.6,count-2.24),clock:max(0,w.time-w.started)});
 return false
}
// A one-way exit. Rise, pivot on the bench, transfer to the rim, then dry off on the deck.
function exitBath(w,m,dt){
 const {x,z,h,from,deck,approach,returnView}=m;
 const t=w.time-m.exit,S=(a,b)=>smooth((t-a)/(b-a)),pulse=(a,b,c,d)=>bump(t,a,b,c,d);
 const stand=S(.24,1.98),sit=1-stand,pivot=.48*S(1.97,2.97)+.52*S(2.81,3.97);
 const rim=m.alpine?.24:.29;
 const steps=[
  [4,4.51,1.612,-.185],[4.51,5.02,1.327,-.185],[5.02,5.53,1.071,-.185],
  [5.53,6.04,.857,-.185],[6.04,6.59,.584,.025],[6.59,7.13,.403,.025],
  [7.23,8.94,.008,rim+.002],[10.17,11.62,-.016,rim],[11.83,12.47,-.414,deck],
  [12.47,13.08,-.716,deck],[13.08,13.68,-1.07,deck],[13.68,14.25,-1.07,deck]
 ];
 const tilt=S(7.55,8.44)*(1-S(9.01,9.57));
 const feet=[[1.866,-.185,0],[1.866,-.185,0]];
 let phase=0;
 for(let i=0;i<steps.length;i++){
  const [a,b,end,ground]=steps[i];if(t<a)break;
  const side=i%2,start=feet[side],f=sat((t-a)/(b-a)),u=smooth(f),up=sin(PI*f)**2;
  let p=mix(start[0],end,u),base=mix(start[1],ground,u)+up*(i===4||i===5||i===8||i===9?.24:.132);
  if(i===6){
   // Draw the heel up beside the other calf, bring the knee around and touch the rim with the left toes.
   p=mix(start[0],end,smooth((f-.19)/.66))+.064*sin(PI*sat(f/.53))**2;
   base=mix(mix(start[1],rim+.204,smooth(f/.445)),ground,smooth((f-.5)/.5))
  }
  if(i===7){
   p=mix(start[0],end,smooth((f-.09)/.82));
   base=mix(mix(start[1],rim+.184,smooth(f/.4)),rim,smooth((f-.56)/.44))
  }
  feet[side]=[p,base,up];phase=i+f
 }
 if(t>=7.23&&t<12.47){
  feet[0][0]-=.048*tilt;feet[0][1]+=.064*tilt+.0112*sin(PI*tilt)**2;
  if(t<9.57)feet[0][2]*=.42
 }
 const spinL=pulse(1.91,2.28,2.49,2.94),spinR=pulse(2.76,3.16,3.42,3.97);
 feet[0][1]+=.065*spinL;feet[1][1]+=.065*spinR;
 const arc=sin(PI*S(7.17,8.88))**2,trail=sin(PI*sat((t-10.17)/1.45))**2,press=S(9.58,10.46),rise=pulse(7.06,7.58,10.46,11.6);
 const high=pulse(7.06,7.68,10.6,11.62),carry=pulse(3.9,4.68,13.46,14.24);
 const body=(feet[0][0]+feet[1][0])*.5;
 const d=mix(body,.406-.427*press,high)+.202*sit;
 const landing=.045+.86-.086*arc+(rim+.984-.905)*press;
 const level=(feet[0][1]+feet[1][1])*.5+1.083-.189*carry;
 const y=mix(-.036,mix(level,landing,high),stand);
 const towel=pulse(14.3,15.03,19.88,20.72);
 const left=pulse(15.13,15.78,16.8,17.53),right=pulse(17.48,18.1,19.15,19.87);
 const wipe=left-right,dab=.5-.5*cos(2*PI*(t-15.69)/1.16);
 const walk=S(20.78,20.78+approach),stride=sin(walk*PI)*sin((t-20.78)*6.81);
 w.x=mix(x+d,from.x,walk);w.z=mix(z-.015*arc+.017*trail,from.z,walk);
 w.y=mix(h,from.y,walk);w.bathSag=mix(y,1.083,walk);
 let heading=atan2(from.x-(x-1.07),from.z-z);
 w.face=angle(angle(PI/2-PI*pivot,heading,S(20.44,21.21)),from.face,smooth((walk-.42)/.58));
 w.course=w.face;
 const view=S(0,3.96);
 w.az=angle(angle(returnView.az,-.62,view),from.az,walk);
 w.dist=mix(mix(returnView.dist,3.17-.85*towel,view),from.dist,walk);
 w.pitch=mix(mix(returnView.pitch,.157+.134*high-.069*towel,view),from.pitch,walk);
 if(m.alpine){w.seat=w.bathSag;w.seated=sit;w.aim8=w.bathSag+.23}
 m.relax=sat(m.relax-dt*1.35);
 Object.assign(m,{t,feet,d,y,sit,stride,carry,phase,pivot,spinL,spinR,sweep:arc,arcOut:trail,exitPoint:tilt,press:rise*(1-press),
  probe:.69*high,towel,wipe,dab,gripOut:pulse(5.14,6.38,11.71,12.51),toeContact:-1});
 if(walk===1){
  Object.assign(w,from,{bathMotion:null,bathSag:null,course:from.face,wardrobeGlimmer:{start:w.time,alpine:m.alpine}});
  return true
 }
 return false
}
