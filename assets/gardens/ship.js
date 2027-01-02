import {T,v,mesh,Kit,group,seed,spire,column,arch,cupola,C} from './craft.js';
const {PI,abs,sin,cos,hypot}=Math,TAU=PI*2;
const gold=0xf2bd63, navy=0x193858,ivory=0xffefd6,aqua=0x57e0f0,coral=0xd65040,wood=0x703621;
export function hull(root,m,length,width,height,liner=false){
 let k=new Kit(root,m);
 let point=(t,v,s)=>{let taper=Math.pow(Math.max(.0001,1-Math.pow(abs(t),liner?(t>0?5:18):2.21)),liner?.64:.86);
 return [s*width*taper*(liner?.86+v*.14:.38+.62*Math.pow(v,.54)),height*(v-.41+(liner?.085:.43)*t**4),t*length*(.94+.06*v)]};
 let boards=liner?2:8;
 for(let j=0;j<boards;j++){
  let a=[],uv=[],indices=[];
  for(let s of [-1,1])for(let i=0;i<=48;i++){
   let t=(i-24)/24;
   for(let n of [0,1]){a.push(...point(t,(j+n)/boards,s));uv.push(i/8,n*.33)}
   let h=a.length/3;
   if(i)indices.push(h-2,h-1,h-3,h-2,h-3,h-4);
   if(!liner&&j===7&&i%4===0){let p=point(t,1,s),q=point(t,.16,s);k.span(0x734121,p,q,.04,'wood')}
   if(i&&(!liner||j===boards-1)){
    let top=j===boards-1,near=t-1/24;
    k.span(top?gold:0x472415,point(t,(j+1)/boards,s),point(near,(j+1)/boards,s),liner?.078:top?.027:.008,top?'metal':'wood')
   }
  }
  let geo=new T.BufferGeometry();geo.setIndex(indices);geo.setAttribute('position',new T.Float32BufferAttribute(a,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
  mesh(root,geo,new T.MeshStandardMaterial({color:liner?0x142844:j%2?0xcf8641:0xeaa960,side:T.DoubleSide,map:liner?null:null,roughness:.36}))
 }
 k.finish(false);return point
}
import {skin,blueWater} from './shell.js';
import {sign} from './details.js';
import {glow} from './garden.js';
import {half,beam,width,lower as L,upper as H,rise,pools,lounge,tables,stairs,plant,gangway} from './deck.js';
import {portY,quay,sea} from './plan.js';
const white=0xfff8ea,china=0xfff7e8,silver=0xbacbd6,ink=0x0c2137,strip=0xffcd79,cyan=0x2bcdff,pine=0xa3633c,teak=0xd39a62;
const sides=[-1,1];
function trimShader(U){
 return new T.ShaderMaterial({uniforms:U,vertexShader:`
  attribute vec4 coat; varying vec3 N,W,P;varying vec4 paint;
  void main(){
    mat4 m=modelMatrix*instanceMatrix;vec4 w=m*vec4(position,1.);
    W=w.xyz;P=(instanceMatrix*vec4(position,1.)).xyz;paint=coat;
    N=normalize(mat3(m)*(normal/vec3(dot(m[0].xyz,m[0].xyz),dot(m[1].xyz,m[1].xyz),dot(m[2].xyz,m[2].xyz))));
    gl_Position=projectionMatrix*viewMatrix*w;
  }`,fragmentShader:`
  varying vec3 N,P,W;varying vec4 paint;uniform float t,day;
  void main(){
   vec3 n=normalize(N),look=normalize(cameraPosition-W),c=paint.rgb;
   float x=abs(P.x),h=P.y,z=P.z;
   float floorY=h>9.42?9.48:5.16;
   float glow=exp(-max(h-floorY,0.)*1.46);
   float pool=exp(-max(0.,x-(floorY>6.?3.1:2.54))*.93)*glow;
   if(floorY>6.)pool*=smoothstep(9.,11.,z)*(1.-smoothstep(22.,24.,z));
   else pool*=smoothstep(-25.,-23.,z)*(1.-smoothstep(-11.,-9.,z));
   float glasshouse=step(-27.,z)*step(z,-5.9)*step(x,6.45);
   float warm=(1.-.79*day)*(.54+.46*pow(cos(z*.74),4.))*(.3+.41*smoothstep(2.9,5.1,x)+.4*glasshouse);
   vec3 fill=vec3(.33,.406,.614)+day*vec3(.41,.35,.24);
   fill+=max(0.,dot(n,normalize(vec3(.45,.69,.62))))*vec3(.32,.32,.26);
   fill+=vec3(.78,.38,.086)*warm+vec3(.02,.36,.59)*pool;
   if(paint.w==10.){
    float a=dot(P,abs(n.y)>.6?vec3(6.,0.,0.):vec3(0.,5.,.1));
    c*=.956+.018*sin(a*41.4+z*.11)-.223*(1.-smoothstep(.01,.047,abs(fract(a)-.5)));
   }
   vec3 col=c*fill;
   if(paint.w==4.)col+=.27*pow(1.-max(0.,dot(look,n)),3.)*vec3(.71,.84,.95);
   if(paint.w==16.)col=c*(1.33-.34*day)+vec3(.031,.019,.037);
   if(h<9.4&&z>10.1&&z<22.4&&x<3.22&&h>6.1){
    col+=vec3(.06,.24,.32)*(.66+.34*sin(t*1.1+z*4.+1.8*sin(h*3.-t)));
   }
   gl_FragColor=vec4(mix(col,vec3(.17,.27,.43),smoothstep(75.,290.,distance(cameraPosition,W))*.44),1.);
  }`})
}
function rail(k,a,b,glass=true){
 const n=Math.ceil(Math.hypot(b[0]-a[0],b[2]-a[2])/2.12),p=(u,h)=>a.map((x,j)=>x+(b[j]-x)*u+(j===1?h:0));
 for(let j=0;j<n;j++){
  const u=j/n,r=(j+1)/n;
  const x=p(u,.5),z=p(r,.5),d=Math.hypot(z[0]-x[0],z[2]-x[2]);
  if(glass&&d>.09&&a[1]===b[1])k.box(0xa1e5ff,(x[0]+z[0])/2,x[1],(x[2]+z[2])/2,d,.89,.021,'glass',Math.atan2(x[2]-z[2],z[0]-x[0]));
  else for(let h of [.36,.68])k.span(silver,p(u,h),p(r,h),.017,'metal');
  k.span(silver,p(u,0),p(u,1.02),.037,'metal');k.span(gold,p(u,1.02),p(r,1.02),.047,'metal')
 }
 k.span(silver,p(1,0),p(1,1.02),.037,'metal')
}
function pool(k,U,b){
 const {h,z,hw:x,hd:d,depth}=b;
 blueWater(k.parent,U,b);
 k.box(0x0f77b0,0,h-depth+.012,z,2*x+.08,.022,2*d+.05);
 for(let i=-2;i<=2;i++)k.box(0xa5ebfa,i*x*.34,h-depth+.025,z,.041,.014,2*d);
 for(let s of sides){
  if(b.level){
   k.box(0x155084,s*(x+.074),h-depth/2,z,.162,depth,2*d+.31);
   k.box(0x155084,0,h-depth/2,z+s*(d+.074),2*x+.27,depth,.162);
   for(let j=-5;j<=5;j++)k.rod(strip,s*(x+.195),h-depth/2,z+j,.027,depth,'warm')
  }
  k.box(white,s*(x+.116),h+.007,z,.248,.069,2*d+.33);
  k.box(white,0,h+.012,z+s*(d+.119),2*x,.069,.246);
  k.box(cyan,s*(x-.021),h-.175,z,.05,.092,2*d,'warm');
  k.box(cyan,0,h-.175,z+s*(d-.021),2*x,.092,.05,'warm');
  for(let j=-d+1;j<d;j+=1.5)k.ball(0xabecff,s*(x-.026),h-.39,z+j,.077,'warm');
  for(let a of [x-.73,x-.12]){
   const point=t=>[s*a,h+.59+.31*sin(t),z+d-.097+.31*cos(t)];
   for(let j=0;j<12;j++)k.span(silver,point(j*PI/12),point((j+1)*PI/12),.039,'metal');
   k.rod(silver,s*a,h+.284,z+d+.213,.04,.64,'metal');k.rod(silver,s*a,h-.466,z+d-.407,.04,2.15,'metal')
  }
  for(let j=1;j<=5;j++)k.box(silver,s*(x-.425),h-.288*j,z+d-.407,.66,.055,.164,'metal')
 }
}
function lounger(k,o){
 const s=Math.sign(o.x),h=o.level?H:L,x=o.x,z=o.z;
 k.box(0x8b563a,x+.22*s,h+.138,z,1.96,.24,1.44,'wood');
 k.box(strip,x+.22*s,h+.112,z,2.04,.052,1.5,'warm');
 k.box(0xf9f3df,x,h+.299,z,1.57,.238,1.48);
 k.box(0xf3e5d6,x+.998*s,h+.686,z,.885,.197,1.48,'solid',0,0,s*.797);
 k.box(0xd5b192,x-.689*s,h+.423,z,.196,.044,1.496);
 for(let t of sides){
  k.add('rod','solid',0x37274a,x+s*.571,h+.54,z+t*.35,.128,.619,.128,0,PI/2);
  k.add('rod','metal',gold,x+s*.571,h+.54,z+t*.529,.129,.026,.129,0,PI/2)
 }
}
function restaurant(k){
 for(let {x,z} of tables){
  let s=Math.sign(x);
  k.rod(gold,x,L+.366,z,.068,.732,'metal');
  k.rod(navy,x,L+.05,z,.45,.072);
  k.rod(gold,x,L+.739,z,.703,.068,'metal');k.rod(china,x,L+.787,z,.714,.069);
  k.rod(ink,x,H-.718,z,.019,1.171);k.add('taper','warm',strip,x,H-1.372,z,.271,.37,.271);
  k.rod(gold,x,L+.952,z,.052,.284,'metal');k.ball(0xffe4a5,x,L+1.138,z,.084,'warm');
  for(let d of sides){
   let u=z+d*.99;
   k.box(0x215268,x,L+.376,u,.594,.153,.562);
   k.box(0x215268,x,L+.698,u+d*.29,.594,.724,.098,'solid',0,d*.083);
   for(let r of sides)for(let f of sides)k.rod(gold,x+.236*r,L+.18,u+.227*f,.029,.36,'metal');
   k.rod(white,x,L+.839,z+d*.39,.195,.036);
   k.rod(0xc57944,x,L+.869,z+d*.39,.113,.044);k.ball(0x8cab49,x-.094,L+.88,z+d*.41,.041);
   k.rod(silver,x+.241*d,L+.904,z+.213*d,.01,.17);k.ball(0xbb6b56,x+.241*d,L+1,z+.213*d,.059,'solid',.087);
   k.box(silver,x+.252*d,L+.832,z+.445*d,.019,.016,.263,'metal')
  }
  k.rod(silver,s*7.52,L+rise/2,z,.079,rise,'metal');
  for(let j=0;j<5;j++)k.rod(j%2?0xf4cf96:0xfff1ce,s*7.455,L+rise/2,z+.16*j,.105,rise-.13)
 }
 for(let s of sides){
  k.box(white,s*7.51,L+.253,17.73,.16,.49,18.04);
  k.box(0x6ba6d0,s*7.55,L+2.156,17.73,.048,4.23,18,'glass');
  k.box(strip,s*7.38,H-.308,17.73,.063,.065,18.19,'warm');
  for(let z=9;z<27;z+=1.46)k.rod(navy,7.51*s,L+2.16,z,.036,4.32)
 }
 sign(k.parent,'Ocean Grill',0,L+3.14,9.993,4.55,.77,PI)
}
function glasshouse(k){
 // Tall glazed winter garden with a curved, glazed crown and overlooking balconies.
 const r=6.34,top=L+6.93,end=-26.92,len=21,mid=end+len/2;
 let pts=[],ids=[];
 const pt=(a,z)=>[r*cos(a),top+2.77*sin(a),z];
 for(let i=0;i<=36;i++){
  let a=PI*i/36;pts.push(...pt(a,end),...pt(a,end+len));
  if(i){let j=i*2;ids.push(j-2,j,j-1,j-1,j,j+1)}
  if(i%4===0)k.span(white,pt(a,end),pt(a,end+len),.048,'metal');
 }
 const roof=new T.BufferGeometry();roof.setAttribute('position',new T.Float32BufferAttribute(pts,3));roof.setIndex(ids);roof.computeVertexNormals();
 mesh(k.parent,roof,k.m.glass);
 for(let j=0;j<=8;j++){
  let z=end+len*j/8;
  for(let i=0;i<28;i++)k.span(j%2?silver:white,pt(PI*i/28,z),pt(PI*(i+1)/28,z),.061,'metal');
  for(let s of sides){
   k.rod(silver,s*r,L+3.475,z,.072,6.95,'metal');
   k.ball(0xb5edff,s*6.11,L+3.57,z,.088,'warm')
  }
 }
 for(let s of sides){
  k.box(white,s*r,L+3.98,mid,.258,.625,len);
  k.box(strip,s*6.26,L+3.65,mid,.16,.042,len,'warm');
  k.box(white,s*r,top,mid,.165,.136,len);
  k.box(0x91ccf3,s*r,L+3.45,mid,.04,6.95,len,'glass');
 }
 for(let z of [end,mid+len/2]){
  const g=new T.CircleGeometry(1,36,0,PI).scale(r,2.77,1);mesh(k.parent,g,k.m.glass,0,top,z);
  k.box(white,0,H-.289,z,12.87,.62,.21);
  k.box(white,0,top,z,12.8,.157,.17);
  k.box(0x91ccf3,0,H+1.29,z,12.69,2.64,.04,'glass');
  for(let i=-5;i<=5;i++)k.rod(ink,i*1.249,H+1.32,z,.042,2.61);
  for(let s of sides){
   k.box(0x91ccf3,s*4.36,L+1.95,z,4.06,3.94,.045,'glass');
   for(let x of [2.32,4.36])k.rod(ink,s*x,L+1.98,z,.052,4.03)
  }
 }
 for(let j=-19;j<=19;j++){
  let c=.5+.5*cos(j*.51);
  k.box(j%2?0xcc8757:0xfada99,j*.323,L+3.43,end-.18,.352,6.95,.31,'wood',.32*cos(j*PI));
  if(j%3===0)k.rod(strip,j*.323,L+4.94,end+.04,.014,2.18,'warm');
 }
 for(let s of sides){
  k.box(ink,s*4.44,L+.58,end+.35,3.65,1.16,.78);
  k.box(strip,s*4.44,L+1.12,end+.35,3.72,.061,.852,'warm');
  glow(k.parent,s*2.21,H+1.14,end+.42,5.9,0xff9941,3.5)
 }
 sign(k.parent,'Glasshouse',0,H-.281,end+len+.135,3.07,.516)
}
function promenade(k){
 const deck=(x1,x2,z1,z2)=>{
  k.box(teak,(x1+x2)/2,H-.113,(z1+z2)/2,x2-x1,.226,z2-z1,'wood');
  k.box(white,(x1+x2)/2,H-.239,(z1+z2)/2,x2-x1,.047,z2-z1)
 };
 for(let s of sides){
  deck(s===1?6.34:-8.96,s===1?8.96:-6.34,-26.92,7.19);
  deck(s===1?3.06:-8.96,s===1?8.96:-3.06,10.25,22.25);
  const x=8.95*s;
  rail(k,[x,H,-29.9],[x,H,24]);
  rail(k,[x,H,24],[s*7.19,H,28.48]);
  rail(k,[s*6.34,H,-5.92],[s*6.34,H,7.19]);
  rail(k,[s*6.34,H,-26.92],[s*6.34,H,-5.92]);
  k.box(white,x,H-.173,-2.95,.154,.392,53.91);
  k.box(0x8ddaff,x+s*.026,H-.36,-2.95,.165,.054,53.91,'warm');
  const q=stairs.x*s;
  const n=26,d=(stairs.end-stairs.start)/n;
  for(let j=0;j<n;j++){
   const h=L+rise*(j+1)/n,z=stairs.start+d*(.5+j);
   k.box(0x9c6940,q,h-.092,z,stairs.w,.184,d+.012,'wood');
   k.box(strip,q,h-.048,z-d*.5,stairs.w,.037,.033,'warm');
  }
  for(let a of sides){
   const x=q+a*stairs.w/2;
   k.span(white,[x,L-.02,stairs.start],[x,H-.18,stairs.end],.112,'metal');
   rail(k,[x,L+.046,stairs.start],[x,H,stairs.end],false)
  }
  k.rod(white,s*8.83,L+rise/2,-29.77,.14,rise);
  for(let z of [-24.6,-16.82,-9.2,-4.1,5.5,8.78,17.32,23.45])k.rod(white,s*8.85,L+rise/2,z,.081,rise);
 }
 deck(-8.96,8.96,-29.91,-26.92);deck(-8.96,8.96,7.19,10.25);
 deck(-8.96,8.96,22.25,24);
 // Matching chamfered bow overhangs, closed fascia under the upper sun deck.
 const shape=new T.Shape();shape.moveTo(-8.96,24);shape.lineTo(8.96,24);shape.lineTo(7.19,28.5);shape.lineTo(-7.19,28.5);shape.closePath();
 const cap=new T.ExtrudeGeometry(shape,{depth:.264,bevelEnabled:false}).rotateX(PI/2);
 mesh(k.parent,cap,new T.MeshStandardMaterial({color:teak}),0,H,0);
 rail(k,[-8.95,H,-29.9],[8.95,H,-29.9]);rail(k,[-7.19,H,28.48],[7.19,H,28.48]);
 // The lounge above the main concourse supports the sculpted blue funnel.
 k.box(white,0,H-.176,2.69,6.92,.352,9);
 k.box(strip,0,H-.37,2.69,6.29,.046,8.72,'warm');
 k.box(ink,0,H+1.68,3.07,6.81,3.38,8.23,'metal');
 k.box(white,0,H+3.46,3.12,7.16,.252,8.68);
 k.box(0xffd579,0,H+1.58,7.201,3.74,2.82,.066,'warm');
 for(let i=-9;i<=9;i++){
  k.box(i%2?0xac6340:0x654434,i*.186,H+1.59,7.25,.054,2.92,.096,'wood',.44);
 }
 for(let s of sides){
  for(let j=0;j<8;j++)k.box(j%2?0xffd781:ink,s*2.6,H+.237+.402*j,7.219,1.05,.071,.096,j%2?'warm':'metal');
  k.rod(white,s*3.21,H+1.69,7.25,.135,3.35);
  glow(k.parent,s*1.24,H+2.66,7.34,4.22,0xffb557,3.4)
 }
 for(let z of [-1.23,7.551]){
  sign(k.parent,z<0?'Sky Pool  ↑':'Sky Pool',0,H+2.97,z,3.52,.576,z<0?PI:0)
 }
 const ring=(col,h,rx,rz,d,mat='metal')=>k.add('rod',mat,col,0,H+h,3.08,rx,d,rz);
 ring(ink,7.01,3.02,2.46,6.86);
 for(let j=0;j<37;j++){
  let f=j/36,l=3.78+j*.179,w=3.92-.82*f;
  ring(j%4?0x789fc5:0x4db1ff,l,w,w*.79,.091,j%4?'metal':'warm')
 }
 ring(ink,10.459,3.14,2.49,.38);ring(0xa1dbff,10.692,2.895,2.22,.061,'warm');
 ring(ink,11.117,1.85,1.72,.81);
 for(let s of sides){
  k.box(0x84c0ed,0,H+6.95,3.08+2.77*s,1.19,6.86,.35,'metal',0,-s*.097);
  for(let v of sides)k.box(cyan,.612*v,H+6.95,3.08+2.77*s,.06,6.86,.42,'warm',0,-s*.097)
 }
 k.rod(ink,0,H+11.98,3.08,.156,1.88);k.ball(0xffcd87,0,H+12.94,3.08,.121,'warm');
}
function perimeter(k){
 // Leave the single starboard opening clear for the retractable gangway.
 for(let s of sides){
  const pts=[-half,-110,-100,-87,-60,-1.25,1.25,50,79.33,87,94,100,106.66,109,111,113,115,116,117,half];
  for(let i=1;i<pts.length;i++){
   const a=pts[i-1],b=pts[i];
   if(s===1&&a===-1.25)continue;
   rail(k,[s*(width(a)-.083),L,a],[s*(width(b)-.083),L,b],false)
  }
  rail(k,[-width(s*half)+.083,L,s*half],[width(s*half)-.083,L,s*half],false);
  for(let i=0;i<6;i++){
   const z=-25.8+i*4.24;
   k.rod(white,s*8.778,L+.2,z,.152,.403);k.ball(strip,s*8.778,L+.473,z,.096,'warm')
  }
  sign(k.parent,'A U R O R A',s*(beam+.001),4.371,15.37,4.02,.7,s*PI/2);
 }
 for(let o of plant){
  let {x,z}=o,h=o.level?H:L;
  k.add('taper','metal',ivory,x,h+.32,z,.39,.64,.39);k.rod(gold,x,h+.632,z,.302,.06,'metal');
  for(let i=0;i<11;i++){
   const a=2*PI*i/11;
   k.add('leaf','solid',i%2?0x55986c:0x266553,x+.231*sin(a),h+.982+.12*cos(i*3.1),z+.231*cos(a),.072,.439,.098,a,.63+.27*cos(i*3.1))
  }
 }
}
export function liner(root,m,U){
 const parts=group(root);skin(root,U);
 const k=new Kit(parts,m);
 for(let b of pools)pool(k,U,b);
 grandDeck(k);promenade(k);glasshouse(k);restaurant(k);perimeter(k);
 for(let o of lounge)lounger(k,o);
 const mat=trimShader(U);
 k.finish();
 for(let o of parts.children)if(o.isInstancedMesh&&o.material===m.cs.solid)o.material=mat;
 const gate=group(root,beam-.08,L,0),g=new Kit(gate,m);
 rail(g,[0,0,-1.25],[0,0,1.25],false);g.finish();
 return u=>{gate.position.y=L-1.22*(1-u)}
}
export function bridge(root,m){
 const a=group(root,-222.06,portY,quay[1]),k=new Kit(a,m);
 const x=gangway+222.06+.035,y=L+sea-portY;
 const n=23;
 for(let i=0;i<n;i++){
  k.box(teak,x*(i+.5)/n,(i+1)*y/n-.099,0,-x/n+.019,.199,2.11,'wood');
  k.box(strip,x*i/n,(i+1)*y/n-.032,0,.024,.04,2.04,'warm')
 }
 for(let s of sides)rail(k,[0,.14,s],[x,y,s],false);
 k.finish();return u=>{a.scale.x=1-.78*u;a.rotation.z=-1.12*u}
}
// Terraced stateroom galleries flank the two-story atrium. The central walks stay open.
function grandDeck(k){
 for(const s of sides)for(const j of sides){
  let x=s*18,z=j*43;
  k.box(navy,x,L+6.4,z,9.3,12.8,48.6);
  for(let i=0;i<4;i++){
   const y=L+3.23*i;
   k.box(white,x,y+3.12,z,10.12,.26,49.13);
   k.box(gold,x,y+2.95,z,10.09,.046,49,'metal');
   for(let d of sides){
    const u=x+4.69*d;
    for(let h=0;h<14;h++){
      const v=z-22.51+h*3.46;
      k.box((h*7+i*13+(s===j?3:0))%5===0?ink:0xffcd85,u,y+1.54,v,.084,2.49,3.18,'warm');
      k.box(white,u,y+1.54,v+1.64,.13,2.96,.11);
      k.box(0x76bbce,u+d*.31,y+.71,v,.05,1.09,3.31,'glass')
    }
    k.span(ivory,[u+.34*d,y+1.28,z-24.21],[u+.34*d,y+1.28,z+24.21],.032)
   }
   for(let h=-2;h<=2;h++)k.box(h%2?ink:0xe3b574,x+h*1.72,y+1.59,z-24.37*j,1.45,2.3,.11,'warm')
  }
  for(let n=0;n<3;n++)k.box(n===0?silver:ivory,x,L+13.11+n*.56,z,10-n*1.79,.59,49-n*4);
  for(let i=-3;i<=3;i++){
   const v=z+6*i;
   k.ball(0xff7a47,24.14*s,L+5.86,v,1.25,'solid',1.08,2.73);
   k.ball(white,24.14*s,L+6.36,v,1.26,'solid',.89,2.61);
   k.box(ink,25.35*s,L+6.21,v,.06,.38,2.7)
  }
  for(let i=0;i<3;i++)k.box(i%2?strip:white,x,L+13.27+i*.69,z,10.6-i*2.35,.29,47-5*i,i%2?'warm':'solid');
  const u=10.3*s;
  k.rod(white,u,L+3.62,74*j,.32,7.24);k.ball(strip,u,L+7.24,74*j,.63,'warm');
  sign(k.parent,j>0?'Moonlight Stage':'Shuffleboard',x,L+4.41,j*18.49,8,1.12,j>0?PI:0)
 }
 for(let i=0;i<3;i++){
   k.rod(i===1?gold:navy,0,L+.019+i*.037,73,8.21-i*.48,.037);
   for(let j=0;j<25;j++)k.ball((i+j)%2?strip:cyan,(8.09-i*.48)*sin(TAU*j/25),L+.043+i*.037,73+(8.09-i*.48)*cos(TAU*j/25),.071,'warm')
 }
 for(let s of sides)for(let j of [-1,1]){
   const z=j*10;
   k.span(strip,[s*29,L+.015,z],[s*10,L+.015,z],.033,'warm');
   sign(k.parent,j===1?'Ocean Grill  ·  Sky Pool':'Glasshouse  ·  Spa',s*15,L+1.77,z,5.41,.81,j===1?PI:0);
   k.rod(navy,s*15,L+.67,z,.061,1.39)
 }
 k.box(0x124951,0,L+.018,-83,20,.036,32);
 for(let i=-5;i<=5;i++)k.box(white,2*i,L+.039,-83,.06,.014,32);
 for(let [i,z] of [-92,-89.26,-86.74,-84,-71].entries())k.box(i<4?gold:white,0,L+.051,z,20,.013,.067,'warm');
 for(let i=0;i<5;i++){
  const p=i/4;
  k.span(gold,[-10+p*20,L+7.35,74],[0,L+10.3,80],.028,'metal')
 }
}
