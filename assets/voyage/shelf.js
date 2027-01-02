export function seabed(y){
 const d=-14.25-y;
 if(d<=.04||d>=6.5)return y;
 const u=Math.min(1,(d-.04)/.77);
 return -14.25-d-(6.5-d)*.604*u*u*(3-2*u)
}
