import * as T from '../vendor/three/build/three.module.js';
import {volumes} from '../../../atelier/catalog.js';
import {equipment} from './equipment.js';
import {v,fade} from '../Animation/pose.js?v=193';

const tau=Math.PI*2, gold=0xe5be75;
export function kit(root) {
  const mats=new Map();
  function mat(c,metalness=0,roughness=.61){
    if(c?.isMaterial)return c;
    const k=[c,metalness,roughness].join();
    if(!mats.has(k))mats.set(k,new T.MeshStandardMaterial({color:c,roughness,metalness,side:T.DoubleSide}));
    return mats.get(k);
  }
  function mesh(parent,geo,c,x=0,y=0,z=0){
    const o=new T.Mesh(geo,mat(c));o.position.set(x,y,z);parent.add(o);return o;
  }
  function group(parent=root,x=0,y=0,z=0){const o=new T.Group();parent.add(o);o.position.set(x,y,z);return o}
  function box(p,c,x,y,z,w,h,d){return mesh(p,new T.BoxGeometry(w,h,d),c,x,y,z)}
  function ball(p,c,x,y,z,w,h=w,d=w){const o=mesh(p,new T.SphereGeometry(1,20,12),c,x,y,z);o.scale.set(w,h,d);return o}
  function tube(p,c,path,r,n=28){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(path.map(a=>v(...a))),n,r,8,false),c)}
  function ring(p,c,x,y,z,r,b){return mesh(p,new T.TorusGeometry(r,b,10,44),c,x,y,z)}
  function surface(p,w,h,paint){
    const canvas=typeof OffscreenCanvas==='function'?new OffscreenCanvas(512,640):document.createElement('canvas');
    canvas.width=512;canvas.height=640;
    const ctx=canvas.getContext('2d');ctx.translate(0,640);ctx.scale(1,-1);paint(ctx);
    const map=new T.DataTexture(new Uint8Array(ctx.getImageData(0,0,512,640).data.buffer),512,640,T.RGBAFormat);map.needsUpdate=true;map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    return mesh(p,new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,roughness:.68}));
  }
  return {mat,mesh,box,ball,tube,ring,group,surface};
}
export function clear(root){
  const materials=new Set(),geometries=new Set();
  root.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material)for(const m of Array.isArray(o.material)?o.material:[o.material])materials.add(m)});
  materials.forEach(m=>{m.map?.dispose();m.dispose()});geometries.forEach(g=>g.dispose());root.clear();
}
function bindBook(parent,id,k){
  const {mat,box,ball,ring,surface}=k;
  const [title,sub,col,foil,w,h,d]=volumes[id],screen=id==='tablet',board=id==='board';
  const brass=mat(foil,.43,.32), cover=mat(col,.12,.49);
  box(parent,screen||board?cover:0xe7d4ae,0,0,0,w-.006,h-.009,d-.006);
  for(const s of [-1,1])box(parent,cover,0,0,s*(d/2-.002),w,h,.004);
  if(!screen&&!board){
    ball(parent,cover,-w*.484,0,0,.008,h*.503,d*.54);
    for(let i=-2;i<=2;i++)box(parent,brass,-w*.477,h*.196*i,0,.012,.004,d+.001);
    for(let i=1;i<9;i++)box(parent,0xbca783,w/2-.0027,0,(i/10-.5)*(d-.006),.001,h-.01,.0007);
    box(parent,0xb95239,w*.31,-h*.511,.002,.012,.03,.002);
  }
  const panel=surface(parent,w*.956,h*.975,c=>{
    const hex=x=>'#'+x.toString(16).padStart(6,'0');
    c.fillStyle=hex(col);c.fillRect(0,0,512,640);
    if(!screen&&!board){
      let s=73;const rand=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
      for(let i=0;i<53000;i++){c.fillStyle=i%2?'#ffebc012':'#00000014';c.fillRect(512*rand(),640*rand(),.9+rand(),.9+rand())}
      const gradient=c.createLinearGradient(0,0,512,0);
      for(const [x,k] of [[0,'#00000066'],[.016,'#fff6d627'],[.04,'#0903056a'],[.065,'#ffffff05'],[.91,'#ffe7cd07'],[1,'#00000044']])gradient.addColorStop(x,k);
      c.fillStyle=gradient;c.fillRect(0,0,512,640);
      c.strokeStyle=hex(foil);c.lineWidth=1.8;c.strokeRect(23,24,465,588);
      for(const x of [35,476])for(const y of [37,602]){
        c.save();c.translate(x,y);c.rotate(Math.PI/4);c.fillStyle=hex(foil);c.fillRect(-6,-6,12,12);c.restore()
      }
    }
    c.fillStyle=c.strokeStyle=hex(foil);c.lineWidth=4;
    c.strokeRect(14,15,483,607);
    if(board){
      c.lineWidth=3;
      for(let i=0;i<18;i++){const y=60+i*26;c.beginPath();c.moveTo(32,y);c.lineTo(80,y);c.lineTo(124,y+23);c.lineTo(482,y+23);c.stroke()}
      for(const [x,y,w0,h0] of [[113,120,172,172],[314,60,97,111],[322,210,120,79],[135,328,256,96]]){
        c.fillStyle='#19282a';c.fillRect(x,y,w0,h0);c.strokeRect(x+14,y+14,w0-28,h0-28)
      }
      c.fillStyle='#efdf75';for(let i=0;i<24;i++)c.fillRect(28+19*i,560,10,59)
      return;
    }
    c.textAlign='center';
    c.font='600 23px sans-serif';c.fillText('G R A D U A T E   C S',256,69);
    c.font='bold 70px serif';c.fillText(title,256,169,431);
    c.font='bold 47px sans-serif';c.fillText(sub,256,235,428);
    c.fillRect(68,268,376,3);
    c.lineWidth=4;
    for(let j=0;j<5;j++){
      c.beginPath();
      for(let i=0;i<61;i++){
        const x=66+i*6.3,y=369+15*j+(screen?Math.sin(i*.4+j*.3)*41:Math.sin(i*.14+j*.42)*37);
        if(!i)c.moveTo(x,y);else c.lineTo(x,y);
      }c.stroke()
    }
    c.font='25px serif';c.fillText(screen?'CPU    /    64 samples':'Computer Science',256,578);
  });
  panel.position.z=d*.5+.0006;
  if(screen)ring(parent,0x9ea8ad,0,-.107,d/2+.002,.004,.001);
  if(board)for(let i=-2;i<=2;i++)box(parent,mat(i===1?0xb9fc56:0xc8d4c8,.28),i*.021,.084,d/2+.002,.013,.009,.007);
}
function scarf(parent,id,depth,k,book){
  const {mat,mesh,group,tube}=k;
  const cloth={quad:[0x542232,0xd5a164,0x18233b],sand:[0xd9c6a4,0xf6e8cf,0x998068],ocean:[0x19375a,0x83b2c0,0x152a47],oxblood:[0x81283b,0xd8906b,0x49112b]}[id];
  const colour=new T.Color(),wool=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.96});
  const knitted=(m,n,fn,tail=false)=>{
    const pos=[],colors=[],index=[];
    for(let i=0;i<=m;i++)for(let j=0;j<=n;j++){
      const a=i/m,b=j/n,p=fn(a,b);pos.push(...p);
      const band=id==='quad'&&((i%27)<3||(j%21)<2),edge=tail&&(j===2||j===n-2||i===m-5||i===m-8);
      colour.set(cloth[edge?1:band?2:id==='quad'&&(i%27===5||j%21===5)?1:0]);
      colour.multiplyScalar(.91+.09*Math.cos(j*2.81)+.055*Math.sin(i*2.7));colors.push(...colour.toArray());
      const ix=i*(n+1)+j;if(i&&j)index.push(ix-n-2,ix-1,ix,ix-n-2,ix,ix-n-1)
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(index);g.computeVertexNormals();return mesh(parent,g,wool);
  };
  const radius=depth(1.405);
  for(const s of [-1,1]){
    knitted(40,112,(a,b)=>{
      const th=tau*b,sec=tau*a,bulge=.022*Math.cos(sec)+.0025*Math.sin(th*7+sec);
      const y=1.452+s*.028+.037*Math.sin(sec)-.041*Math.cos(th)+.015*s*Math.sin(th);
      const edge=Math.min(.149,depth.rim(th)+.010)*(1-.31*T.MathUtils.smoothstep(y,1.433,1.49));
      const side=Math.max(.106,edge),radial=Math.max(.111,edge,Math.cos(th)>0?radius+.008:depth.hood?.158:.114);
      return [(side+bulge)*Math.sin(th),y,-.006+Math.cos(th)*(radial+bulge)]
    });
  }
  const tails=[];
  for(const s of [-1,1]){
    const l=s<0?.44:book?.184:.353;
    const fn=(a,b)=>{
      const x=s*(.055+.012*Math.sin(a*3))-(s<0&&book?.019*a:0)+(b-.5)*.083;
      const y=1.419-l*a+.012*(b-.5)*s;
      return [x,y,Math.max(depth(y)+.006,radius+.013-.148*a)+.007*Math.sin(b*Math.PI)+.002*Math.cos(b*13+a*3)+.005*a]
    };
    const tail=knitted(102,37,fn,true);
    const tassels=group(parent);
    for(let j=0;j<16;j++){
      const [x,y,z]=fn(1,j/15);
      tube(tassels,cloth[j%4?0:1],[[x,y,z],[x+.001,y-.013,z+.001],[x+.003*Math.sin(j),y-.024-.004*Math.sin(j*5),z+.003]],.0017,6)
    }
    const pos=tail.geometry.attributes.position;
    tails.push((a,b)=>{
      for(let j=0;j<pos.count;j++){
        const f=(Math.floor(j/38)/102)**2;pos.setXYZ(j,rest[3*j]+f*a,rest[3*j+1]+f*Math.abs(a)*.14,rest[3*j+2]+b*f)
      }
      tassels.position.set(a,Math.abs(a)*.14,b);pos.needsUpdate=true;
    });
    const rest=pos.array.slice();
  }
  return a=>tails.forEach((fn,i)=>fn(a*(i&&book?.12:i?.69:1),Math.abs(a)*(book?.093:.27)));
}

