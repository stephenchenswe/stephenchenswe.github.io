const {min,max,exp,abs,sign,sin,cos,atan2,PI}=Math;
const cap=(t,v)=>min(v,max(-v,t)),angle=t=>atan2(sin(t),cos(t));
export function lens(stage,w,trip,signal,blocked,post,face){
 let drag=false,yaw=0,pitch=0,tilt=0,z=1,target=1,stamp=0,id=0,ptr,home=false,exitAt=0;
 const listen=(o,e,fn,extra={})=>o.addEventListener(e,fn,{signal,...extra});
 function update(t){
  const dt=min(.05,(t-(stamp||t-16))/1e3);stamp=t;
  id=0;
  if(w.panorama&&!blocked()){
   if(w.recenter){home=true;w.recenter=false;yaw=0;pitch=0}
   if(home){yaw=angle(face()-PI-w.az);if(abs(yaw)<.003)home=false}
   const dy=cap(yaw*(1-exp(-dt*16)),dt*2.42);
   yaw-=dy;w.az+=dy;
   tilt+=(pitch-tilt)*(1-exp(-dt*14));z+=(target-z)*(1-exp(-dt*12));
   w.cameraTilt=tilt;w.range=z;post()
  }
  if(home||abs(yaw)>.0002||abs(pitch-tilt)>.005||abs(z-target)>.0005)wake()
 }
 function wake(){if(!id)id=requestAnimationFrame(update)}
 let cursor=false,locked=false,x=0,y=0;
 function clear(){
  drag=false;ptr=null;yaw=0;home=false;locked=false;
  if(document.pointerLockElement===stage)document.exitPointerLock?.()
 }
 function move(dx,dy){
  if(!w.panorama||blocked()||cursor)return;
  const sensitivity=w.sensitivity||1;
  if(!Number.isFinite(dx+dy)||abs(dx)>500||abs(dy)>500)return;
  if(dx||dy)trip.orbit();
  if(yaw*dx>0)yaw*=.16;
  yaw=cap(yaw-dx*.00238*sensitivity,.52);pitch=min(11,max(-20,pitch+dy*.058*sensitivity));home=false;wake()
 }
 listen(stage,'contextmenu',e=>{if(w.panorama)e.preventDefault()});
 listen(stage,'pointerdown',e=>{
  if(!w.panorama||blocked()||e.target.closest?.('button,input,select,a'))return;
  if(e.pointerType==='touch'){
   if(drag)return;cursor=false;drag=true;ptr=e.pointerId;x=e.clientX;y=e.clientY;
   try{stage.setPointerCapture(ptr)}catch{}
   return
  }
  if(e.button!==0&&e.button!==2)return;
  cursor=false;
  if(document.pointerLockElement!==stage&&stage.requestPointerLock){
   try{stage.requestPointerLock()?.catch(()=>{})}catch{}
  }
 });
 listen(document,'mousemove',e=>{
  if(drag||document.pointerLockElement!==stage&&!stage.contains(e.target))return;
  move(e.movementX,e.movementY)
 });
 listen(stage,'pointermove',e=>{
  if(!drag||ptr!==e.pointerId)return;
  move((e.clientX-x)*2.56,(e.clientY-y)*2.56);x=e.clientX;y=e.clientY
 });
 for(const type of ['pointercancel','pointerup'])listen(stage,type,e=>{if(ptr===e.pointerId)clear()});
 listen(window,'keydown',e=>{
  if(e.code!=='Tab'||!w.panorama||blocked())return;
  e.preventDefault();if(!e.repeat){cursor=!cursor;clear()}
 });
 listen(document,'pointerlockchange',()=>{
  if(document.pointerLockElement===stage){
   if(!w.panorama||blocked()||cursor)clear();else locked=true
  }else if(locked){
   locked=false;cursor=true;
   if(w.panorama&&!blocked()&&!document.hidden)w.pauseCamera?.()
  }
 });
 listen(window,'blur',clear);signal.addEventListener('abort',()=>{clear();cancelAnimationFrame(id)});
 listen(stage,'wheel',e=>{
  if(!w.panorama||blocked())return;e.preventDefault();e.stopImmediatePropagation();
  target=max(.51,min(2.5,target*exp(cap(e.deltaY*(e.deltaMode?35:1),160)*.00168)));wake()
 },{capture:true,passive:false});
 listen(window,'keydown',e=>{if(e.code==='KeyV'&&w.panorama&&!blocked()){home=true;wake()}});
 return {wake,reset(){clear();cursor=false;w.cameraTilt=pitch=tilt=0;w.range=z=target=1},clear}
}
