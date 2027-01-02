import {furniture} from '../../voyage/layout.js';
import {T,v,seed} from '../craft.js';
const {PI,sin,cos,hypot,abs,min,max}=Math;
export const base=-9,peak=407,top=427,spur=1150,TAU=2*PI,world=(a,b)=>[300-b,600+a],local=(x,z)=>[z-600,300-x];
export const here8=w=>w.sky==null&&!w.drift&&(!!w.deep||w.x>=149&&w.x<1910&&w.z>283&&w.z<959);
export const cap=(x,l=0,h=1)=>min(h,max(l,x)),ease=x=>cap(x)**2*(3-2*cap(x));
export const height=l=>-52-48*(l-1);
export const suite=w=>w.penthouse&&here8(w)&&!w.deep;
export const shark=[177,112,15,8,base];
export const pools=[[72,99,32,19,base],[12,-75-spur,7,5,peak],[-14,-75-spur,7,5,peak],[286,110,38,16,base],[276,49,35,16,base],[153,43,19,10,base]];
export const inside=(a,b,[x,z,w,d],r=0)=>abs(a-x)<w+r&&abs(b-z)<d+r;
// Guideway and cars share a single physical path. The cable runs above the hangers.
export const transferHeight=106, hanger=5.65;
export const cabin=t=>{
 const u=ease(t);
 return [38+52*u,peak+.04-(peak+.04-transferHeight)*u-1.8*sin(PI*u),-63.6-spur+(91.6+spur)*u];
};
export const wheel=t=>[-160+33*sin(t),base+.065+33*(1-cos(t)),94];
export const rotation=(w,name)=>w.ride===name&&w.boarding?w.boarding.angle:(w[name+'Base']||0)+w.time*(name==='wheel'?.087:.37);
export const horse=t=>[-108+5.6*sin(t),base+1.34+.216*sin(3*t),110+5.6*cos(t)];
export function river(t){let a=t*TAU;return [72+(63+3*sin(5*a))*sin(a),base+.32,87+(45+3*sin(4*a))*cos(a)]}
// Project onto the same tessellated curve that is used to build the lazy river.
export const channel=Array.from({length:266},(_,i)=>river(i/265));
export function channelPoint(a,b){
 if(a< -3||a>147||b<28||b>148)return null;
 let d=100,rx,rz,nx,nz;
 for(let i=0;i<265;i++){
  const [x,,z]=channel[i],px=a-x,pz=b-z;
  if(abs(px)>12||abs(pz)>12)continue;
  const dx=channel[i+1][0]-x,dz=channel[i+1][2]-z,L=dx*dx+dz*dz;
  const t=cap((px*dx+pz*dz)/L),f=(px-t*dx)**2+(pz-t*dz)**2;
  if(f<d){d=f;rx=x+t*dx;rz=z+t*dz;nx=dz/Math.sqrt(L);nz=-dx/Math.sqrt(L)}
 }
 if(d>=100)return null;
 return {a:rx,b:rz,nx,nz,d:Math.sqrt(d),sign:(a-rx)*nx+(b-rz)*nz>0?1:-1}
}

