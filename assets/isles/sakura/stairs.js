// Parallel flights on contour terraces. Both lanes share every tread and landing.
const {PI,cos,sin,max,min,floor,abs,hypot}=Math;
export const top=25.2, shrineRise=top+1.44, rows=[72,72,71,70,71,72,72],gates=[],treads=[];
export function stairAt(x,z){
 if(x< -76.5||x> -14.5||z< -90.4||z> -21.6)return null;
 for(let j=0;j<7;j++){
  const b=-26-j*10,s=j%2?-1:1;
  if(x>=-67&&x<=-24&&abs(b-z)<=4.3){
    let d=s===1?x+67:-24-x;
    return (j*24+max(0,min(24,floor((d-1)/1.72)+1)))*.15
  }
  if(j<6&&s*(x-(s===1?-24:-67))>0&&abs(hypot(x-(s===1?-24:-67),z-b+5)-5)<4.32)return (j+1)*3.6
 }
 return null
}
for(let j=0;j<7;j++){
 const b=-26-10*j,s=j%2?-1:1,X=d=>s>0?-67+d:-24-d;
 for(let i=0;i<=24;i++){
  let a=i===0?0:1+(i-1)*1.72,c=i===24?43:1+i*1.72;
  treads.push([X((a+c)/2),b,(24*j+i)*.15,c-a,8.62,0])
 }
 for(let lane of [-1,1])for(let i=0;i<rows[j];i++){
  const x=X(1+41*(i+.5)/rows[j]),z=b+lane*2.07;
  gates.push({x,z,h:stairAt(x,z),j,lane,i,yaw:s*PI/2})
 }
 if(j<6)for(let i=0;i<54;i++){
  let a=(i+.5)*PI/54;
  treads.push([X(43)+5*s*sin(a),b-5+5*cos(a),3.6*(j+1),.563,8.62,s*a])
 }
}
export function shrineStep(x,z){
 if(abs(x+6)<5.6&&z<=-81.6&&z> -86.1)return top+.16*min(9,1+floor((-81.6-z)/.5));
 if(abs(x+6)<5.1&&z<=-104.0&&z> -109.5)return shrineRise+.16*min(8,1+floor((-104.0-z)/.375));
 return null
}
