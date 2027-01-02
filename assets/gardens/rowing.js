import {lanterns} from '../voyage/lanterns.js';
import {T,v,group,mesh,Kit} from './craft.js';
import {moorings} from '../voyage/moorings.js';
import {docks} from '../voyage/layout.js';
import {rowShell} from './timber.js';
import {sea,row,plankY,pi} from './plan.js';
const up=v(0,1,0);
function rod(g,r,c,h=1){
 return mesh(g,new T.CylinderGeometry(r,r,h,12),new T.MeshStandardMaterial({color:c}))
}
function rodAt(o,a,b){
 const dir=b.clone().sub(a);o.position.copy(a).lerp(b,.5);o.scale.y=dir.length();
 o.quaternion.setFromUnitVectors(up,dir.normalize())
}
export function vessels(parent,m){
 const boat=group(parent,row[0],sea,row[1]),k=new Kit(boat,m);
 rowShell(boat,k);
 k.box(0xc48b52,0,.286,0,1.51,.081,.42,'wood');
 k.box(0xb26628,0,.189,-1.28,.92,.073,.35,'wood');
 for(let i=-2;i<=2;i++)k.box(0xc89961,i*.141,.08,-.589,.135,.039,1.23,'wood');
 // Moor at the east side of Stone Bridge. No separate building.
 const dock=new Kit(parent,m);
 for(let i=0;i<23;i++)dock.box(i%2?0xac7846:0xc99056,row[0],plankY(66.133+.272*i)-.084,66.133+i*.272,1.71,.168,.2719,'wood',0,.06191);
 for(let side of [-1,1])for(let i of [0,10,20])dock.rod(0x865639,row[0]+side*.8,-14.31,66.29+i*.275,.061,2.14,'wood');
 for(let [x,z,angle,u,v] of docks.slice(1)){
  const a=x>0?133.3:65,n=x>0?28:35,len=(x>0?7.7:9.69)/n;
  for(let i=0;i<n;i++){
   const j=a+(i+.5)*len;
   dock.box([0x985c36,0x996541,0xb78253][i%3],x,plankY(j,x)-.085,j,1.86,.17,len-.003,'wood',0,x>0?-.133:.089);
   if(i%8===1)for(let s of [-.84,.84]){
    dock.rod(0x604421,x+s,plankY(j,x)-2.88,j,.085,6.43,'wood');
    dock.rod(0xbf8a43,x+s,plankY(j,x)+.32,j,.097,.092,'metal')
   }
  }
 }
 lanterns(parent,dock,m.cs.u||{});dock.finish();
 const pairs=[1,-1].map(side=>{
   k.rod(0xc6954a,side*.796,.398,.258,.035,.184,'metal');
   k.ball(0xedba61,side*.796,.472,.258,.056,'metal');
   let shaft=rod(parent,.021,0xad6439),grip=rod(parent,.023,0x492b1d),blade=mesh(parent,new T.SphereGeometry(1,14,8),new T.MeshStandardMaterial({color:0xdf9a56}));
   blade.scale.set(.037,.382,.117);
   let pole=rod(parent.parent,.014,0x253f52),disk=rod(parent.parent,.056,0xdc3730,.042);
   return {side,shaft,grip,blade,pole,disk}
 });
 k.finish();
 const moored=moorings.map(([x,z,a])=>{
  const o=boat.clone(true);parent.add(o);o.position.set(x,sea+.068,z);o.rotation.y=a;
  for(let side of [-1,1]){const shaft=rod(o,.022,0x986032);rodAt(shaft,v(side*.59,.344,-1.25),v(side*.52,.38,1.28))}
  return o
 });
 return {
  boat,pairs,position(w,t){
   const r=w.boat;moored.forEach((b,i)=>{b.visible=i!==(r?.slot??0);b.position.y=sea+.07+.016*Math.sin(t*1.7+i)})
   boat.position.set(r?.x??row[0],r?.y??sea+.018*Math.sin(2*t),r?.z??row[1]);
   boat.rotation.y=r?.angle??0
  },
  attach(w,actor,body){
   let pts=body.joints?.grips;
   for(let [i,{side,shaft,grip,blade,pole,disk}] of pairs.entries()){
    const toWorld=p=>p.applyQuaternion(boat.quaternion).add(boat.position);
    const hand=pts?.[i]?.clone().applyQuaternion(actor.quaternion).add(actor.position);
    const handle=toWorld(v(side*.233,.619,.39));
    if(hand&&w.boat)handle.lerp(hand,w.boat.grab);
    const pin=toWorld(v(side*.796,.472,.258)),axis=pin.sub(handle).normalize();
    rodAt(shaft,handle,handle.clone().addScaledVector(axis,2.19));
    rodAt(grip,handle.clone().addScaledVector(axis,-.099),handle.clone().addScaledVector(axis,.099));
    blade.position.copy(handle).addScaledVector(axis,2.05);blade.quaternion.copy(shaft.quaternion);
    pole.visible=disk.visible=!!(w.skis&&hand);
    if(pole.visible){
      let end=v(.53*side,.034,-1.08).applyAxisAngle(up,w.skis).add(v(w.x,w.rideY,w.z));
      rodAt(pole,hand,end);disk.position.copy(end)
    }
   }
  }
 }
}
