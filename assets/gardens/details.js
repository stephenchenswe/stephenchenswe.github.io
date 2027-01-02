import {T,mesh} from './craft.js';
export function sign(parent,text,x,y,z,w,h,side=0){
 let c=typeof OffscreenCanvas==='function'?new OffscreenCanvas(512,96):Object.assign(document.createElement('canvas'),{width:512,height:96}),p=c.getContext('2d');
 p.scale(.5,.5);p.fillStyle='#102b46';p.fillRect(0,0,1024,192);p.strokeStyle='#f5cc84';p.lineWidth=5;p.strokeRect(10,10,1004,172);
 p.textAlign='center';p.textBaseline='middle';p.fillStyle='#ffdf95';p.font='bold 111px Georgia,serif';p.fillText(text,512,103,951);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 let o=mesh(parent,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}),x,y,z);o.rotation.y=side;return o
}
