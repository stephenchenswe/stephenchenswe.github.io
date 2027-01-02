import {rooms,exhibits,tables} from './layout.js';
export function gallery(k,i){
 const r=rooms[i],brass=0xc99644,ink=0x172736,wood=0x573227,velvet=i?0x214969:0x782539;
 const shades=[0xb49369,0x773727,0x935449,0x3d6e64,0x253345,0x644f48];
 const box=(c,x,y,z,w,h,d,m='wood')=>k.box(c,x,y,z,w,h,d,m);
 box(0x5d524d,0,-.088,0,r.w+.33,.273,r.d+.47,'stone');
 for(let a=-r.w/2;a<r.w/2;a+=2)for(let b=-r.d/2;b<r.d/2;b+=2){
  box(((a+b+r.d+r.w)/2)&1?0xbba480:0xd7c7b0,a+1,.049,b+1,1.982,.028,1.982,'stone')
 }
 for(let s of [-1,1]){
  const f=i?2.5:3.04;
  for(let p of [.13,.4])box(brass,s*(f-p),.122,0,.042,.015,r.d,'metal');
  for(let j=0;j<r.d-3;j++)k.box(brass,s*(f-.26),.125,j-r.d/2+1.5,.13,.015,.13,'metal',.785);
  for(let z=-r.d/2+1;z<r.d/2;z+=3.5){
   const a=s*r.wall;
   box(wood,a,.771,z,.2,1.42,3.475);
   box(brass,a-s*.113,1.48,z,.063,.076,3.51,'metal');
   for(let h of [.18,1.296])box(0x946138,a-s*.128,h,z,.095,.091,3.47)
  }
  for(let z of [-1,1]){
   const a=s*(i?6.16:7.18),b=z*(i?4.06:9.45);
   k.rod(ink,a,.146,b,.43,.22,'metal');k.rod(brass,a,.82,b,.102,1.45,'metal');
   for(let h of [.35,1,1.35])k.ball(brass,a,h,b,.185,'metal',.093);
   for(let j=-1;j<=1;j++){
    const b2=b+j*.322,y=1.82-.31*Math.abs(j);
    k.span(brass,[a,1,b],[a,y,b2],.042,'metal');k.rod(0xffecbd,a,y+.178,b2,.076,.356);
    k.ball(0xffce76,a,y+.446,b2,.061,'warm',.126)
   }
  }
  const b=-r.d/2+.35;
  for(let j=0;j<2;j++){
   const x=s*((i?4.3:6.2)+j*(i?3.3:4.31));
   box(velvet,x,6.34,b,2.48,7.61,.16,'solid');box(brass,x,10.11,b,2.8,.091,.09,'metal');
   for(let t of [-1,1])box(brass,x+t*1.08,6.34,b+.094,.041,7.56,.049,'metal');
   k.hoop(brass,x,6.33,b+.14,.75,'metal',0);k.box(brass,x,6.33,b+.136,.684,.684,.055,'metal',0,0,.785)
  }
 }
 for(const e of exhibits.filter(o=>o.type===i)){
  const x=e.a-r.a,z=e.b-r.b,s=e.side;
  box(wood,x,.43,z,1.99,.72,3.25);box(brass,x,.82,z,2.1,.075,3.34,'metal');
  if((e.order+(s<0?1:0))%2){
   box(wood,x+.83*s,2.43,z,.25,3.31,3.22);
   for(let j=0;j<5;j++){
    let y=.91+j*.64;box(wood,x+s*.39,y,z,1.28,.11,3.27);
    for(let b=0;b<17;b++){
     const a=z-1.44+b*.18,h=.32+.16*Math.abs(Math.sin(b*14+j*31+x));
     box(shades[(b*5+j*3+e.order)%6],x+.14*s,y+.06+h*.5,a,.557,h,.163);
     box(brass,x-.143*s,y+.152,a,.016,.021,.153,'metal')
    }
   }
   for(let t of [-1,1])box(wood,x+.33*s,2.47,z+1.608*t,1.18,3.3,.135)
  }else{
   k.rod(ink,x,1.05,z,.55,.39,'stone');k.rod(brass,x,1.51,z,.092,.72,'metal');
   for(let t=0;t<3;t++)k.hoop(brass,x,2.43,z,1.025-t*.088,'metal',.5+t*.87,.4*t);
   k.ball(i?0x3693aa:0x358071,x,2.43,z,.582,'gem');
   for(let b of [-1,1])k.ball(brass,x,2.43,z+b*.79,.122,'metal')
  }
 }

 // Table locations and player clearances are shared with the metric layout.
 for(const t of tables.filter(t=>t.type===i)){
  const a=t.a-r.a,b=t.b-r.b,d=t.d-.24;
  box(wood,a,.86,b,1.68,.125,d);
  box(brass,a,.775,b,1.63,.044,d-.04,'metal');
  box(velvet,a,.929,b,.63,.016,d+.024,'solid');
  for(let s of [-1,1]){
   box(brass,a+s*.296,.942,b,.025,.012,d,'metal');
   for(let z of [b-d/2+.22,b+d/2-.22]){
    k.rod(wood,a+s*.64,.42,z,.084,.76);
    for(let h of [.14,.68])k.rod(brass,a+s*.64,h,z,.107,.055,'metal')
   }
   for(let j=0;j<(i?3:4);j++){
    const z=b+(j-(i?1:1.5))*1.24,x=a+s*1.139;
    box(wood,x,.48,z,.54,.09,.5);box(velvet,x,.553,z,.5,.078,.472,'solid');
    box(wood,x+s*.229,.861,z,.076,.73,.49);box(velvet,x+s*.18,.932,z,.042,.403,.408,'solid');
    box(brass,x+s*.229,1.228,z,.092,.047,.553,'metal');
    for(let f of [-1,1])for(let e of [-1,1])box(wood,x+f*.199,.253,z+.193*e,.053,.4,.053);
    const px=a+s*.57;
    if(i){
     for(let l of [-1,1]){
      k.box(0xedd9b1,px,.963,z+l*.131,.39,.056,.263,'solid',0,l*.09,0);
      for(let line=0;line<5;line++)box(0x876946,px-.115+.055*line,1.005,z+l*.131,.007,.007,.188)
     }
    }else{
     k.rod(brass,px,.94,z,.213,.023,'metal');k.rod(0xfff5de,px,.957,z,.186,.018);
     k.rod(brass,px,.99,z+.32,.018,.126,'metal');k.ball(0x863b41,px,1.093,z+.32,.074,'gem',.079);
     for(let q of [-1,1])box(0xd4bea0,px,.95,z+q*.269,.303,.018,.028,'metal')
    }
   }
  }
  for(let q of [-1,0,1]){
   const z=b+q*d*.344;
   k.rod(brass,a,1.027,z,.112,.18,'metal');k.rod(0xfff4ce,a,1.248,z,.063,.285);
   k.ball(0xffc864,a,1.46,z,.048,'warm',.103)
  }
 }
 // Ribs spring from each column. The two vaulted ceilings have different spans.
 const bay=i?9.21:12,h=i?11.49:13.11,low=i?6.9:7.74;
 for(let z of (i?[-7,-3,1,5,9]:[-14,-9,-4,1,6,11,16])){
  for(let side of [-1,1]){
   let pt=[side*bay,low,z];
   for(let j=1;j<=14;j++){
    const t=j*Math.PI/28,next=[side*bay*Math.cos(t),low+(h-low)*Math.sin(t),z];
    k.span(j===1||j===14?brass:0xa88964,pt,next,j===1?.259:.135,j===1?'metal':'stone');pt=next
   }
   for(let g of [-1,1])box(brass,side*(r.wall-.08),6.45,z+g*(i?1.31:1.56),.126,i?6.48:8.89,.085,'metal');
   for(let y of [3.56,6.45,9.27])box(brass,side*(r.wall-.095),y,z,.137,.082,i?2.73:3.24,'metal')
  }
 }
}