function path(points){
 const curve=new T.CatmullRomCurve3(points.map(p=>v(...p)));curve.arcLengthDivisions=2048;
 return s=>curve.getPointAt(cap(s)).toArray()
}
// One meter per unit. Smooth shoulders feed a rolling, groomed fall line.
export function pisteY(x){
 const u=cap((x-289)/(77+spur)),h=base+(peak-base)*u;
 return h+Math.sin(u*TAU*3.2)*Math.sin(u*PI)**2*4.5
}
const knots=[[-25,-66],[-29,-46],[-76,-8],[-119,37],[-113,83],[-41,124],[49,158],[102,198],[102,239],[20,292],[-78,335],[-127,381],[-115,425],[-34,466],[75,515],[116,562],[103,609],[12,655],[-94,698],[-132,747],[-94,796],[22,840],[108,883],[127,930],[91,970],[2,1010],[-85,1051],[-92,1094],[-52,1138],[-21,1161],[-20,1190]];
const fallLine=path(knots.map(([a,b])=>[a,pisteY(300-b+spur),b-spur]));
export function snowLine(t){const [x,,z]=fallLine(t);return [x,pisteY(300-z),z]}
export const beats=[.096,.221,.336,.457,.568,.681,.794,.913];
export function trick(t){let i=beats.findIndex(x=>abs(x-t)<=.012);let f=i<0?0:cap((t-beats[i]+.012)/.024);
 return {i,f,jump:i<0?0:[2.9,3.7,4.85,3.1,5.61,3.81,4.32,3.74][i]*4*f*(1-f)}
}
export function ski(t){let p=snowLine(t);p[1]+=trick(t).jump;return p}
let helix=[[121,base+19.23,61.42],[121,base+19.16,59.37],[119.73,base+19.045,58.47],[117.26,base+18.87,57.79]];
for(let i=0;i<=108;i++){
 let a=i/108*TAU*3+.51;
 helix.push([108.07+9.65*cos(a),base+18.6-i/108*14.46,60-11*sin(a)])
}
helix.push([118.25,base+3.86,50.06],[129,base+3.65,53],[128,base+3.4,66],[113,base+3.2,80],[103,base+1.09,86],[97,base+.31,91],[91,base+.31,94]);
export const slide=path(helix);
export const mazeX=-63,mazeZ=85,cell=2.6;
export const maze=Array.from({length:15},()=>Array(15).fill(1)),cellAt=(i,j)=>[mazeX+(i-7)*cell,mazeZ+(j-7)*cell];
const dirs=[[0,-1],[1,0],[0,1],[-1,0]],rng=seed(1672);
function dig(i,j){
 maze[j][i]=0;
 for(let [x,z] of dirs.map(d=>[rng(),d]).sort(([a],[b])=>a-b).map(o=>o[1])){
  let a=i+2*x,b=j+2*z;
  if(a>0&&b>0&&a<14&&b<14&&maze[b][a]){maze[j+z][i+x]=0;dig(a,b)}
 }
}
dig(1,13);maze[14][1]=maze[0][13]=0;
export const inMaze=(a,b)=>inside(a,b,[mazeX,mazeZ,19.55,19.55]);
export function route(a,b){
 let i=cap(Math.round((a-mazeX)/cell)+7,0,14),j=cap(Math.round((b-mazeZ)/cell)+7,0,14);
 if(!inMaze(a,b)){i=1;j=14}
 const seen=new Set(),q=[[i,j,[]]];
 while(q.length){
  const [x,z,r]=q.shift(),key=z*15+x;if(seen.has(key))continue;seen.add(key);
  let next=[...r,cellAt(x,z)];if(x===13&&z===0)return [...next,cellAt(13,-1.5)];
  for(let [u,v]of dirs)if(maze[z+v]?.[x+u]===0)q.push([x+u,z+v,next])
 }
 return []
}
export const chutes=[
 {x:237,b:64,y:16,end:4,fn:path([[237,16,62.35],[237,15.97,59.32],[230,15,57],[229,14,41],[237,13,29],[257,12,24],[274,11,30],[272,9,45],[260,8,51],[251,6,45],[258,5,38],[269,4,46],[271,2,51],[276,.34,56]])},
 {x:316,b:62,y:16,end:4,fn:path([[316,16,60.35],[316,15.97,57.32],[323,15,56],[324,13,36],[304,12,23],[285,11,26],[277,10,42],[290,9,56],[303,7,44],[294,5,36],[286,4,41],[288,2,53],[283,.34,58]])},
 {x:147,b:23,y:9,end:5,fn:path([[147,9,24.82],[147,8.84,26.4],[147,8,27],[147,5,30],[147,1,35],[147,.34,43]])},
 {x:154,b:23,y:9,end:5,fn:path([[154,9,24.82],[154,8.84,26.4],[154,8,27],[154,5,30],[154,1,35],[154,.34,43]])},
 {x:161,b:23,y:9,end:5,fn:path([[161,9,24.82],[161,8.84,26.4],[161,8,27],[161,5,30],[161,1,35],[161,.34,43]])}
];
export function flumeAt(w,s){if(!w.flume)return slide(s);let p=chutes[w.flume-1].fn(s);p[1]+=base;return p}
// All tops are measured from the visible water surface, not from the promenade.
export const boards=[
 [1,85,true,'1 m Springboard'],[3,89,true,'3 m Springboard'],[3,93,false,'3 m Practice Platform'],
 [5,97,false,'5 m Platform'],[7.5,101,false,'7.5 m Platform'],[10,105,false,'10 m Platform']
].map(([h,z,spring,label],i)=>{
 const n=Math.ceil((h+.125)/.188),run=.325;
 return {h,z,spring,label,n,run,rise:(h+.125)/n,x:38-n*run,end:44.2+(i%2)*.55}
});
export const boardAt=(a,b)=>boards.findIndex(o=>a>=o.x&&a<=o.end+.15&&abs(b-o.z)<(o.spring&&a>40?.65:1.32));
export const diving=(a,b)=>boardAt(a,b)>=0;
export const runs=[
 [121,99,96,.375,1],[237,90,80,.325,1],[316,88,80,.325,1],[127,23,45,.375,0]
];
export const tower=(a,b)=>abs(a-121)<1.83&&b>60&&b<99;
export function level(a,b,y){
 for(let {x,b:z,y:h} of chutes.slice(0,2))if(abs(a-x)<1.68&&b>=z-1.9&&b<z+26)return base+min(80,Math.ceil((z+26-b)/.325))*.20;
 if(a>127&&a<163&&abs(b-23)<1.57)return base+min(45,Math.ceil((a-127)/.375))*.2;
 if(tower(a,b))return base+min(96,Math.ceil((99-b)/.375))*.2;
 const o=boards[boardAt(a,b)];if(o)return base+min(o.n,Math.ceil((a-o.x)/o.run))*o.rise;
 return y
}
export function underPath(a,b){
 const d=(x,z)=>hypot(x-a,z-b);
 return (abs(a)<4.51&&abs(b)<178)||(abs(b)<4.51&&abs(a)<266)||d(0,0)<25||d(0,152)<23||d(0,-155)<25||d(-244,0)<22||d(244,0)<24||d(-112,0)<19||d(112,0)<19
}
export function walkable(w,a,b){
 if(w.deep)return underPath(a,b);
 if(a< -80&&b>30&&b<80&&furniture.some(e=>abs(e.a-a)<e.w*.5+.25&&abs(e.b-b)<e.d*.5+.25))return false;
 if(w.pool8)return inside(a,b,pools[w.pool8-1],-.64);
 const physical=b;if(b< -spur)b+=spur;else if(b<11.4)return false;
 if(suite(w))return abs(a)<6.57&&b> -97.54&&b< -85.57&&(b> -94.38||abs(a)>1.99);
 if(b< -94.38&&b> -98.4&&abs(a)<2.01)return false;
 if(b<11.4&&b> -66.07||b<= -66.07&&(abs(a)>97||b< -104))return false;
 if(b>142||a< -298||a>337)return false;
 if(inside(a,b,[90,34,1.7,1.54]))return false;
 if(inMaze(a,b)){
  let x=(a-mazeX)/cell+7,z=(b-mazeZ)/cell+7;
  for(let i of [-.08,.08])for(let j of [-.08,.08])if(maze[Math.round(z+j)]?.[Math.round(x+i)])return false
 }
 for(let p of pools)if(inside(a,physical,p,.12)&&!diving(a,b))return false;
 if(abs(a)<24&&b< -82.5&&(abs(a)>22.28||b< -100.1||abs(b+83)<.4&&abs(a)>2.4))return false;
 if(inside(a,b,[-70,-87,20,16])||inside(a,b,[177,112,15,8]))return false;
 if(inside(a,b,[-103,49,15,11])&&(abs(a+103)>14.12||b<38.85||b>59.1&&abs(a+103)>2.55))return false;
 if(hypot(a+108,b-110)<6.75||inside(a,b,[-160,94,6.6,1.65]))return false;
 if(inside(a,b,[-252,56,22,19])&&(abs(a+252)>21.14||b<38.12||b>74.02&&abs(a+252)>3.11))return false;
 if(inside(a,b,[190,75,21,8])&&abs(a-190)>5.68)return false;
 return true
}
// Each camera stop owns its local source views. The study viewer never replaces the 3D controls.
export const places=[
 ['Summit Suite',0,-90,0,'room','8'],
 ['Hotel Lobby',0,-87,0,'hotel','M85226 M85302'],
 ['Hot Springs',12,-68.5,PI,'spa','M85226'],
 ['Panorama Pool',-14,-68.5,PI,'hpool','M85302'],
 ['Alpine Dining',-10,-88,PI,'eat','M85226'],
 ['Castle Overlook',-54,-71,-2.45,'vista','M85345 M85156'],
 ['Ski Rental',-25,-68.2,0,'ski','M85211 M85237 M85254 M85324 M85354'],
 ['Upper Gondola',38,-68,0,'down','M85218 M85245 M85336'],
 ['Lower Gondola',90,37,PI,'up','M85245 M85336'],
 ['Ferris Wheel',-160,98,PI,'wheel','B90018 B90041 B90101 B90134'],
 ['Carousel',-108,118,PI,'horse','B90030 B90005 B90050'],
 ['Park Castle',-103,63,PI,'castle','B90000 B90114'],
 ['Hedge Maze',-78.6,106.6,PI,'maze','B85953'],
 ['Ocean Pier',-165,119,0,'vista','B90041 B85953 B90134'],
 ['Infinity Pool',72,120.7,PI,'swim','A85733 A85748 A85844'],
 ['Tube Slide',121,101,PI,'stair','A85742 A85900 A85725'],
 ['Lazy River',72,133.4,PI,'drift','A85757 A85908 A85921'],
 ['Diving Tower',18,95,PI/2,'board','A85804 A85853'],
 ['Lagoon',51,58,0,'vista','A85914 A85815 A85733'],
 ['Aquarium',190,86,PI,'entry','C90332 C90238'],
 ['Shark Pool',177,101,0,'vista','A85825'],
 ['Glass Arcade',0,151,PI,'exit','C90238 C90332'],
 ['Ocean Tunnel',0,79,PI,'vista','C90222 C90255 C90337'],
 ['Reef Rotunda',0,10,PI,'lift','C90227 C90249 C90311 C90411'],
 ['Jellyfish',-112,4,PI,'vista','C90306 C90322'],
 ['Panorama Lounge',-244,4,PI,'lounge','C90233'],
 ['Ocean Dining',244,4,PI,'dine','C90353 C90401'],
 ['Turtle Dome',0,-145,PI,'vista','C90311 C90249 C90411'],
 ['Manta Gallery',112,4,PI,'vista','C90222 C90337'],
 ['Fireworks Castle',-252,79,PI,'palace','B90041 B90000 B90005'],
 ['Royal Esplanade',-254,102,0,'vista','B90050 B85953 B90114'],
 ['Tropical Falls',276,68,PI,'falls','A85853 A85725 A85914'],
 ['Sunset Pool',286,128,PI,'sunset','A85844 A85748'],
 ['Coral Slide',237,92,PI,'stair','A85853 A85804'],
 ['Blue Slide',316,90,PI,'stair','A85725 A85900'],
 ['Racing Flumes',125,23,PI/2,'board','A85725 A85804'],
 ['Splash Basin',147,55,PI,'splash','A85733 A85921'],
 ['Skyline Gardens',-196,24,0,'vista','B90101 B90018'],
 ['Ocean Terrace',327,97,0,'vista','A85748 A85908']
];
for(let i=0;i<8;++i)places[i][2]-=spur;
export const poses=['S85445','S85455','S85506','S85513','S85522','S85534','S85543','S85556','S85605','S85617','S85627','S85634'];
export function station(w,id,l=1){
 let [,a,b,yaw]=places[id],[x,z]=world(a,b),deep=id>=21&&id<=28?l:0;
 Object.assign(w,{x,z,y:deep?height(l):id===0?top:id<8?peak:base,face:yaw-PI/2,az:yaw+PI/2,course:yaw-PI/2,deep,
  penthouse:id===0,first:false,dist:id===0?6.75:4.16,pitch:id===9?-.26:id===0?-.061:.12,panorama:true,map:false,mode:'walk',soaking:false,pool8:0,atelier4:false,atelier8:true,rest:null,
  emote:-1,mark:-1,jump:0,vy:0,slope:0,depth:0,bank:0,speed:0,stride:0,transfer:null,game:null,booked:false,auto8:false,flume:0,
  boarding:null,flight:null,climb:null,express:null,leaveWater:false,standing:false,ride:null,rideTime:0,lean:0,spin:0,tilt:0,seat:0,waitBath:false,covered:false})
}
