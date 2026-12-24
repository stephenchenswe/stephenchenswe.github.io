import * as T from '../vendor/three/build/three.module.js';
import {fade,v} from '../Animation/pose.js?v=193';

// The origin of each prop is in the player's grip. Keep detail geometry in meters.
function guitar(root,k,small){
  const {mat,mesh,box,ball,ring,tube,surface}=k;
  const edge=mat(0x391c16,.13,.31),finger=mat(0x301c18,.09,.47);
  const pearl=mat(0xf4dab0,.18,.35),gold=mat(0xd4a76b,.58,.37),string=mat(0xdad9cc,.53,.47);
  const body=new T.Shape();
  body.moveTo(-.743,0);
  if(!small){
    body.bezierCurveTo(-.738,.204,-.618,.249,-.524,.182);
    body.bezierCurveTo(-.422,.089,-.392,.169,-.335,.161);
    body.bezierCurveTo(-.236,.155,-.228,.069,-.229,0);
    body.bezierCurveTo(-.228,-.069,-.236,-.155,-.335,-.161);
    body.bezierCurveTo(-.392,-.169,-.422,-.089,-.524,-.182);
    body.bezierCurveTo(-.618,-.249,-.738,-.204,-.743,0);
  }else{
    body.bezierCurveTo(-.72,.116,-.71,.145,-.646,.144);
    body.bezierCurveTo(-.594,.144,-.494,.087,-.387,.091);
    body.bezierCurveTo(-.276,.098,-.247,.087,-.216,0);
    body.bezierCurveTo(-.254,-.127,-.33,-.097,-.413,-.119);
    body.bezierCurveTo(-.59,-.151,-.708,-.243,-.733,-.157);
    body.bezierCurveTo(-.746,-.104,-.743,-.06,-.743,0);
  }
  const rim=small?.034:.043;
  const grain=surface(root,1,1,c=>{
    const g=c.createLinearGradient(0,0,512,0);
    for(const [p,col] of (small?[[0,'#74331b'],[.4,'#ae5e2e'],[1,'#672b18']]:[[0,'#c87832'],[.4,'#ffc774'],[1,'#d18e41']]))g.addColorStop(p,col);
    c.fillStyle=g;c.fillRect(0,0,512,640);
    for(let i=0;i<490;i++){
      c.strokeStyle=i%5?'#5024122a':'#fff5af58';c.lineWidth=.5+(i%7)*.24;c.beginPath();
      for(let j=0;j<540;j+=8)c.lineTo(j,i*1.34+3*Math.cos(j*.011+Math.sin(i*.02))+Math.sin(j*.091+i*12)*.55);
      c.stroke();
    }
    c.fillStyle='#70341852';c.fillRect(0,320,512,1);
  });
  const top=grain.material;top.roughness=.35;grain.removeFromParent();grain.geometry.dispose();
  const geo=new T.ExtrudeGeometry(body,{depth:2*rim-.004,bevelThickness:.002,bevelSize:.0027,bevelSegments:3,curveSegments:20});
  const frame=new T.Mesh(geo,[top,edge]);frame.position.z=-rim+.002;root.add(frame);
  const p=geo.attributes.position,uv=geo.attributes.uv;
  for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)+.76)/.59,.5+p.getY(i)/.51);
  const rimLine=body.getSpacedPoints(106);
  for(const z of [-rim+.001,rim-.001])tube(root,small?gold:pearl,rimLine.map(u=>[u.x,u.y,z]),.002,144);
  const hole=small?-.443:-.419,rad=small?.037:.054;
  mesh(root,new T.CircleGeometry(rad,64),0x140e0d,hole,0,rim+.0009);
  for(let i=0;i<5;i++)ring(root,[edge,gold,edge,pearl,edge][i],hole,0,rim+.0013,rad+.00285*i,.0015);
  if(!small){
    const guard=new T.Shape();
    guard.moveTo(-.502,-.018);guard.bezierCurveTo(-.483,-.115,-.318,-.024,-.347,-.07);
    guard.bezierCurveTo(-.408,-.15,-.534,-.172,-.502,-.018);
    mesh(root,new T.ShapeGeometry(guard),mat(0x531814,.24,.29),0,0,rim+.0011);
  }else for(let j=0;j<2;j++)ring(root,edge,-.54+j*.07,-.084,rim+.001,.015,.0018);
  box(root,edge,-.554,0,rim+.005,.041,.161,.01);
  box(root,pearl,-.539,0,rim+.010,.004,.089,.005);
  const neckZ=rim-.008;
  box(root,edge,-.051,0,neckZ-.013,.566,.054,.03);
  box(root,finger,-.085,0,neckZ+.008,.523,.062,.011);
  box(root,pearl,.151,0,neckZ+.016,.006,.054,.005);
  for(let i=0;i<20;i++){
    const x=.151-.688*(1-Math.pow(2,-i/12));
    box(root,gold,x,0,neckZ+.014,.0018,.061,.0024);
    if([3,5,7,9,12,15,17].includes(i))ball(root,pearl,x+.009,0,neckZ+.015,.0036,.0036,.0014);
  }
  const head=new T.Shape();
  head.moveTo(.148,.027);head.lineTo(.257,.044);head.lineTo(.277,.031);head.lineTo(.277,-.031);
  head.lineTo(.257,-.044);head.lineTo(.148,-.027);head.closePath();
  mesh(root,new T.ExtrudeGeometry(head,{depth:.016,bevelThickness:.002,bevelSize:.003,bevelSegments:3}),edge,0,0,neckZ-.011);
  for(let i=0;i<6;i++){
    const y=(i-2.5)*.009,s=i<3?-1:1,tx=.178+Math.min(i,5-i)*.034;
    ball(root,pearl,-.565,y*1.39,rim+.011,.004);
    tube(root,i>=3?gold:string,[[-.564,y*1.39,rim+.011],[-.54,y*1.33,rim+.013],[-.40,y*1.27,rim+.013],[-.064,y*1.095,rim+.012],[.151,y,rim+.011],[tx,.023*s,rim+.004]],i>=3?.00089:.00067,25);
    ball(root,gold,tx,.024*s,neckZ+.006,.005,.005,.009);
    box(root,string,tx,.043*s,neckZ-.004,.006,.028,.006);
    ball(root,pearl,tx,.054*s,neckZ-.004,.008,.005,.011);
  }
  // Place the fingerboard just behind the fingertips of the fretting hand.
  for(const o of root.children)o.position.z-=rim+.009;
}
function tennis(root,k){
  const {mat,mesh,group,box,tube,ball}=k;
  const frame=mat(0x162336,.29,.30),inset=mat(0x8c3924,.29,.27),linen=mat(0xebe5d7,0,.91);
  const loop=(r,t,z)=>Array.from({length:81},(_,n)=>[.46+r*Math.cos(n*Math.PI/40),t*Math.sin(n*Math.PI/40),z]);
  tube(root,frame,loop(.179,.133,0),.0099,108);
  for(const s of [-1,1]){
    tube(root,inset,loop(.182,.136,s*.009),.0017,108);
    tube(root,frame,[[.052,.005*s,0],[.142,.011*s,0],[.205,.039*s,0],[.282,.084*s,0],[.347,.104*s,0]],.0091);
    tube(root,inset,[[.135,.013*s,.008],[.207,.041*s,.008],[.277,.081*s,.008]],.0016);
  }
  for(let j=-9;j<=9;j++){
    const y=.0136*j,x=.175*Math.sqrt(1-(y/.133)**2);
    box(root,linen,.46,y,0,2*x,.0014,.0014)
  }
  for(let j=-10;j<=10;j++){
    const x=.0165*j,y=.131*Math.sqrt(1-(x/.179)**2);
    box(root,linen,.46+x,0,.0009,.0015,2*y,.0014);
  }
  for(let i=0;i<19;i++){
    const x=-.074+.011*i;
    const grip=mesh(root,new T.CylinderGeometry(.016,.015,.0125,12),i===18?frame:linen,x,0,0);
    grip.rotation.z=Math.PI/2;
  }
  box(root,frame,-.082,0,0,.008,.03,.03);
  const sphere=group(root);
  const felt=mat(0xd1dd45,0,.99);ball(sphere,felt,0,0,0,.0334);
  const seam=Array.from({length:81},(_,i)=>{
    const th=i*Math.PI/40,y=.0215*Math.cos(2*th),r=Math.sqrt(.0334**2-y*y);
    return [Math.cos(th)*r,y,r*Math.sin(th)];
  });
  tube(sphere,linen,seam,.0012,108);
  return sphere;
}
function iron(root,k){
  const {mat,mesh,box,ball,ring}=k;
  const steel=mat(0xc0c9d0,.55,.27),rubber=mat(0x202334,.07,.96);
  mesh(root,new T.CylinderGeometry(.0067,.0043,.742,18),steel,0,-.468,0);
  mesh(root,new T.CylinderGeometry(.0149,.012,.24,19),rubber,0,-.074,0);
  for(let i=0;i<21;i++)ring(root,i===18||i===2?0xc7a85d:0x353649,0,.04-i*.0114,0,.0137-i*.00012,.001).rotation.x=Math.PI/2;
  mesh(root,new T.CylinderGeometry(.007,.009,.069,16),steel,0,-.808,0);
  const club=new T.Shape();
  club.moveTo(.005,-.829);club.bezierCurveTo(-.039,-.827,-.106,-.775,-.115,-.814);
  club.bezierCurveTo(-.122,-.86,-.054,-.86,-.008,-.855);club.lineTo(.005,-.84);
  club.closePath();
  mesh(root,new T.ExtrudeGeometry(club,{depth:.019,bevelSize:.004,bevelThickness:.005,bevelSegments:3}),steel,0,0,-.009);
  for(let i=0;i<6;i++)box(root,0x737e86,-.069,-.809-.007*i,.015,.048+i*.006,.0011,.001);
  ball(root,0x2c364e,-.061,-.834,-.016,.029,.012,.002);
}
export function equipment(root,id,k){
  root.name=id;
  const racquet=id==='racket',club=id==='iron';
  const sphere=racquet?tennis(root,k):null;
  if(club)iron(root,k);else if(!racquet)guitar(root,k,id==='cedar');
  return (body,drift)=>{
    const s=fade(body.still,.65,1);
    root.visible=s>.01;
    if(!root.visible)return;
    root.scale.setScalar(s);
    const j=body.joints;
    if(racquet){
      root.position.copy(j.handle).add(v(-.002,.008,-.023));
      root.rotation.set(.017,-.188,-.068+drift*.33+body.step*.12);
      sphere.position.copy(j.support).add(v(-.013,-.003,-.012)).sub(root.position).applyQuaternion(root.quaternion.clone().invert());
    }else if(club){
      root.position.copy(j.handle).add(v(.003,0,-.004));
      root.rotation.set(-.062,-.09,-.112+body.step*.42+drift*.66);
      root.scale.y*=Math.min(1,(j.handle.y+body.lift-.006)/.863);
    }else{
      root.position.copy(j.support).add(v(.006,.012,-.011));
      root.rotation.set(0,.028,.243+drift*.09+body.step*.016);
    }
  }
}
