import * as T from '../vendor/three/build/three.module.js';
const clamp=T.MathUtils.clamp,smooth=T.MathUtils.smoothstep;
const hairTones={"laboratory-director":"151313","research-fellow":"a3a3a3","graduate-assistant":"bbbabb","research-associate":"bdbeca","graduate-instructor":"e1e0e1","visiting-scholar":"e1dada","associate-professor":"e9e9e9","senior-researcher":"c5ab8b","laboratory-supervisor":"c2c2c2","faculty-fellow":"ab9e58","visiting-professor":"ab9d58","research-director":"151313","senior-scientist":"614233","doctoral-fellow":"222226","studio-lecturer":"90c2b2","college-fellow":"817059","laboratory-assistant":"c2bcbc","staff-scientist":"cfbd6b","postdoctoral-fellow":"beb0b0","research-scientist":"cfbd6b","laboratory-analyst":"75513f","program-director":"e1e0e1","doctoral-candidate":"000000","graduate-student":"f3d1b8","research-student":"1f1600","graduate-fellow":"f4e7a3","department-chair":"74686f","doctoral-researcher":"000000"};
function fields(meshes){
  const byPosition=new Map();
  for(const m of meshes){
    const g=m.geometry,p=g.attributes.position;
    if(!p)continue;
    if(!byPosition.has(p))byPosition.set(p,new Set());
    const ids=byPosition.get(p);
    if(g.index)for(const i of g.index.array)ids.add(i);
    else for(let i=0;i<p.count;i++)ids.add(i);
  }
  return byPosition;
}
// Measurements use bind-space coordinates, before normalization and eye motion.
// Fit against the upper skull rather than against the ears or the hairstyle.
export function skull(entry){
  const head=entry.rest.head,center=new T.Vector3(-head.x,head.y,-head.z);
  let height=0,width=0,depth=0;
  for(const [p,ids] of fields(entry.groups.face)){
    for(const i of ids){
      const y=p.getY(i)-center.y,x=Math.abs(p.getX(i)-center.x),z=p.getZ(i)-center.z;
      if(y<.015||y>.25||x>.137||Math.abs(z)>.16)continue;
      if(x<.052)height=Math.max(height,y);
      if(y>.098&&y<.131&&z<-.008)width=Math.max(width,x);
      if(y>.07&&y<.145)depth=Math.max(depth,-z);
    }
  }
  return {center,height:clamp(entry.profile.id==='college-fellow'?.172:height||.17,.143,.214),width:clamp(width||.074,.061,.11),depth:clamp(depth||.092,.079,.13)};
}
export function fitHair(e,face,hat){
  const a=e.skull,b=face.skull,low=['graduate','doctoral'].includes(hat),state=face.profile.id+' '+low+' '+face.root.scale.toArray().join()+' '+e.root.scale.toArray().join();
  if(e.hairState===state)return;
  e.hairState=state;
  const scale=face.root.scale.clone().divide(e.root.scale);
  const sx=clamp(scale.x*b.width/a.width,.73,1.39),sy=clamp(scale.y*b.height/a.height,.73,1.39),sz=clamp(scale.z*b.depth/a.depth,.73,1.39);
  e.hairField??=fields(e.groups.hair);
  e.buffers??=new Map();
  for(const [p,ids] of e.hairField){
    if(!e.buffers.has(p))e.buffers.set(p,p.array.slice());
    const base=e.buffers.get(p),h=a.center;
    for(const i of ids){
      const x=base[3*i]-h.x,y=base[3*i+1]-h.y,z=base[3*i+2]-h.z;
      const root=smooth(y,-.173,.005),top=low?smooth(y,.073,.18):0;
      const edge=e===face?0:.019*root;
      const across=1+(sx-1)*(.54+.46*root)+edge;
      const depth=1+(sz-1)*(.4+.6*root)+edge;
      const length=y+(sy-1)*Math.max(-.075,y)*root;
      p.setXYZ(i,h.x+x*across*(1-top*.145),h.y+length-top*Math.max(0,length-.116)*.75,
        h.z+z*depth*(1-top*.115)+(e!==face?.009*(1-root)*smooth(z,.01,.056):0));
    }
    p.needsUpdate=true;
  }
}
// Lining is anchored to the rigid head, behind the weighted bangs and locks.
// A higher front edge follows the forehead and leaves the eye line clear.
function scalpPatch(f){
  // Some exports have a flat crown on the face mesh and a separate open hair cap.
  // Follow the actual scalp surface, right up to the parting, under the hair cards.
  const vertices=[],faces=[],origin=f.skull.center;
  for(const o of f.groups.face){
    const g=o.geometry,p=g.attributes.position,ids=g.index?.array;
    if(!ids)continue;
    const lookup=new Map();
    function add(i){
      if(lookup.has(i))return lookup.get(i);
      const x=origin.x-p.getX(i),y=p.getY(i)-origin.y,z=origin.z-p.getZ(i);
      const index=vertices.length/3;
      vertices.push(x*1.016,y*1.012,z*1.018);
      lookup.set(i,index);return index;
    }
    for(let k=0;k<ids.length;k+=3){
      const a=ids[k],b=ids[k+1],d=ids[k+2];
      const y=(p.getY(a)+p.getY(b)+p.getY(d))/3-origin.y;
      const z=origin.z-(p.getZ(a)+p.getZ(b)+p.getZ(d))/3;
      const x=Math.abs((p.getX(a)+p.getX(b)+p.getX(d))/3-origin.x);
      if(y<.035+.072*smooth(z,-.014,.079)+.008*smooth(.035-x,0,.035)||x>f.skull.width*1.17)continue;
      faces.push(add(a),add(b),add(d));
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.setIndex(faces);geometry.computeVertexNormals();
  return geometry;
}
export function makeLining(turn){
  const g=new T.SphereGeometry(1,48,28),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
    const z=p.getZ(i),x=p.getX(i),y=p.getY(i),phi=Math.atan2(z,x);
    const side=Math.sin(phi),v=Math.acos(clamp(y,-1,1))/Math.PI;
    const arc=v*(2.67-1.42*smooth(side,-.55,.94));
    p.setXYZ(i,Math.sin(arc)*Math.cos(phi),Math.cos(arc),Math.sin(arc)*side);
  }
  g.computeVertexNormals();
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.94}));
  mesh.visible=false;mesh.name='Hair underlayer';mesh.userData.layer='hair';turn.add(mesh);
  const offset=new T.Vector3(),patch=new T.Mesh(new T.BufferGeometry(),mesh.material);
  patch.visible=false;patch.name='Parting';patch.userData.layer='hair';turn.add(patch);
  let portrait=null;
  return {
    fit(live){
      const f=live.face,a=f.skull;
      mesh.visible=live.person.sex==='f'&&!!a&&f!==live.hair;
      patch.visible=mesh.visible&&f!==live.hair;
      if(patch.visible&&portrait!==f.profile.id){
        portrait=f.profile.id;patch.geometry.dispose();patch.geometry=scalpPatch(f);
      }
      patch.scale.copy(f.root.scale);
      if(!mesh.visible)return;
      const h=a.height,sc=f.root.scale;
      const low=['graduate','doctoral'].includes(live.look?.hat);
      offset.set(0,h*.50,-a.depth*.068).multiply(sc);
      mesh.scale.set(a.width*1.012,h*(low?.405:.487),a.depth*.995).multiply(sc);
      mesh.material.color.set('#'+(hairTones[live.hair.profile.id]||'7f654a'));
    },
    sync(joints){
      if(!mesh.visible)return;
      if(patch.visible){patch.position.copy(joints.head);patch.quaternion.copy(joints.headQ)}
      mesh.position.copy(offset).applyQuaternion(joints.headQ).add(joints.head);mesh.quaternion.copy(joints.headQ);
    },
    dispose(){patch.removeFromParent();patch.geometry.dispose();mesh.removeFromParent();g.dispose();mesh.material.dispose()}
  };
}
// Sample current panel widths between the palm and fingertips at rest.
// A coat's open back is excluded from the side clearance calculation.
export function handSpace(live){
  if(live.person.sex!=='f')return 0;
  let edge=.18;
  for(const name of ['bottom','top']){
    const e=live[name];
    if(!e)continue;
    const shift=e===live.body?0:e.anchor==='hips'?live.body.rest.hip.y*live.body.root.scale.y-e.rest.hip.y*e.root.scale.y:live.body.rest.head.y*live.body.root.scale.y-e.rest.head.y*e.root.scale.y;
    const sc=e.root.scale;
    for(const m of e.groups[name]){
      const g=m.geometry,p=g.attributes.position,arr=g.index?.array;
      if(!arr)continue;
      for(let ix=0;ix<arr.length;ix++){
        const i=arr[ix],y=p.getY(i)*sc.y+shift;
        if(y<.714||y>1.013||Math.abs(p.getZ(i)*sc.z)>.164)continue;
        edge=Math.max(edge,Math.abs(p.getX(i)*sc.x));
      }
    }
  }
  return clamp(edge+.026,.203,.282);
}
