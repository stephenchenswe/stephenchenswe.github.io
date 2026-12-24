import * as T from '../vendor/three/build/three.module.js';
import {kit,clear} from './accessories.js';
import {experiments} from '../Animation/studio.js';


export function bench(parent){
  const root=new T.Group();parent.add(root);
  root.name='Systems lab';
  let active='',led=[],cursor,trace,scope;
  function build(action){
    clear(root);led=[];
    const {mat,box,group,ball,tube,surface}=kit(root);
    const rack=mat(0x303b4c,.43,.34),silver=mat(0xa8b7bf,.46,.4),onyx=0x13212c;
    const pine=0xcf9763;
    // A grounded ESD work surface, with cable tray, steel feet and rubber levellers.
    box(root,0x374852,0,.906,.479,1.43,.057,.55);
    box(root,pine,0,.925,.753,1.432,.025,.011);
    box(root,0x427b79,-.141,.939,.454,.795,.01,.413);
    for(const s of [-1,1]){
      for(const z of [.276,.679]){
        box(root,silver,s*.653,.45,z,.049,.87,.05);
        box(root,onyx,s*.653,.028,z,.064,.043,.063);
      }
      box(root,rack,s*.653,.218,.477,.046,.048,.42)
    }
    box(root,rack,0,.24,.274,1.315,.054,.068);
    box(root,0x637380,0,.843,.371,1.21,.06,.095);
    const board=group(root,-.29,.952,.397);
    box(board,0x163334,0,.004,0,.349,.021,.195);
    box(board,0x136557,0,.017,0,.34,.008,.192);
    for(let i=0;i<9;i++){
      box(board,rack,-.132+.033*i,.032,.04,.025,.028,.023);
      const light=new T.MeshBasicMaterial({color:0x96f8c5});
      led.push(ball(board,light,-.132+.033*i,.034,.065,.006));
      box(board,0xe1c27f,-.13+i*.032,.023,0,.002,.002,.076)
    }
    box(board,onyx,-.042,.031,-.031,.079,.018,.065);
    for(let i=0;i<5;i++)box(board,silver,-.078+i*.018,.041,-.031,.002,.005,.067);
    const frame=group(root,.428,1.088,.472);
    box(frame,rack,0,0,0,.445,.288,.185);
    box(frame,0xd3d7d6,0,0,.094,.42,.265,.012);
    box(frame,onyx,-.039,.015,.101,.305,.211,.009);
    const n=Object.keys(experiments).indexOf(action);
    const panel=surface(frame,.289,.199,c=>{
      c.fillStyle='#0a2132';c.fillRect(0,0,512,640);
      c.fillStyle='#d4ebfc';c.font='bold 44px monospace';c.fillText(['CH1 TRACE','ADDRESS','CLK / DIV','PORT 0','L1 / L2','SAMPLES'][n],22,66);
      c.strokeStyle='#24546c';c.lineWidth=2;
      for(let i=0;i<11;i++){c.beginPath();c.moveTo(50*i,90);c.lineTo(50*i,584);c.moveTo(0,90+49*i);c.lineTo(512,90+49*i);c.stroke()}
      for(let j=0;j<2;j++){
        c.strokeStyle=j?'#ffd86d':'#52f5c4';c.lineWidth=7;c.beginPath();
        for(let i=0;i<=500;i++){
          const t=i*(n+2)*.013+j*.72;
          const val=n===5||n===0?Math.sin(t):Math.sign(Math.sin(t))*(n===4?.42+.5*Math.sin(t*.2):.87);
          c.lineTo(i,215+j*224-val*74)
        }
        c.stroke()
      }
    });panel.position.set(-.039,.015,.108);
    cursor=box(frame,new T.MeshBasicMaterial({color:0xeefbfe}),-.16,.015,.11,.0025,.199,.003);
    for(let i=0;i<3;i++){
      ball(frame,rack,.158,.077-i*.071,.112,.025,.025,.021);
      box(frame,i===0?0x53caa9:pine,.158,.09-i*.071,.133,.004,.012,.003)
    }
    for(let i=0;i<4;i++)ball(frame,rack,-.14+i*.066,-.109,.111,.014,.014,.01);
    for(let s of [-1,1]){
      tube(root,s<0?0xf3b44d:0x1a2738,[[.31+s*.046,.98,.598],[.25+s*.045,.949,.671],[.01,.954,.67+s*.016],[-.115,1,.51+s*.04],[-.18,.982,.412+s*.035]],.005)
    }
    const mouse=group(root,.041,.975,.353);
    box(mouse,onyx,0,0,0,.186,.052,.119);
    for(let i=0;i<6;i++)box(mouse,silver,-.07+i*.027,.03,.016,.012,.017,.035);
    trace=box(root,0xe5b447,-.31,.951,.606,.248,.012,.014);
    scope=frame;
  }
  return {update(key,time,duration){
    root.visible=Object.hasOwn(experiments,key);
    if(!root.visible)return;
    if(active!==key){build(key);active=key}
    // Screen status can change. The bench and instruments stay in world space.
    scope.rotation.x=-.06;
    cursor.position.x=-.044;
    led.forEach((o,i)=>o.material.color.set((i+Math.floor(time*7))%3?0x92ffc6:0x164c39));
  },dispose(){clear(root);root.removeFromParent()}}
}