// The front envelope is evaluated after mixing garments, in bind space, at 1 cm intervals.
export function clearance(sets,look){
  const front=new Float32Array(68),rim=new Float32Array(48);
  for(const set of sets)set.group.traverse(o=>{
    const g=o.geometry;if(!o.visible||!g?.userData.pieces)return;
    const p=g.attributes.position;
    for(const i of g.index.array){
      const x=-p.getX(i),y=p.getY(i),d=-p.getZ(i);
      if(y>=1.393&&y<1.51&&Math.abs(x)<.18){
        const at=Math.round(Math.atan2(x,d)*48/tau),r=Math.hypot(x,d);
        if(r<.215)for(let k=-2;k<=2;k++){
          const n=(at+k+48)%48;
          const line=1.429-.042*Math.cos(n*tau/48);
          const h=1-T.MathUtils.smoothstep(line-y,0,.049);
          rim[n]=Math.max(rim[n],r*h);
        }
      }
      if(Math.abs(p.getX(i))>.136)continue;
      const row=Math.floor((p.getY(i)-.88)*100),z=-p.getZ(i);
      if(row<0||row>=front.length||z>.26)continue;
      for(let j=Math.max(0,row-3);j<=Math.min(front.length-1,row+3);j++)front[j]=Math.max(front[j],z);
    }
  });
  const depth=y=>Math.max(.105,look.top==='doctoral'?.176:0,front[T.MathUtils.clamp(Math.floor((y-.88)*100),0,67)]+.005);
  depth.hood=['gray','black','free'].includes(look.top);
  depth.rim=a=>{const u=a*48/tau,i=Math.floor(u);return T.MathUtils.lerp(rim[i%48],rim[(i+1)%48],u-i)};
  return depth;
}
export function makeAccessories(parent,wardrobe,cast){
  const root=new T.Group();root.name='Accessory display';parent.add(root);
  let gear,live,book,ears,watch,mate,charm,tails,lastAngle,grip,target,handVertices,seat;
  let fall=0,velocity=0;
  const temp=v(),inv=new T.Matrix4(),q=new T.Quaternion(),up=v(0,1,0);
  function fit(){
    const p=wardrobe.pieces;
    if(live===p)return grip;
    clear(root);live=p;
    const k=kit(root),{mesh,box,mat,group,ring,ball,tube}=k;
    const depth=wardrobe.depth,sc=p.scarf;
    const id=p.gadget,vol=volumes[id];grip=null;
    book=ears=watch=mate=charm=tails=null;
    gear=null;
    if(sc)tails=scarf(root,sc,depth,k,!!vol);
    if(id&&!vol){
      let pad=.157;
      for(let y=.82;y<=1.28;y+=.015)pad=Math.max(pad,depth(y));
      const level=Math.min(.278,pad+.062+(sc?.035:0)+(p.neck?.008:0));
      gear=equipment(group(),id,k);
      grip={gear:id,level};
    }
    if(vol){
      seat=undefined;book=group();book.name=id;bindBook(book,id,k);
      const [w,h,d]=vol.slice(4);
      let space=p.model?.150:.130;
      for(let y=1.068;y<=1.355;y+=.01)space=Math.max(space,depth(y));
      const z=Math.min(.268,space+(sc?.026:.010)+(p.neck?.006:0)+d/2);
      target=v(.068,1.077+h/2,z);book.position.copy(target);
      book.rotation.set(-.052,.012,-.081);
      grip=v(.09+(w-.19)*.38,1.108,z+d/2+.045);
      handVertices=[];
      const attr=wardrobe.body.geometry.attributes.position;
      for(let i=0;i<attr.count;i++)if(attr.getX(i)<-.646)handVertices.push(i);
    }
    if(p.ears||['elf','sylvan'].includes(p.earShape)){
      ears=group();
      for(const s of [-1,1]){
        const face=cast?.portrait;
        const x=s*(face?.sex==='f'?.079:face?.id==='scholar'?.098:.082);
        if(['elf','sylvan'].includes(p.earShape)){
          const long=p.earShape==='sylvan';
          const outline=new T.Shape();outline.moveTo(0,0);outline.quadraticCurveTo(.028,-.004,long?.071:.052,long?.059:.031);
          outline.quadraticCurveTo(.022,.038,.001,.03);outline.closePath();
          const shell=mesh(ears,new T.ExtrudeGeometry(outline,{depth:.005,bevelSize:.002,bevelThickness:.003,bevelSegments:3,curveSegments:12}),0xf4cdb9,s*.072,.017,.005);
          shell.scale.x=s;
          const inset=mesh(ears,new T.ShapeGeometry(outline),0xd79786,s*.079,.025,.014);
          inset.scale.set(s*.62,.60,1);
        }
        if(!p.ears)continue;
        ball(ears,mat(p.ears==='pearl'?0xfff7e3:gold,.28),x,.027,.017,.006);
        if(p.ears!=='pearl'){
          ring(ears,mat(p.ears==='onyx'?0x222338:gold,.5),x,.015,.016,.011,.0019);
          if(p.ears==='orbital')ball(ears,mat(0x287582,.3),x,-.002,.016,.005,.009,.005)
        }
      }
    }
    if(p.neck){
      charm=group();
      const pass=p.neck==='idcard',silk=p.neck==='cravat',tag=p.neck==='insignia',h=pass?1.195:silk?1.36:1.253;
      const center=sc?-.009:0, z=depth(h)+(sc?.006:.012);
      for(let s of [-1,1]){
        const coords=Array.from({length:16},(_,i)=>{const a=i/15,y=1.47-a*(1.47-h);return [center*a+s*.065*(1-a),y,depth(y)+.008-.062*(1-fade(a,0,.22))]});
        tube(charm,pass?0x293960:silk?0x832942:gold,coords,silk?.01:pass?.004:.0015)
      }
      if(tag){
        const rim=mat(0xcba764,.48,.32);
        ring(charm,rim,center,h-.002,z,.008,.0016);
        box(charm,rim,center,h-.033,z,.041,.055,.005);
        box(charm,0x9b332a,center,h-.033,z+.003,.035,.049,.003);
        for(const side of [-1,1])box(charm,rim,center+side*.006,h-.032,z+.005,.002,.028,.001).rotation.z=side*.34;
        ball(charm,0xf5d792,center,h-.03,z+.006,.003);
      }else if(pass){
        box(charm,0x233e55,center,h-.041,z,.069,.092,.006);box(charm,0xf6f1e8,center,h-.045,z+.004,.061,.073,.002);
        for(let i=0;i<4;i++)box(charm,i?0x355169:0x237e7c,center,h-.024-.013*i,z+.006,.045-.004*i,i?.003:.01,.002)
      }else if(silk)ball(charm,0x8d2e42,center,h,z,.035,.048,.012);
      else{ring(charm,gold,center,h-.012,z,.014,.003);box(charm,0x18787c,center,h-.012,z,.015,.015,.005).rotation.z=.78}
    }
    if(p.wrist){
      watch=group();const band=p.wrist==='band',steel=mat(p.wrist==='steel'?0xbfcbd8:0xc68a59,.55,.31);
      const strap=ring(watch,band?0xf2f1ee:0x3e2d29,0,0,0,.040,.006);strap.rotation.x=Math.PI/2;strap.scale.z=1.85;
      if(band){
        strap.scale.z=2.6;
        for(const side of [-1,1]){const welt=ring(watch,0x24345b,0,side*.010,0,.046,.0021);welt.rotation.x=Math.PI/2}
      }else{
        ball(watch,steel,0,0,.041,.024,.024,.007);
        ball(watch,0x122e3f,0,0,.046,.020,.020,.004);
        for(let i=0;i<12;i++)ball(watch,0xffdfa6,.017*Math.sin(i*tau/12),.017*Math.cos(i*tau/12),.050,.0014);
        box(watch,gold,0,.006,.051,.002,.013,.001);box(watch,gold,.006,0,.051,.012,.002,.001).rotation.z=-.4
      }
      const thin=['tennis','marble','links','riviera'].includes(p.top);
      watch.scale.setScalar(thin?.725:p.top==='doctoral'?1.15:.945);
      if(band){mate=watch.clone();root.add(mate)}
    }
    fall=velocity=0;lastAngle=undefined;
    return grip;
  }
  function update(body,dt,amount,slide){
    const j=body.joints,angle=parent.rotation.y;
    if(!dt||lastAngle==null){fall=velocity=0}
    else{
      const turn=T.MathUtils.clamp(Math.atan2(Math.sin(angle-lastAngle),Math.cos(angle-lastAngle))/dt,-6,6);
      const goal=T.MathUtils.clamp(.014*turn-.012*slide+.047*body.step,-.075,.075),n=Math.ceil(dt*120),h=dt/n;
      for(let i=0;i<n;i++){velocity+=h*(68*(goal-fall)-8.2*velocity);fall+=h*velocity}
    }lastAngle=angle;
    tails?.(fall);
    gear?.(body,fall);
    if(charm)charm.rotation.y=-fall*.94;
    if(ears){ears.position.copy(j.head);ears.quaternion.copy(j.headQ);ears.rotateZ(.97*fall)}
    if(watch)for(const side of [-1,1]){
      const device=side<0?watch:mate;
      if(!device)continue;
      const arm=j[side];device.position.copy(arm.wrist).lerp(arm.elbow,.085);
      device.quaternion.setFromUnitVectors(up,temp.copy(arm.elbow).sub(arm.wrist).normalize());
    }
    if(book){
      amount=fade(amount,.61,1);book.visible=amount>.001;book.scale.setScalar(amount);book.position.copy(target);
      book.position.y-=.12*(1-amount);
      if(!book.visible)return;
      // Walking and right-arm gestures leave the book arm in the same body-local pose.
      if(seat!==undefined&&amount>.9999){book.translateZ(seat);return}
      // Seat the cover against the skinned palm after IK. Include the fingertip subdivision.
      const regions=cast?.hands||[{mesh:wardrobe.body,ids:handVertices}];
      q.copy(book.quaternion).invert();
      const [w,h,d]=volumes[live.gadget].slice(4);
      let clearance=.4;
      for(const {mesh:skin,ids} of regions){
        inv.copy(parent.matrixWorld).invert().multiply(skin.matrixWorld);
        for(const i of ids){
        skin.getVertexPosition(i,temp);
        temp.applyMatrix4(inv).sub(book.position).applyQuaternion(q);
        if(Math.abs(temp.x)<w*.5+.007&&Math.abs(temp.y)<h*.5+.012)clearance=Math.min(clearance,temp.z);
      }
      }
      if(amount>.9999&&clearance<.4){
        const delta=Math.min(.011,clearance-d*.5-.0024);
        seat=delta;book.translateZ(delta);book.userData.palmGap=clearance-d*.5-delta;
      }
    }
  }
  return {fit,update,dispose(){clear(root);root.removeFromParent()}};
}
