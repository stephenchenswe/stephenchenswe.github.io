import * as T from './vendor/three/build/three.module.js';
import {halls,local,trees,palms,parasols,lights,stalls,vases} from '../../atelier/shore.js?v=777';
const pi=Math.PI,tau=2*pi,signs=[-1,1];
const ivory=0xffe6bf,oak=0x6c3829,iron=0x29334a,gold=0xe6a652,slate=0x38506a,glass=0xffc165,rose=0x882d40;
export function village(parent,skins){
 const group=(x=0,z=0,yaw=0,p=parent)=>{const a=new T.Group();a.position.set(x,0,z);a.rotation.y=yaw;p.add(a);return a};
 const doorways=[],seasons=new Map();
 let seed=27;
 const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
 const shapes={
  cube:new T.BoxGeometry(),column:new T.CylinderGeometry(1,1,1,12),
  spike:new T.ConeGeometry(1,1,12),spire:new T.ConeGeometry(1,1,8),
  pot:new T.CylinderGeometry(1,.63,1,12),bowl:new T.CylinderGeometry(.74,1,1,16),
  globe:new T.SphereGeometry(1,10,7),bud:new T.IcosahedronGeometry(1,0),bush:new T.IcosahedronGeometry(1,1),
  arch:new T.TorusGeometry(1,.078,6,20,pi),ring:new T.TorusGeometry(1,.091,6,32),
  wedge:new T.CylinderGeometry(.031,1,1,4,1,false,0,pi/6),
 };
 const frond=new T.PlaneGeometry(1,1,2,18),p=frond.attributes.position;
 for(let i=0;i<p.count;i++){
   const a=p.getX(i),t=p.getY(i)+.5;
   p.setXYZ(i,t,Math.sin(t*pi)*.18-.204*t-Math.abs(a)*.077,Math.sin(t*pi)**.62*a*.271*(i%6<3?.69:1))
 }
 frond.computeVertexNormals();shapes.frond=frond;
 const obj=new T.Object3D(),buckets=new Map();
 function put(g,m,color,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  const k=g+' '+m;
  if(!buckets.has(k))buckets.set(k,[]);
  obj.position.set(x,y,z);obj.rotation.set(rx,ry,rz,'YXZ');obj.scale.set(w,h,d);obj.updateMatrix();
  buckets.get(k).push([obj.matrix.clone(),color])
 }
 function batch(target){
  for(const [key,data] of buckets){
   const [g,m]=key.split(' '),o=new T.InstancedMesh(shapes[g],skins[m],data.length);
   data.forEach(([matrix,c],i)=>{o.setMatrixAt(i,matrix);o.setColorAt(i,new T.Color().setHex(c).convertLinearToSRGB())});
   target.add(o)
  }
  buckets.clear()
 }
 const box=(c,x,y,z,w,h,d,m='trim',rz=0,rx=0,ry=0)=>put('cube',m,c,x,y,z,w,h,d,rx,ry,rz);
 const pole=(c,x,y,z,r,h,m='trim',shape='column')=>put(shape,m,c,x,y,z,r,h,r);
 const ball=(c,x,y,z,r,b=r,d=r,m='trim',shape='globe',ry=0,rz=0)=>put(shape,m,c,x,y,z,r,b,d,0,ry,rz);
 function column(x,z,h,r=.245){
  pole(ivory,x,h/2,z,r,h,'stone');
  for(const f of [.11,.31,h-.35,h-.11])pole(f<.2||f>h-.26?ivory:gold,x,f,z,r*1.47,.19);
  box(ivory,x,h-.06,z,r*3.5,.19,r*3.5,'stone');
 }
 function lancet(x,y,z,r,h,accent=glass){
  box(iron,x,y+h/2,z,2*r+.11,h,.15);
  ball(iron,x,y+h,z,r+.05,r,.076);
  for(const s of signs){
   box(accent,x+s*r*.48,y+h/2,z,.82*r,h-.13,.17,'emit');
   box(ivory,x+s*r,y+h/2,z,.11,h+.13,.24,'stone')
  }
  ball(accent,x,y+h,z,r*.87,r*.86,.088,'emit');
  box(iron,x,y+h*.62,z,.056,h*1.33,.206);box(iron,x,y+h*.57,z,1.99*r,.073,.207);
  box(iron,x,y+h,z,1.97*r,.07,.21);box(ivory,x,y,z,2*r+.36,.143,.44,'stone');
  put('arch','trim',ivory,x,y+h,z,r,r,1.45);
 }
 function roseWindow(x,y,z,r){
  ball(iron,x,y,z,r,r,.15);
  for(let i=0;i<12;i++){
   const a=i*tau/12;
   ball([0xe7514d,0x37a5ca,0xe99258,0x7770cf][i%4],x+r*.62*Math.cos(a),y+r*.62*Math.sin(a),z,.282*r,.129*r,.188,'emit','globe',0,a);
  }
  for(const a of [.3,1])put('ring','trim',ivory,x,y,z,r*a,r*a,2.53);
  ball(0xffdf86,x,y,z,r*.23,r*.23,.21,'emit')
 }
 function tower(x,z,h,w){
  box(0xb58d73,x,h/2,z,w,h,w,'stone');
  for(const y of [.34,h-3.55,h-.42,h])box(ivory,x,y,z,w+.36,.29,w+.36,'stone');
  for(const s of signs){
    column(x+s*(w/2-.09),z-w/2,h,.168);
    lancet(x,h-3.31,z+s*w*.5,.646,1.65)
  }
  pole(slate,x,h+2.94,z,w*.91,6.02,'tile','spire');
  pole(gold,x,h+6.17,z,.051,1.1);ball(gold,x,h+6.68,z,.148);
 }
 function roof(x,z,y,w,d,color=slate){
  const angle=.64;
  for(const s of signs)box(color,x+s*w*.25,y+Math.tan(angle)*w*.25,z,w*.5/Math.cos(angle)+.37,.3,d,'tile',-s*angle);
  box(gold,x,y+Math.tan(angle)*w*.5,z,.28,.27,d)
 }
 function hall(h){
  const {x,z,s,w,d}=h,bld=group(x,z,s*pi/2),chapel=!s,wall=chapel?0xc9a284:s>0?0xd4a47e:0xb87759;
  const roofline=chapel?9.3:9.86;
  for(const side of signs){
   box(wall,side*(w+1.52)*.5,roofline/2,0,w-1.52,roofline,.43,'stone');
   box(wall,side*w,roofline/2,d/2,.46,roofline,d,'stone');
   for(let l=0;l<2;l++)for(let a=3.05;a<w-.5;a+=2.54)lancet(side*a,l?5.44:.99,-.223,.743,l?2.12:2.21,l?0x6995aa:0xecac5b);
   for(const y of [.33,4.65,roofline-.23]){
    box(ivory,side*(w+1.5)/2,y,0,w-1.5,.34,.75,'stone');
    box(ivory,side*w,y,d/2,.68,.34,d,'stone');
   }
   for(let a=3;a<d-1.3;a+=2.9){
    column(side*(chapel?5.7:9.69),a,roofline);
    box(0xc39771,side*w,2.48,a,.77,3.31,1.8,'stone');
    box(0xffcc7f,side*w,2.44,a,.78,2.98,1.54,'emit');
    for(let r=-1;r<=1;r++)box(iron,side*w,2.48,a+.75*r,.83,3.07,.065);
    box(iron,side*w,2.48,a,.83,.071,1.60);
   }
   if(chapel){
    tower(side*(w-1.06),-.77,13.56,2.79);
    for(let i=0;i<5;i++){
     const a=4+i*2.18;
     box(oak,side*3,.47,a,3.53,.14,.57,'wood');box(oak,side*3,.78,a-.28,3.64,.63,.11,'wood');
     for(const u of [1.37,4.63]){box(oak,side*u,.53,a,.15,1.06,.68,'wood');ball(gold,side*u,1.11,a,.088)}
    }
   }else{
    for(let a=2.2;a<d-1;a+=2.64){
     box(oak,side*9.21,1.75,a,.80,3.5,2.48,'wood');
     for(let i=0;i<6;i++){
      box(0xbb8452,side*8.86,.28+i*.55,a,.61,.064,2.52,'wood');
      for(let j=0;j<15;j++){
       const hh=.23+.22*rand();
       box([0x8b2930,0x2c5c59,0x2e344f,0x904d22,0xcf9844][Math.floor(rand()*5)],side*8.67,.321+i*.55+hh/2,a-1.05+j*.15,.33,hh,.133);
      }
     }
    }
    for(let j=0;j<3;j++){
     const q=4+j*3.37;
     box(0xc1814f,side*4.52,.829,q,3.58,.128,1.06,'wood');
     for(const k of [3.13,5.83])for(const a of signs)box(oak,side*k,.408,q+a*.37,.111,.816,.112,'wood');
     for(const k of [3.45,4.5,5.56]){
      box(oak,side*k,.45,q-.82,.63,.89,.54,'wood');
      box(ivory,side*k,.924,q,.58,.042,.36);box(rose,side*k,.955,q,.62,.032,.366);
      pole(gold,side*k,.214+1,q+.28,.037,.59);pole(0xffbc5d,side*k,1.56,q+.28,.177,.225,'emit','bowl');
     }
    }
   }
   for(const a of [1.7,w-.24])column(side*a,-.36,roofline,.238);
  }
  for(const z of [0,d])for(let i=0;i<15;i++)box(wall,0,roofline+.37*i,z,(w-.496*i)*2,.38,.39,'stone');
  box(wall,0,(roofline+3.93)*.5,0,3.044,roofline-3.93,.43,'stone');
  box(wall,0,roofline*.5,d,w*2,roofline,.5,'stone');
  roof(0,d/2,roofline,2*w+1,d+2,chapel?slate:s===1?0x743539:slate);
  roseWindow(0,6.97,-.23,1.79);roseWindow(0,5.55,d-.26,2.45);
  for(let q=2;q<d-1;q+=3.21){
   box(oak,0,roofline-.24,q,w*2,.31,.29,'wood');
   pole(iron,0,roofline*.5+2.19,q,.036,roofline-4.38);
   put('ring','trim',gold,0,4.52,q,.94,.94,1,pi/2);
   for(let i=0;i<9;i++){
    const u=tau*i/9;ball(0xffcb69,.94*Math.sin(u),4.67,q+.94*Math.cos(u),.075,.195,.075,'emit')
   }
  }
  for(const s of signs){
   box(0x702838,s*2.12,5.25,-.424,.77,3.52,.085);
   put('cube','trim',gold,s*2.12,4.56,-.481,.457,.457,.061,0,0,pi/4)
  }
  box(oak,0,.554,d-2.816,3.54,1.11,1.035,'wood');box(ivory,0,1.159,d-2.816,3.85,.165,1.19,'stone');
  put('cube','emit',0xffbc4d,0,1.69,d-2.816,.39,.39,.39,.54,.66,.71);
  for(const s of signs){
   pole(gold,s*1.26,1.54,d-2.8,.065,.63);ball(0xffde88,s*1.26,1.94,d-2.8,.075,.214,.075,'emit');
   box(ivory,s*1.62,1.97,-.13,.26,3.94,.69,'stone')
  }
  box(ivory,0,4.11,-.241,3.46,.32,.86,'stone');batch(bld);
  const hinges=signs.map(s=>{
   const hinge=group(s*1.5,0,0,bld);
   box(oak,-s*.75,1.96,0,1.50,3.93,.142,'wood');
   for(const a of [.35,1.69,3.49])box(iron,-s*.75,a,0,1.504,.12,.16);
   for(const a of [.19,1.32])box(gold,-s*a,1.99,0,.047,3.44,.173);
   ball(gold,-s*1.24,1.17,0,.105,.117,.226);batch(hinge);
   return hinge
  });
  doorways.push({h,hinges,open:0})
 }
 for(const h of halls)hall(h);
 for(const s of signs){
  for(let x=4.2;x<16;x+=2.97){
   column(x*s,32,4.42,.24);
   put('arch','stone',ivory,s*(x+1.485),3.19,32,1.49,1.44,2.39)
  }
  box(0xd8b79a,10.05*s,4.85,32,12.15,.39,.79,'stone');box(slate,10.05*s,5.13,32,12.32,.19,1.14,'tile');
  tower(s*15.72,32.45,9.05,3.15);
  column(s*3.93,32,6.55,.463);pole(slate,s*3.93,7.19,32,.77,1.57,'tile','spike');
  for(let i=0;i<6;i++){
   const x=s*(23+i*9),z=33+rand()*3,h=4+rand()*3;
   box([0xce7553,0xe4be8b,0xb7a99b][i%3],x,h*.5,z,8.7,h,6,'stone');roof(x,z,h,8.85,6.98,0x86403c);
   for(let j=-1;j<=1;j++)lancet(x+2.56*j,h-3,z-3.028,.73,1.62);
  }
 }
 put('arch','stone',0xf2c688,0,4.22,32,3.89,2.37,5);
 for(const [x,z] of lights){
  pole(iron,x,1.49,z,.072,2.98);pole(iron,x,.31,z,.172,.62,'trim','bowl');
  pole(gold,x,2.7,z,.141,.14);pole(0xffcc7e,x,3.084,z,.247,.63,'emit','pot');
  pole(iron,x,3.559,z,.328,.37,'trim','spike');ball(gold,x,3.81,z,.064)
 }
 for(const [x,z] of vases){
  pole(ivory,x,.316,z,.33,.632,'stone');pole(0x356286,x,.908,z,.388,.627,'trim','pot');
  for(const y of [.628,1.18])pole(gold,x,y,z,y*.187+.191,.102);
  for(let j=0;j<20;j++){
   const a=j*2.4,r=rand()*.5;
   ball([0xeb5666,0xffb985,0x547147,0x3e6454,0xc273a4][j%5],x+r*Math.cos(a),1.62-r*.65,z+r*Math.sin(a),.154,.122,.154,'leaf','bud')
  }
 }
 for(const [y,r] of [[.237,2.5],[.494,2.291],[1.75,1.13],[2.65,.651]]){
  pole(ivory,-6.9,y,47,r,.27,'stone','pot');pole(0x69cdc5,-6.9,y+.149,47,r*.947,.038);
  if(y>.5)for(let j=0;j<17;j++)pole(0x94dad7,-6.9+r*.932*Math.cos(j*2.63),y-.51,47+r*.932*Math.sin(j*2.63),.012,.964)
 }
 pole(ivory,-6.9,1.49,47,.264,2.98,'stone');ball(gold,-6.9,3.157,47,.29);
 for(const s of signs)for(let i=0;i<15;i++){
   const x=s*(10.36+rand()*42),z=63+rand()*20;
   ball(0x516843,x,2.64,z,3.4+rand()*2,3.5+rand()*3,3.8,'leaf','bush');
   if(i%2) tower(x,z+5.63,10+rand()*7,4.55);
 }
 for(let i=0;i<56;i++){
   const a=tau*i/56,scale=6+rand()*11;if(Math.cos(a)<-.52)continue;
   ball([0x4e7270,0x475966,0x63827c][i%3],Math.sin(a)*106,-6.43,37+Math.cos(a)*106,scale,scale*(.48+rand()),scale,'leaf','bush',a);
 }
 batch(group());

 function beach(){
  for(const [x,z] of palms){
   const h=4.48+rand()*2.48,t=rand()-.5;
   for(let i=0;i<18;i++)pole(i%2?0xae7a55:0x8e664e,x+t*i/18,h*(i+.5)/18,z,.256-.086*i/18,h/17.01,'wood','column');
   for(let i=0;i<18;i++){
     const a=i*2.4,l=2.36+rand()*1.4;
     put('frond','leaf',[0x4d923d,0x206243,0x79a543][i%3],x+t,h,z,l,l,l,0,a,.026+.421*rand())
   }
   for(let i=0;i<4;i++)ball(0x7b452b,x+t+.238*Math.sin(i*1.57),h-.27,z+.238*Math.cos(i*1.57),.16,.19,.15);
  }
  for(const [j,[x,z]] of parasols.entries()){
   const tone=[0xbb3e45,0x266480,0xe48b37,0x2c937e,0xbe584d][j%5];
   pole(oak,x,1.18,z,.041,2.36,'wood');ball(gold,x,2.431,z,.084);
   for(let i=0;i<12;i++)put('wedge','trim',i%2?tone:0xfff3e0,x,2.096,z,1.448,.608,1.448,0,i*tau/12);
   for(const s of signs){
    for(const u of signs)box(oak,x+s*.58+u*.348,.217,z,.065,.409,1.89,'wood');
    box(ivory,x+s*.58,.434,z,.671,.066,1.83);box(tone,x+s*.58,.638,z+.61,.688,.095,.724,'trim',0,-.68);
    box(tone,x+s*.58,.485,z-.2,.435,.061,.58);
   }
  }
  for(let i=0;i<39;i++){
   const z=-3.126-.26*i;
   box(i%3?0x916340:0x9f7451,6.55,Math.min(.38,.2*(-z-2.96))-.078,z,2.12,.143,.248,'wood');
   if(i%5===1)for(const s of signs){
    pole(oak,6.55+s*.927,-.029,z,.082,2.24,'wood');pole(ivory,6.55+s*.927,1.066,z,.092,.127)
   }
  }
  for(let i=-4;i<5;i++){
   const x=i*12+3.26,z=-24-rand()*22;
   ball(i%2?0x833325:0x31485c,x,.143,z,2.26,.506,.666,'wood');
   pole(oak,x,2.606,z,.051,5.2,'wood');
   for(let n=0;n<17;n++){
    const w=1.82-.104*n;
    box(n===4||n===6?0xdb6745:ivory,x+w*.5,.949+n*.224,z,w,.23,.048);
    box(ivory,x-w*.41,1.12+n*.192,z,w*.71,.196,.048)
   }
  }
  for(let i=0;i<51;i++){
   const x=rand()*151-75,z=-42-rand()*58;
   if(Math.abs(x)>19){
    const y=rand()*4.28;
    ball(0x506170,x,-.39,z,6.59,y,5.819,'stone','bush');
    for(let j=0;j<6;j++)ball(0x3a6a51,x+(rand()-.5)*6,y-.38,z+(rand()-.5)*4,2.73,.33+rand(),2.44,'leaf','bush');
   }
  }
 }
 function gardens(k){
  for(const [x,z] of trees){
   const h=4+3*rand();
   pole(0x563d32,x,h*.5,z,.382,h,'wood','bowl');
   for(let i=0;i<9;i++){
    const c=i*2.4,a=Math.cos(c),b=Math.sin(c),r=rand()*2.4+.58;
    box(0x765243,x+a*r*.48,h*.747,z+b*r*.48,2.4,.242,.247,'wood',.81,0,-c);
    ball((k===1?[0xfc96b5,0xffcbd9,0xe46894]:k===3?[0xe99a14,0xb34115,0xf17420]:[0xfffaff,0xdeeafa,0x99c0ca])[i%3],x+a*r,h*(.84+.23*rand()),z+b*r,2,1.65,1.9,'leaf','bush',c)
   }
  }
  for(let i=0;i<650;i++){
   const x=(i%2?1:-1)*(3.87+rand()*8.7),z=-40+rand()*61;
   if(k===1&&z< -2&&z> -20&&x<0)continue;
   ball(k===1?(i%3?0xf298aa:ivory):k===3?(i%3?0xcb6223:0xfcb23a):0xe7efff,x,.055,z,.097,.084,.169,'leaf','bud',rand()*tau)
  }
  if(k===1){
   for(let i=0;i<42;i++){
    const z=-19.2+.4*i,h=.05+.41*Math.cos((z+11)*pi/16.8);
    box(oak,-6,h-.101,z,3.17,.19,.394,'wood');
    for(const s of signs){
     if(i%4===0)pole(rose,-6+s*1.51,h+.44,z,.087,.907);
     box(rose,-6+s*1.51,h+.9,z,.133,.13,.433);
    }
   }
   for(const z of [15,10,5,0,-5,-10,-15,-20,-25,-30]){
    for(const s of signs){column(s*3.47,z,3.33);ball(0xe88bae,s*3.48,3.62,z,.66,.63,.82,'leaf','bush')}
    put('arch','stone',ivory,0,3.18,z,3.51,2.33,3);
    for(let i=0;i<9;i++)ball(i%2?0xffcacc:0xd57596,3.53*Math.cos(i*pi/8),3.19+2.39*Math.sin(i*pi/8),z,.57,.39,.47,'leaf','bush')
   }
  }else if(k===3){
   for(const [x,z] of stalls){
    for(const s of signs)for(const t of signs)column(x+s*1.57,z+t*1.2,2.48,.084);
    for(let j=0;j<10;j++)for(const s of signs)box(j%2?ivory:0xab233a,x-1.71+j*.38,2.93,z+.766*s,.379,.11,1.88,'trim',0,.56*s);
    box(oak,x,.49,z,3.36,.98,2.59,'wood');
    for(let j=0;j<27;j++){
     const u=x-1.29+.331*(j%9),v=z-.74+.696*Math.floor(j/9);
     ball(j%2?0xee8125:0xaa3519,u,1.134,v,.183,.167,.183,'leaf');pole(0x325f38,u,1.32,v,.036,.09);
    }
   }
  }else{
   for(let i=0;i<6;i++){
    pole(0x245550,-5,2.1+i*1.21,-12,3.29-i*.47,3.2,'leaf','spike');
    pole(0xebfaff,-5,2.45+i*1.21,-12,2.85-i*.42,3.04,'trim','spike');
   }
   for(let i=0;i<116;i++){
    const a=i*.377,r=3.32-i*.022;ball(i%2?0xffbd4a:0xff6155,-5+r*Math.sin(a),.66+i*.062,-12+r*Math.cos(a),.102,.142,.102,'emit')
   }
   ball(gold,-5,9.96,-12,.46,.57,.46,'emit','bud');
   for(let i=0;i<14;i++)for(const s of signs){
    const z=-37+i*4;pole(0xfffaff,s*9,3,z,2.24,6,'trim','spike');pole(0x316567,s*9,2.6,z,2.48,6,'leaf','spike')
   }
  }
 }
 return {
  doorways,
  update(w,dt){
   for(const door of doorways){
    const [u,v]=local(door.h,w.x,w.z);
    const target=1-T.MathUtils.smoothstep(Math.hypot(u,v),1.2,3.72);
    door.open+=(target-door.open)*(1-Math.exp(-dt*9));
    door.hinges.forEach((o,i)=>o.rotation.y=signs[i]*1.555*door.open)
   }
   if(!seasons.has(w.season)){
    seed=321+w.season;
    if(w.season===2)beach();else gardens(w.season);
    const root=group();batch(root);seasons.set(w.season,root)
   }
   for(const [k,g] of seasons)g.visible=k===w.season;
  },
  dispose(){for(const g of Object.values(shapes))g.dispose();parent.traverse(o=>{if(o.isInstancedMesh)o.dispose()})}
 }
}
