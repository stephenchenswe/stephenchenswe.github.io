// Right-handed game space uses meters, Y up. Blender space is (x, -z, y).
export const ascent={a:-10.6,start:27.4,rise:.18,run:.32,gap:1.2,span:5.4,n:20,flights:7};
export const stairs=[];
for(let j=0;j<7;j++){
 const b=27.4+j*7.6;
 for(let i=0;i<20;i++)stairs.push([-10.6,-b-(i+.5)*.32,5.4,.32,(j*20+i+1)*.18]);
 if(j<6)stairs.push([-10.6,-b-7,5.4,1.2,(j+1)*3.6])
}
export function riseAt(a,b){
 if(Math.abs(a+10.6)>2.7||b> -27.4||b< -79.4)return null;
 const t=-b-27.4,j=Math.min(6,Math.floor(t/7.6));
 return .18*(j*20+Math.min(20,Math.floor((t-j*7.6)/.32)+1))
}
export const rooms=[
 {title:'Crown Gallery',a:-252,b:56,w:42,d:36,side:16.5,wall:20.8,rows:[-10,-2,6,12],throne:-15.5},
 {title:'Star Gallery',a:-103,b:49,w:28,d:20,side:11.6,wall:13.8,rows:[-6,0,6],throne:-8}
];
export const exhibits=rooms.flatMap((r,i)=>[-1,1].flatMap(s=>r.rows.map((v,j)=>({
 a:r.a+s*r.side,b:r.b+v,w:2.45,d:3.36,h:i===0?2.46:2.94,type:i,side:s,order:j
}))));
export const poolsJapan=[[102,-50,10,7,-10.525,4.1],[52,-18,13,7.9,-10.666,4.1],[-48,-2,4.64,3.91,-10.666,4.1]];
export const depths=[5,4.1,4.1,4.1,4.1,4.1];
export const docks=[[-31,74.8,0,-31,72.14],[-36.5,77,0,-36.5,74.4],[17.5,131,Math.PI,17.5,133.6]];
export const margin={up:[1.03,1.02],down:[1.03,1.02],elevator:[1.03,.54],wheel:[.84,.46]};

// Floor clearance envelopes for the reading tables and banquets, including chairs.
export const tables=rooms.flatMap((r,i)=>[-1,1].flatMap(s=>(i?[0]:[-5.25,4.35]).map(z=>({
 a:r.a+s*(i?5.85:7.65),b:r.b+z,w:3.03,d:i?4.46:5.6,h:1.24,type:i,side:s
}))));
export const furniture=[...tables,...exhibits,...rooms.flatMap((r,i)=>[-1,1].flatMap(s=>(i?[-7,-3,1,5,9]:[-14,-9,-4,1,6,11,16]).map(z=>({
 a:r.a+s*(i?9.21:12),b:r.b+z,w:i?.93:1.21,d:i?.93:1.21
}))))];

export const beacons=docks.flatMap(([x,z,yaw,u,v])=>[-1,1].flatMap(s=>[.84,4.71].map(d=>[x+s*.846,v-d*Math.cos(yaw),.53])));
