import * as T from '../character/core/vendor/three/build/three.module.js';
import {halls,blocks,towers,archways,bridgeX,deck,land,floor,trees,shrubs,lamps,benches,fountain,skiff,rng,TAU,sea} from '../atelier/shore.js?v=777';
const V=(...p)=>new T.Vector3(...p),Y=V(0,1,0),{cos,sin,PI,abs,hypot}=Math;
function extrude(points){
 const s=new T.Shape(points.map(p=>new T.Vector2(...p)));
 const g=new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false,steps:1});
 return g.translate(0,0,-.5)
}
function arch(){
 const list=[[-.5,1],[.5,1],[.5,0]];
 for(let i=0;i<=20;i++){let t=1-i/10;list.push([.498*t,.95*Math.sqrt(Math.max(0,1-abs(t)*.55-t*t*.45))])}
 list.push([-.5,0]);return extrude(list)
}
export function college(group,materials){
 const rand=rng(287), {solid,plant,glow}=materials,mat=new T.Matrix4(),tr=new T.Object3D(),pool=new Map(),swing=[];
 const shapes={
  wall:new T.BoxGeometry(),rod:new T.CylinderGeometry(1,1,1,10),tip:new T.CylinderGeometry(.035,1,1,8),
  branch:new T.CylinderGeometry(.49,1,1,7),peak:new T.ConeGeometry(1,1,4,1,false,PI/4),
  cap:new T.CylinderGeometry(.64,1,1,4,1,false,PI/4),orb:new T.IcosahedronGeometry(1,1),
  pebble:new T.IcosahedronGeometry(1,0),ring:new T.TorusGeometry(1,.058,6,36),
  sheet:new T.PlaneGeometry(),goth:arch(),gable:extrude([[-.5,0],[.5,0],[0,1]]),
  crown:new T.PlaneGeometry(),halo:new T.PlaneGeometry()
 };
 // Surface codes 0 masonry, 1 moulding, 2 slate, 3 bark, 4 iron,
 // 5 lit glass, 6 lancet, 7 rose, 8 casement, 9 oak, 10 oak beams.
 function put(shape,tint,type,x,y,z,w,h,d,rot=0){
  const id=shape+'_'+Math.floor(x/62)+'_'+Math.floor((z+24)/72);
  let cells=pool.get(id);
  if(!cells){cells={shape,rows:[]};pool.set(id,cells)}
  tr.position.set(x,y,z);tr.scale.set(w,h,d);
  if(typeof rot==='number')tr.rotation.set(0,rot,0);
  else if(rot.isQuaternion)tr.quaternion.copy(rot);else tr.rotation.set(...rot,'YXZ');
  tr.updateMatrix();cells.rows.push([tr.matrix.clone(),tint,type])
 }
 const box=(x,y,z,w,h,d,type=0,tint=0xffffff,r=0)=>put('wall',tint,type,x,y,z,w,h,d,r);
 const rod=(x,y,z,r,h,t=1,c=0xffffff)=>put('rod',c,t,x,y,z,r,h,r);
 const panel=(x,y,z,w,h,t,r=0,c=0xffffff)=>put('sheet',c,t,x,y,z,w,h,1,r);
 function line(a,b,r,type=1,c=0xffffff,shape='rod'){
  const dir=b.clone().sub(a),p=a.clone().lerp(b,.5);
  put(shape,c,type,p.x,p.y,p.z,r,dir.length(),r,new T.Quaternion().setFromUnitVectors(Y,dir.normalize()))
 }
 function apex(x,y,z,r,h,c=0xe0d6bf){
  box(x,y+.33*r,z,1.7*r,.66*r,1.7*r,1,c);
  put('peak',c,1,x,y+.52*h,z,1.12*r,h,1.12*r);
  rod(x,y+h,z,.08*r,.22*h,4,0x997849);
  put('orb',0xd1a257,4,x,y+h*1.11,z,.15*r,.15*r,.15*r)
 }
 function pier(x,z,y,h,r){
  rod(x,y+h*.5,z,r,h);for(const a of [0,1]){
   const top=y+a*h,sign=a?-1:1;
   box(x,top+sign*.115,z,r*3,.23,r*3,1,0xede1cd);
   rod(x,top+.28*sign,z,r*1.31,.12);rod(x,top+.4*sign,z,r*1.16,.095)
  }
 }
 function pointed(x,z,y,w,h,rot=0,th=.11){
  const pt=(u,v)=>V(x+cos(rot)*u,y+v,z-sin(rot)*u);
  for(const s of [-1,1]){
   let last=pt(s*.5*w,0);
   for(let j=1;j<=9;j++){
    let t=1-j/9,p=pt(s*.5*w*t,h*Math.sqrt(1-.55*t-.45*t*t));line(last,p,th);last=p
   }
  }
 }
 function roof(x,z,y,w,d,H){
  put('gable',0xe8e1d9,0,x,y,z,w,H,d);
  const a=Math.atan2(H,w/2);
  for(const s of [-1,1])box(x+s*w*.25,y+H*.5+.08,z,hypot(w*.5,H)+.59,.21,d+.75,2,0x526278,[0,0,-a*s]);
  for(const dir of [-1,1])for(const s of [-1,1])line(V(x,y+H+.19,z+dir*(d/2+.36)),V(x+s*(w*.5+.26),y,z+dir*(d/2+.36)),.152);
  box(x,y+H+.26,z,.39,.25,d+.87,1)
 }
 function gableTrim(x,z,y,w,h){
  for(const s of [-1,1]){apex(x+s*w/2,y,z,.38,2.18);box(x+s*w/2,y/2,z,.78,y,1,0,0xf6f2eb)}
  apex(x,y+h+.3,z,.2,1.4)
 }
 function lancet(x,y,z,w,h,rot=0,rose=false){
  const f=a=>[x+a*sin(rot),z+a*cos(rot)];
  const [cx,cz]=f(.01);
  panel(cx,y,cz,w,h,rose?7:6,rot);
  if(rose){put('ring',0xfff6e9,1,cx,y,cz,w*.476,h*.476,1.6,rot);return}
  const [tx,tz]=f(.1);
  box(tx,y-h*.48,tz,w*1.05,.2,.36,1,0xf3ecdf,rot);
  for(const s of [-1,1])box(tx+s*cos(rot)*w*.443,y-.12*h,tz-s*sin(rot)*w*.443,.16,h*.74,.22,1,0xf8f3ec,rot);
  if(w>3)pointed(tx,tz,y+h*.16,w*.89,h*.33,rot,.105)
 }
 for(const h of halls){
  const {x,z,w,d,h:H,id}=h,zc=z-d/2,lib=id==='library',rose=id==='minster';
  box(x,.012,zc,2*w,.062,d,12,0xf5e4ce);
  box(x,H-.18,zc,2*w,.4,d,10,0x715339);
  box(x,H/2,z-d,w*2,H,.56);
  box(x,(H+3.1)*.5,z,w*2,H-3.1,.62);
  for(const s of [-1,1]){
   box(x+s*(w+1.34)/2,1.55,z,w-1.34,3.1,.62);
   box(x+s*w,H/2,zc,.6,H,d);
   for(const j of [.29,3.68,H-.3,H+.04]){
    box(x+s*w,j,zc,.94,.22,d+.6,1);
    box(x+s*(w+.31),j-.17,zc,.32,.076,d+.64,1,0xafa698);
   }
   for(let i=0;i<5;i++){
    const q=z-5-i*(d-9)/5;
    if(lib){
     box(x+s*(w-1),1.84,q,1.1,3.65,3.3,10,0x634127);
     for(let r=0;r<6;r++){
      box(x+s*(w-1.02),.12+r*.59,q,1.22,.092,3.45,10,0x94683f);
      for(let b=0;b<22;b++){
       const y=.38+rand()*.11;
       box(x+s*(w-1.52),.17+r*.59+y/2,q+1.55-.145*b,.32,y,.122,4,[0x5a3131,0x294546,0x956b35,0x302d2a,0x28364e][Math.floor(rand()*5)])
      }
     }
    }else{
     const px=x+s*w*.48;
     box(px,.51,q,w*.54,.15,.59,10,0x774123);box(px,.83,q+.23,w*.54,.57,.135,10,0x694128);
     for(const k of [-1,1])box(px+k*w*.247,.26,q,.15,.52,.64,10,0x412316)
    }
   }
   for(let j=0;j<=d;j+=4){
    const px=x+s*(w+.28),q=z-j;
    box(px,H*.36,q,.99,H*.72,.84);box(px,H*.85,q,.78,H*.31,.65);
    for(const t of [.07,.39,.72,.99])box(px,t*H,q,1.14,.23,1,1);
    apex(px,H+.15,q,.37,1.66);
    if(j+3.6<d){
     lancet(x+s*(w+.313),H*.56,q-2,2.9,H*.7,s*PI/2);
     lancet(x+s*(w-.318),H*.56,q-2,2.9,H*.7,-s*PI/2)
    }
   }
   pier(x+s*1.51,z+.42,0,3.3,.16);
   for(const a of [.18,H-.08,H+.25])box(x+s*(w+1.45)*.5,a,z+.28,w-1.45,.23,.48,1);
   for(const j of [2.82,w-1.38])if(j< w-1||!lib)panel(x+s*j,2,z+.335,1.98,2.85,8)
  }
  roof(x,zc,H,2*w+.7,d,lib?3.3:5.24);gableTrim(x,z+.45,H,2*w,lib?3.3:5.24);
  lancet(x,H*.7+.71,z+.336,w*1.28,rose?w*1.23:H*.73,0,rose);
  lancet(x,H*.53,z-d+.32,w*1.06,w*1.06,0,true);
  lancet(x,H*.51,z-d-.32,w*1.06,w*1.06,PI,true);
  for(let k=0;k<6;k++)box(x,H-.62,z-2-k*(d-4)/5,w*2,.45,.35,10,0x4c3623);
  box(x,.92,z-d+2.15,3.4,1.84,1.16,10,0x563527);
  box(x,1.9,z-d+2.15,3.68,.14,1.33,1);
  for(const s of [-1,1]){
   const hinge=new T.Group();group.add(hinge);hinge.position.set(x+s*1.34,0,z);
   const leaf=new T.Mesh(shapes.wall,new T.MeshStandardMaterial({color:0x63331c,roughness:.63}));
   leaf.scale.set(1.34,3.1,.13);leaf.position.set(-s*.67,1.55,0);hinge.add(leaf);
   const decor=new T.Mesh(shapes.sheet,new T.MeshBasicMaterial({color:0xc8b186,side:T.DoubleSide}));
   decor.scale.set(1.34,3.1,1);decor.position.set(-s*.67,1.55,.071);hinge.add(decor);
   swing.push({hinge,s,x,z,decor,leaf})
  }
 }
 for(const [x,z,w,d,h] of blocks){
  box(x,h/2,z,w,h,d);
  for(const y of [.46,3.7,h-.45,h])box(x,y,z,w+.47,.26,d+.47,1,y===h?0xebe0c9:0xe0d1ba);
  box(x,h+1.04,z,w-.21,2.08,d-.17,2,0x4c5a6f);
  const long=w>=d,angle=long?PI/2:0;
  const breadth=Math.min(w,d),run=Math.max(w,d);
  put('gable',0x53657b,2,x,h+2,z,breadth,2.85,run,angle);
  for(let i=2;i<run;i+=6.7){
   const u=i-run/2;
   box(x+(long?u:1),h+3.12,z+(long?1:u),.96,4.22,1,0);box(x+(long?u:1),h+5.26,z+(long?1:u),1.14,.24,1.22,1);
  }
  for(let k=0;k<4;k++){
   const r=k*PI/2,l=k%2?d:w,b=k%2?w:d,n=Math.floor(l/3.16);
   for(let i=0;i<n;i++){
    const a=l*((i+.5)/n-.5),u=x+sin(r)*(b*.5+.032)+cos(r)*a,v=z+cos(r)*(b*.5+.032)-sin(r)*a;
    for(let j=0;j<(h>10?3:2);j++){
     const y=(j+.5)*h/(h>10?3:2);
     panel(u,y,v,2.15,2.84,8,r);
     if(k===0||k===2)box(u,y-1.36,v,2.13,.106,.35,1)
    }
    if(i%3===0)box(u+cos(r)*1.37,h*.51,v-sin(r)*1.37,.39,h*1.02,.39,1);
   }
  }
 }
 for(const [x,z,w,H,spire] of towers){
  for(const s of [-1,1])box(x+s*(w*.25+.69),2.45,z,w/2-1.38,4.9,w);
  box(x,(H+4.9)*.5,z,w,H-4.9,w);
  for(const k of [5,5.44,H*.51,H-6.8,H-.44,H])box(x,k,z,w+.62,.3,w+.62,1);
  for(let i=0;i<4;i++){
   const a=PI*.5*i,u=x+sin(a)*(w/2+.04),v=z+cos(a)*(w/2+.04);
   if(i%2===0){
    put('goth',0xffffff,0,u,3,v,2.82,2,.49,a);
    pointed(u,v+cos(a)*.38,3,2.85,2,a);
   }else panel(u,2.7,v,2.75,3.94,6,a);
   if(H>15)lancet(u,H*.46,v,3.6,6.83,a);
   for(const s of [-1,1]){
    const k=w*.216;
    panel(u+cos(a)*s*k,H-3.48,v-sin(a)*s*k,w*.4,5.17,6,a)
   }
   const ex=x+(sin(a)+cos(a))*w*.5,ez=z+(cos(a)-sin(a))*w*.5;
   box(ex,H*.535,ez,.8,H*1.07,.8);
   apex(ex,H*1.07,ez,.48,3.04);
   for(let j=1;j<=4;j++)box(u+cos(a)*(j*.2-.5)*w,H+.49,v-sin(a)*(j*.2-.5)*w,.65,.76,.69,1)
  }
  if(spire){
   put('tip',0x486b72,4,x,H+5.45,z,w*.51,11,w*.51);
   for(const k of [1,3,6,9])rod(x,H+k,z,w*(11-k)*.05,.117,4,0xa28b58);
   rod(x,H+11.34,z,.1,1.46,4,0xdaae58);put('orb',0xffda7a,4,x,H+12.12,z,.24,.26,.24)
  }
 }
 for(const [x,z,n,d,sz] of archways){
  const r=sz?PI/2:0;
  for(let j=0;j<=n;j++){
   const lx=x+(sz?0:j*d),lz=z+sz*j*d,y=land(lx,lz)-.11;
   pier(lx,lz,y,3.47-y,.28);
   if(j===n)break;
   const ex=lx+(sz?0:d*.5),ez=lz+sz*d*.5;
   put('goth',0xf5e9db,0,ex,3.38,ez,d+.018,2.46,.64,r);
   for(const sign of [-1,1])pointed(ex+sin(r)*.35*sign,ez+cos(r)*.35*sign,3.38,d-.21,2.29,r,.111);
   for(const [h,b,depth] of [[5.96,.61,1],[6.38,.25,1.32],[6.61,.18,1.49]])box(ex,h,ez,d+.02,b,depth,1,0xfff9ef,r);
   box(ex+(sz?sz*1.2:0),5.9,ez,d+.03,.38,sz?2.92:1,2,0x637081,r);
   if(!sz){for(let i=0;i<6;i++)rod(lx+(i+.5)*d/6,7.17,lz,.096,1);box(ex,7.68,ez,d,.18,.6,1)}
  }
 }
 // Connected stone viaduct, with sloping walking surface and parapets.
 for(let i=0;i<20;i++){
  const z=62+i*4,q=z+2,a=deck(z),b=deck(z+4),r=[-Math.atan2(b-a,4),0,0];
  box(bridgeX,(a+b)/2-.19,q,4.7,.38,4.04,12,0xffffff,r);
  for(const s of [-1,1]){
   const x=bridgeX+s*2.33;
   box(x,(a+b)/2+.28,q,.35,.59,4.045,0,0xffffff,r);box(x,(a+b)/2+.65,q,.49,.18,4.05,1,0xffffff,r);
   box(x,a+.52,z,.5,1.1,.6);box(x,a+1.08,z,.6,.17,.69,1)
  }
  if(i%2===0){
   box(bridgeX,-15.43,z,5.1,5.67,1.58);
   put('goth',0xd5ccc3,0,bridgeX,-14.98,z+4,8.05,deck(z+4)+14.75,4.51,PI/2)
  }
 }
 // Lamps, timber benches, carved fountain and a clinker-built skiff.
 for(const [x,z] of lamps){
  const y=floor(x,z),c=0x29251e,gold=0x977549;
  rod(x,y+1.533,z,.052,3.07,4,c);rod(x,y+.37,z,.109,.76,4,c);
  for(const [h,t,r] of [[.07,.14,.214],[.2,.12,.167],[.64,.083,.15],[.83,.084,.116],[2.57,.16,.072],[2.77,.107,.114],[2.9,.095,.187],[3.48,.055,.268]]){
   rod(x,y+h,z,r,t,4,h===.64||h===2.77?gold:c)
  }
  put('cap',0xffe7ac,5,x,y+3.2,z,.292,.52,.292,[PI,0,0]);
  for(const a of [-1,1])for(const b of [-1,1])line(V(x+a*.133,y+2.93,z+b*.133),V(x+a*.211,y+3.48,z+b*.211),.018,4,c);
  put('peak',c,4,x,y+3.66,z,.409,.35,.409);rod(x,y+3.87,z,.042,.19,4,gold);
  put('halo',0xffc063,0,x,y+3.2,z,2.61,2.61,1)
 }
 for(const [x,z,s] of benches){
  const y=land(x,z),r=-s*PI/2;
  for(let i=0;i<5;i++)box(x+.135*s*(2-i),y+.49,z+(s?0:.135*(i-2)),2.26,.072,.117,10,0xac764f,r);
  for(let j=0;j<3;j++)box(x+s*.328,y+.67+j*.15,z-(s?0:.328),2.26,.128,.069,10,0xa07550,r);
  for(const t of [-1,1])for(const a of [-1,1])rod(x+t*.87*cos(r)-a*s*.263,y+(a<0?.534:.25),z-t*.87*sin(r)+(s?0:a*.263),.051,a<0?1.07:.5,4,0x302c2a)
 }
 const [fx,fz]=fountain;
 for(const [y,r,h,t] of [[.13,2.54,.26,1],[.39,2.24,.37,0],[.6,2.28,.12,1],[.68,2.05,.04,4],[1.25,.41,1.29,1],[1.89,1.06,.11,1],[2,.87,.14,0],[2.38,.2,.82,1],[2.8,.51,.1,1]])rod(fx,y,fz,r,h,t,t===4?0x508f92:0xffffff);
 const [bx,bz]=skiff,by=land(bx,bz)-.048;
 for(let j=0;j<6;j++){
  const w=.48+j*.084;
  for(const s of [-1,1])for(let i=0;i<10;i++){
   const p=a=>V(bx+(1.49+j*.069)*a,by+.072+j*.112+.26*Math.pow(a,4),bz+s*w*(1-a*a));
   line(p(i*.2-1),p((i+1)*.2-1),.125,10,j%2?0xc5843b:0x94511e,'wall')
  }
 }
 for(let i=-1;i<=1;i++)box(bx+i,by+.52,bz,.36,.096,1.48-i*i*.46,10,0xbb813c);
 rod(bx-.44,by+1.9,bz,.058,3.7,10,0xbb823b);
 for(const s of [-1,1])line(V(bx-.44,by+3.71,bz),V(bx+s*1.79,by+.77,bz),.012,10,0xe8c898);
 // The Wisteria Cloister shares a real threshold and the same world matrix.
 const ivory=0xfff5e8, brass=0xc39b52, lilac=0xbda0c8;
 const outdoors=new T.Group();group.add(outdoors);
 const gates=[],glass=new T.MeshStandardMaterial({color:0xd5ebfa,roughness:.11,transparent:true,opacity:.084,depthWrite:false,side:T.DoubleSide});
 function pane(root,x,y,z,w,h){
  const o=new T.Mesh(shapes.sheet,glass);o.position.set(x,y,z);o.scale.set(w,h,1);root.add(o);return o
 }
 box(0,-2.56,43.42,11.61,5.105,11.14,0);
 box(0,.004,43.41,11.35,.051,10.86,13,0xfff8ed);
 for(const a of [1.93,2.01,2.58,2.622]){
   const circle=new T.Mesh(new T.RingGeometry(a,a+.016,96),new T.MeshBasicMaterial({color:0xba995a,side:T.DoubleSide}));
   circle.rotation.x=-PI/2;circle.position.set(0,.032,43.3);outdoors.add(circle)
 }
 for(let i=0;i<20;i++){
  const a=i*TAU/20;box(2.29*cos(a),.033,43.3+2.29*sin(a),.19,.003,.093,4,brass,-a+PI/4)
 }
 for(const s of [-1,1]){
  const X=s*5.68;
  box(X,2.91,43.46,.27,5.86,10.84,1,ivory);
  for(const z of [39.32,41.69,44.06,46.43,48.64])pier(s*5.39,z,0,5.69,.169);
  for(const y of [.24,.44,4.6,5.21,5.66])box(X,y,43.41,.66,.164,10.9,1,ivory);
  for(const z of [40.52,42.84,45.25,47.54]){
   box(s*5.47,2.54,z,.24,3.88,2.13,4,0x968091);
   box(s*5.339,2.54,z,.054,3.63,1.896,1,0xfdf3eb);
   for(const a of [-1,1])box(s*5.29,2.54,z+.91*a,.06,3.58,.041,4,brass);
   for(const y of [.79,4.29])box(s*5.29,y,z,.061,.052,1.86,4,brass);
   for(const y of [.52,1.33,2.09,2.85,3.6]){
    box(s*5.03,y,z,.63,.087,2.07,1,0xf7eae1);
    box(s*4.718,y,z,.034,.073,2.08,4,brass);
    for(let k=0;k<5;k++){
     const z1=z-.783+.38*k,h=.184+.26*rand(),r=.07+.062*rand();
     const tint=[0xa990ca,0xe9c3a9,0xfff8ee,0x8870ae,0xc79c6f][k];
     rod(5*s,y+h*.47+.044,z1,r,h*.85,4,tint);
     rod(5*s,y+h+.03,z1,.048,h*.29,4,brass);
     put('orb',tint,4,5*s,y+h*1.18+.054,z1,.062,.061,.06);
    }
   }
  }
  for(const z of [38,48.8]){
   const face=z===38?1:-1;
   for(const x of [s*1.5,s*4.83]){
    pier(x,z+.125*face,0,3.95,.18);
    box(x,4.85,z,.39,1.96,.52,1,ivory)
   }
   box(s*5.25,2.85,z,.84,5.75,.38,1,ivory);
   box(s*3.162,.25,z,3.23,.5,.32,1);
   pane(outdoors,s*3.18,2.239,z,3.08,3.47);
   for(const i of [2.34,3.17,4])box(s*i,2.48,z,.048,4.09,.072,4,0x836f5e);
   for(const y of [1.14,3.44])box(s*3.17,y,z,3.12,.054,.09,4,0x958679);
   for(const x of [s*3.15,0]){
    if(!x&&s===1)continue;
    const width=x?3.3:3;
    put('goth',ivory,1,x,3.47,z,width,2.37,.38);
    for(const sign of [1,-1])pointed(x,z+sign*.238,3.47,width-.16,2.19,0,.072);
    const r=.392;
    put('ring',ivory,1,x,4.75,z,r,r,1.27);
    for(const sign of [1,-1])pointed(x+sign*.67,z,3.46,1.34,.95,0,.043)
   }
   box(0,5.81,z,11.48,.33,.65,1,ivory)
  }
  box(0,2.1,48.8,.091,4.2,.11,4,brass);box(s*.7,1.74,48.8,1.36,3.48,.128,8);
  box(s*3.67,.16,39.05,.866,.31,.86,1,ivory);
  rod(s*3.67,.62,39.05,.336,.88,1,ivory);
  put('orb',0xe7ccaa,4,s*3.67,1.079,39.05,.36,.36,.36);
  for(let i=0;i<20;i++){
   const a=TAU*i/20;
   const p=V(s*3.67+.43*sin(a),1.5+rand()*.34,39.05+.43*cos(a));
   line(V(s*3.67,1.2,39.05),p,.011,4,0x648345);
   put('orb',i%4?[0xdab9e8,0xb88fca,0xbdb4dc][i%3]:0xffefe6,14,p.x,p.y,p.z,.224,.221,.205)
  }
  const hinge=new T.Group();hinge.position.set(1.396*s,0,38);group.add(hinge);gates.push([hinge,s]);
  const frameMat=new T.MeshStandardMaterial({color:0x866236,metalness:.31,roughness:.33});
  function bar(x,y,w,h,d){
   const o=new T.Mesh(shapes.wall,frameMat);o.position.set(x,y,0);o.scale.set(w,h,d);hinge.add(o)
  }
  pane(hinge,-.694*s,1.76,0,1.4,3.42);
  for(const j of [0,1,2])bar(-s*j*.696,1.75,j===1?.047:.088,3.5,.099);
  for(const y of [.24,.62,1.95,3.46])bar(-s*.696,y,1.392,y===.24?.48:.08,.097);
  for(const k of [1,-1]){
   const knob=new T.Mesh(shapes.rod,frameMat);
   knob.position.set(-s*1.26,1.094,k*.111);knob.scale.set(.033,.39,.033);hinge.add(knob)
  }
 }
 box(0,5.97,43.43,11.95,.35,11.52,1,0xfff9f0);
 roof(0,43.42,6.14,11.6,11.41,2.71);
 for(const z of [38.5,42,45,48.33]){
  line(V(-5.51,5.613,z),V(5.51,5.613,z),.078,4,brass);
  for(const s of [-1,1])for(let i=0;i<22;i++){
   const x=(2.26+rand()*3.1)*s,len=.25+rand()*.84;
   line(V(x,5.69,z),V(x,5.66-len,z),.015,4,0x67834a);
   for(let k=0;k<8;k++){
    const r=.134-.011*k;
    put('orb',[0xcfa8ed,0xb68cc3,0xe4bdf0,0x8669a6][k%4],14,x+.043*sin(2*k),5.51-k*len/8,z+.06*cos(k*4),r,r*1.35,r)
   }
  }
 }
 for(const [y,r] of [[4.96,.76],[4.57,.61],[4.28,.4]]){
  put('ring',brass,4,0,y,43.41,r,r,.55,[PI/2,0,0]);
  for(let i=0;i<14;i++){
   const q=i*TAU/14,x=r*sin(q),z=43.41+r*cos(q);
   line(V(0,5.67,43.41),V(x,y,z),.013,4,brass);
   put('orb',0xffe0aa,5,x,y-.125,z,.042,.147,.042)
  }
 }
 rod(0,5.11,43.41,.027,1.31,4,brass);
 const mirrorFrame=V(4.52,1.647,42.71);
 box(mirrorFrame.x,mirrorFrame.y,mirrorFrame.z,.154,3.2,1.84,4,brass);
 box(4.43,1.647,42.71,.072,3.06,1.73,4,0x9fa8a6);
 for(const x of [3.41,3.99])for(const z of [44.6,45.26])rod(x,.266,z,.048,.54,4,brass);
 box(3.7,.53,44.93,1,.32,1.43,14,lilac);box(4.12,.927,44.93,.183,.77,1.49,14,lilac);

 // Radial branch skeletons with clumps in several depth planes.
 function tuft(x,y,z,w,h,code,yaw,tint=0xffffff,pitch=0,roll=0){
  put('crown',tint,code,x,y,z,w,h,1,[pitch,yaw,roll])
 }
 function tree(x,z,h,kind){
  const y=land(x,z)-.08,a0=rand()*TAU,c=kind===1?0xd9c4ba:0xf0e5d2;
  const br=(p,q,r)=>line(p,q,r,3,c,'branch'),p=V(x,y,z),q=V(x+.029*h*cos(a0),y+h*.365,z+.029*h*sin(a0));
  br(p,q,h*(kind===2?.034:.042));br(p,V(x,y+.115*h,z),h*.06);
  if(kind===2){
   for(let n=0;n<4;n++)tuft(x,y+h*.535,z,h*.248,h,1,a0+PI*n/4,0x567249);
   return
  }
  const large=abs(x)<18&&z>-40&&z<33, n=large?10:6,t=kind===1?2:1;
  for(let j=0;j<n;j++){
   const a=a0+j*2.4,b=.13+.21*rand(),dy=.16+.34*j/n;
   const m=q.clone().add(V(cos(a)*h*b*.54,h*dy*.6,sin(a)*h*b*.54));
   const e=q.clone().add(V(cos(a+.16)*h*b,h*dy,sin(a+.16)*h*b));
   br(q.clone().lerp(p,rand()*.24),m,h*.018);br(m,e,h*.011);
   if(large||kind===1){
    for(let k=-1;k<=1;k+=2){
     const r=e.clone().add(V(cos(a+k)*.1*h,.107*h,sin(a+k)*.1*h));
     br(m,r,h*.0068);
     if(large)br(r,r.clone().add(V(cos(a+k)*.054*h,.065*h,sin(a+k)*.054*h)),h*.0028)
    }
   }
   for(let b=0;b<(large?3:2);b++){
    const size=h*(kind===1?.61:.47)*(.85+.33*rand());
    tuft(e.x,e.y+.01*h,e.z,size,size*(kind===1?.73:.87),t,a+PI*b/2.74,kind===1?0xfff5f3:[0xf3fae5,0xcddaac,0xb3cf94,0xf9efc3][j%4],.27+rand()*.7,rand()-.5)
   }
  }
 }
 for(const t of trees)tree(...t);
 for(const [x,z,h] of shrubs){
  for(let i=0;i<3;i++)tuft(x,land(x,z)+h*.375,z,h*1.39,h,3,PI*i/3+.38,0xffffff,.17,i*.095)
 }
 for(const h of halls)for(const s of [-1,1]){
  for(let i=0;i<18;i++){
   const x=h.x+s*(h.w-.33+rand()*.72),y=1+rand()*h.h*.73;
   tuft(x,y,h.z+.74,1.5+rand(),2.2,1,.1,0xb1cc82,.14,i*.1)
  }
 }
 for(let i=0;i<230;i++){
  const x=rand()*138-69,z=52+rand()*16;
  if(abs(x-bridgeX)<4||abs(x-9)<3.65||abs(x+27)<3)continue;
  const width=.5+rand()*2.47;
  put('orb',0xb3a891,11,x,land(x,z)-.61,z,width,.38+.46*width,.54+.5*width,[rand()*.43,rand()*2,rand()*.41])
 }
 // Distant tree belts: each crossed pair stands on the actual terrain.
 for(let j=0;j<410;j++){
  const a=rand()*TAU,x=cos(a)*(86+rand()*38),z=33+sin(a)*(133+rand()*28);
  if(z>63&&z<147&&x>0)continue;
  const y=land(x,z),h=9+rand()*14;
  for(let i=0;i<2;i++)tuft(x,y+h*.455,z,h*1.18,h,0,a+i*PI/2,0xaaba86)
 }
 const batches=[];
 for(const {shape,rows} of pool.values()){
  const g=shapes[shape].clone(),map=new T.InstancedBufferAttribute(new Float32Array(rows.length*4),4);
  const mesh=new T.InstancedMesh(g,shape==='crown'?plant:shape==='halo'?glow:solid,rows.length);
  for(let i=0;i<rows.length;i++){
   const [matrix,c,t]=rows[i];mesh.setMatrixAt(i,matrix);
   map.setXYZW(i,(c>>16&255)/255,(c>>8&255)/255,(c&255)/255,t);
  }
  g.setAttribute('coat',map);mesh.computeBoundingSphere();mesh.name=shape;mesh.matrixAutoUpdate=false;
  if(shape==='crown')mesh.renderOrder=1;
  group.add(mesh);batches.push(mesh)
 }
 const water=new T.BufferGeometry(),points=[];
 for(let j=0;j<24;j++)for(let k=0;k<35;k++)points.push(j*TAU/24,k/35,rand());
 water.setAttribute('position',new T.Float32BufferAttribute(points,3));
 const jet=new T.Points(water,materials.spray);jet.frustumCulled=false;group.add(jet);
 return {batches,update(w,dt){
  for(const [g,s] of gates)g.rotation.y+=(s*(w.door?-1.53:0)-g.rotation.y)*(1-Math.exp(-10*dt));
  for(const {hinge,s,x,z,leaf,decor} of swing){
   const target=s*(hypot(x-w.x,z-w.z)<3.65?PI*.485:0);
   hinge.rotation.y+= (target-hinge.rotation.y)*(1-Math.exp(-12*dt));
   if(!decor.material.map&&materials.u.masonry.value){
    const tex=materials.u.masonry.value.clone();tex.repeat.set(.246,.496);tex.repeat.y=-.495;tex.offset.set(s<0?.501:.751,.996);tex.needsUpdate=true;
    decor.material.map=tex;decor.material.needsUpdate=true
   }
  }
  jet.visible=!w.jetOff&&w.z<12
 },dispose(){
  for(const g of Object.values(shapes))g.dispose();
  for(const g of [outdoors,...gates.map(a=>a[0])])g.traverse(b=>{b.geometry?.dispose();b.material?.dispose()});
  for(const {leaf,decor} of swing){leaf.material.dispose();decor.material.map?.dispose();decor.material.dispose()}
  for(const b of batches){b.geometry.dispose();b.dispose()}
  water.dispose()
 }}
}
