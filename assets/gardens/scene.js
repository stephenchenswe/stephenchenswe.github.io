import {T,Kit,v,mesh,group,materials} from './craft.js'
import {orrery} from '../isles/orrery.js';
import {liner,bridge} from './ship.js'
import {vessels} from './rowing.js'
import {piers,offshore} from './offshore.js'
import {ports,quay,sea,pi} from './plan.js'
import {entry,beam} from './deck.js'
import {materials as palette} from '../isles/craft.js'
import {loadGround,soil} from '../isles/land.js'
import {sakura} from '../isles/sakura/island.js'
import {near} from '../isles/sakura/plan.js'
import {buildNorth} from '../isles/alpine/island.js'
import {here8} from '../isles/alpine/plan.js'
import {land} from '../atelier/shore.js?v=777'
export function gardens(parent,campus,cs,renderer,scene){
 const root=group(parent),home=group(root),west=group(root),east=group(root),water=group(root),shore=group(root),lido=group(root);
 const m=materials(cs),canoe=vessels(home,m),u=cs.u,U={atlas:{value:0},sun:u.sun,day:u.day,wet:u.storm,t:u.tick,season:u.kind,skyline:{value:new T.Color()},skyLight:{value:v(1,1,1)},bulb:{value:v(0,-900,0)},lantern:{value:0},ship:{value:v()},bow:{value:v()},row:{value:0},heading:{value:0}};
 const puck=mesh(lido,new T.CylinderGeometry(.205,.21,.12,24),new T.MeshBasicMaterial({color:0xff9059})); const gate=liner(lido,m,U);piers(shore,m);
 const jetties=ports.map(p=>{let o=group(shore,p.x+265,0,p.z-quay[1]);let anim=bridge(o,m);return t=>{o.visible=t<.995;anim(t)}});
 let dial,eastScene,westScene,paints,alive=true,loaded=false;
 const ready=Promise.all([loadGround(),palette(renderer)]).then(([,a])=>{
   if(!alive)return;
   paints=a;dial=orrery(shore,a);offshore(shore,cs.ground);loaded=true
 });
 const rings=Array.from({length:3},()=>{
  const o=mesh(root,new T.RingGeometry(.976,1,64),new T.MeshBasicMaterial({color:0xb0ecfb,side:T.DoubleSide,transparent:true,depthWrite:false}));
  o.rotation.x=-pi/2;o.renderOrder=9;return o
 });
 return {east,west,root,ready,canoe,update(w,t){
   root.visible=w.panorama;
   if(!root.visible)return;
   U.skyline.value.set(0x1f3765).lerp(new T.Color(0xa0d6ff),u.day.value).lerp(new T.Color(0xffaa87),.7*u.dusk.value);
   dial?.(t);
   const submerged=!!w.subsea;
   home.visible=!submerged&&(w.z<240||near(w.x,w.z));shore.visible=!submerged;
   east.visible=!submerged&&w.z>221&&w.x<83;
   west.visible=!submerged&&w.z>120&&w.x> -41;
   water.visible=submerged||west.visible;
   if(loaded&&(east.visible||west.visible||submerged)){
     if(!eastScene)eastScene=sakura(east,paints,U);
     if(!westScene&&(west.visible||submerged))westScene=buildNorth(west,water,paints,U);
     if(east.visible)eastScene.update(w);
     if(water.visible)westScene?.update(w);
   }
   if(home.visible||w.boat){home.visible=true;canoe.position(w,t)}
   const idx=w.harbor??(w.z>260?(w.x<0?1:2):0),port=ports[idx],at=w.ship||port;
   puck.visible=!!w.disk;if(w.disk)puck.position.set(w.disk.x,5.29,w.disk.z);lido.visible=!submerged;lido.position.set(at.x,sea,at.z);lido.rotation.y=at.angle||0;gate(w.gangway||0);
   jetties.forEach((fn,i)=>fn(i===idx?w.gangway||0:1));
   for(let [i,r] of rings.entries()){
    r.visible=!!w.wake;
    if(r.visible){let f=(i/3+t*.71)%1;r.position.set(w.wake.x,w.wake.y+.026,w.wake.z);r.scale.setScalar(.25+f*(w.boat?1.69:.72));r.material.opacity=.46*(1-f)}
   }
  },shade(w){
    if(w.panorama&&!w.ship){
     if(near(w.x,w.z))eastScene?.shade(w,renderer);
     else if(here8(w))westScene?.shade(w,renderer,scene)
    }
  },place(w,obj,body){
   if(home.visible)canoe.attach(w,obj,body);
   if(east.visible)eastScene?.spray(w,obj,body);
   if(water.visible)westScene?.place(w,obj,body.joints)
  },cameraFloor(p,w){
   if(w.deep)return w.y+.14;
   if(p.z>252)return Math.max(sea+.14,p.x>130||p.x< -108?soil(p.x,p.z)+.24:sea+.19);
   return Math.max(sea+.145,land(p.x,p.z)+.19)
  },dispose(){
   alive=false;eastScene?.dispose();westScene?.dispose();
   const seen=new Set();root.traverse(o=>{o.geometry?.dispose();if(o.isInstancedMesh)o.dispose();const mat=o.material;if(mat&&mat!==cs.solid&&mat!==cs.ground&&!seen.has(mat)){seen.add(mat);mat.map?.dispose();mat.dispose()}});
   for(const x of [m,paints])if(x){for(let g of Object.values(x.geo))g.dispose();for(let t of Object.values(x.textures||{}))t.dispose()}
   root.removeFromParent()
  }}
}
