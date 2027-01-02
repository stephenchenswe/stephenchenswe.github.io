// Gothic auditorium. X, Z are floor coordinates in meters relative to the vestibule.
const {abs,asin,cos,sin,PI,hypot}=Math;
export const hallSeats=[],hallX=-20,hallZ=6;
for(let row=0;row<7;row++){
 let r=6.42+1.91*row;
 for(let s of [-1,1])for(let j=0;j<4;j++){
  const x=s*(1.34+.95*j),a=asin(x/r),z=-24.95+r*cos(a);
  hallSeats.push({x:hallX+x,z:hallZ+z,h:.515,id:null,type:'lecture',yaw:PI+a,y:0,row,elevation:.064+.199*row})
 }
}
export function hallFloor(x,z){
 x-=hallX;z-=hallZ;
 if(abs(x)>5.7||z<-30.7||z>-.35)return null;
 const d=hypot(x,z+24.95);
 if(z>=-5.4)return .064+.199*Math.max(0,6-Math.floor((z+5.401)/.55));
 return .064+.199*Math.min(6,Math.max(0,Math.floor((d-5.46)/1.91)))
}
export function atFurniture(x,z){
 if(abs(x-hallX)>5.9||z< -21||z>5.85)return false;
 if(abs(x-hallX)<1.53&&abs(z+19.8)<.75)return true;
 return hallSeats.some(c=>{
  let dx=x-c.x,dz=z-c.z,a=c.yaw;
  return abs(dx*cos(a)-dz*sin(a))<.52&&abs(dx*sin(a)+dz*cos(a))<.4
 })
}
