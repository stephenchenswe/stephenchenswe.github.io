import * as T from '../vendor/three/build/three.module.js';
import {kit,clear} from './accessories.js';
import {fade,v} from '../Animation/pose.js?v=193';

export function academicScene(parent){
  const root=new T.Group();
  root.name='Study and lecture hall';parent.add(root);
  let active='',pen,tip,spark,board,lines=[];
  const up=v(0,1,0),axis=v(),point=v();
  function build(key){
    clear(root);active=key;lines=[];pen=spark=board=null;
    const {mat,mesh,box,group,tube,ball,ring,surface}=kit(root);
    const brass=mat(0xe1b76d,.58,.31),gilt=mat(0xffdc92,.32,.35),shadow=0x321c1c;
    const woodTile=surface(root,1,1,c=>{
      c.fillStyle='#94512e';c.fillRect(0,0,512,640);
      for(let i=0;i<620;i++){
        c.strokeStyle=i%5===0?'#f0ae6148':i%3===0?'#411d142b':'#4a23152a';
        c.lineWidth=.5+(i%7)*.29;c.beginPath();
        for(let x=-2;x<520;x+=5)c.lineTo(x,i*1.04+5*Math.cos(.015*x+.22*Math.cos(i*.114))+2*Math.sin(.041*x+i*.29)+Math.sin(x*.064+i*7));
        c.stroke();
      }
    });
    const wood=woodTile.material;wood.color.set(0xd0b7a0);woodTile.removeFromParent();woodTile.geometry.dispose();
    const cylinder=(p,c,x,y,z,r,R,h)=>mesh(p,new T.CylinderGeometry(r,R,h,32),c,x,y,z);
    if(key.startsWith('lecture-')){
      const kind=key.split('-')[1];
      board=group(root,-.055,1.173,-.336);
      box(board,wood,0,0,0,1.565,1.048,.065);
      for(const s of [-1,1]){
        box(board,brass,0,s*.485,.037,1.49,.009,.01);
        box(board,brass,s*.743,0,.037,.009,.977,.01);
        box(board,wood,s*.67,-.833,-.01,.045,.653,.052);
        box(board,shadow,s*.67,-1.13,-.01,.091,.035,.30);
        for(const a of [-1,1])ball(board,brass,s*.67,-1.153,-.01+a*.114,.023);
      }
      const panel=surface(board,1.46,.952,c=>{
        c.fillStyle='#173e3b';c.fillRect(0,0,512,640);
        for(let i=0;i<9000;i++){
          c.fillStyle=i%4===0?'#e5e7b917':'#041d2317';
          c.fillRect((i*173)%512,(i*859.67)%640,1+(i%5),.71);
        }
        c.fillStyle='#fae6ad';c.font='bold 33px Georgia,serif';c.fillText(({graph:'Graphs',tree:'Trees',memory:'Memory'})[kind],18,61);
        c.font='26px monospace';c.fillText('CS   /   04',337,59);
        c.strokeStyle='#c1d7bc';c.lineWidth=2.7;
        const line=(x,y,X,Y)=>{c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()};
        line(18,85,490,85);
        c.font='26px monospace';c.fillStyle='#fff1c0';
        if(kind==='memory'){
          ['L1','L2','L3','RAM'].forEach((s,i)=>{
            c.strokeStyle=['#fbd56e','#eda77b','#ace3df','#f9ebab'][i];
            c.strokeRect(75-16*i,132+99*i,65+32*i,75);c.fillText(s,91-i*3,180+99*i);
            if(i<3)line(108,208+i*99,108,230+i*99);
          });
        }else{
          const points=kind==='tree'?[[106,156],[57,286],[152,286],[30,424],[83,424],[141,424],[193,424]]:[[53,171],[156,207],[79,314],[157,407],[37,459]];
          for(const [i,j] of kind==='tree'?[[0,1],[0,2],[1,3],[1,4],[2,5],[2,6]]:[[0,1],[1,2],[0,2],[1,3],[2,4],[3,4]]){
            line(...points[i],...points[j]);
          }
          points.forEach(([x,y],i)=>{
            c.fillStyle='#174143';c.strokeStyle=i%2?'#fee299':'#8ae2d1';c.beginPath();c.ellipse(x,y,19,30,0,0,Math.PI*2);c.fill();c.stroke();
            c.fillStyle='#fff7d4';c.fillText(String.fromCharCode(65+i),x-8,y+10);
          });
        }
        c.fillStyle='#ebefdb';c.font='24px monospace';
        const words=kind==='memory'?['Locality','Hit rate','Latency']:kind==='tree'?['Root','Children','Leaves']:['Vertices','Edges','Paths'];
        words.forEach((s,i)=>{c.fillText(s,349,178+i*83);line(349,196+i*83,475,196+i*83)});
        c.fillStyle='#9ed9c6';c.fillText(kind==='memory'?'T = h + mr × p':kind==='tree'?'E = V − 1':'G = (V, E)',23,582);
        c.fillText(kind==='memory'?'h → hit':kind==='tree'?'A → B → D':'A → C → E',345,582);
      });
      panel.position.z=.034;
      box(board,wood,0,-.535,.061,1.56,.036,.154);
      for(let j=0;j<4;j++)box(board,[0xffe5b3,0xf0b0a0,0x8de8e4,0xffffff][j],.45+.065*j,-.511,.105,.048,.012,.013);
      box(board,0xbe814b,-.5,-.49,.104,.142,.042,.059);box(board,0x434347,-.5,-.511,.104,.142,.009,.059);
      spark=ring(board,new T.MeshBasicMaterial({color:0xffdb85}),-.448,.19,.048,.054,.003);
      return;
    }
    const leather=mat(0x274945,0,.82),burgundy=mat(0x732b31,0,.74);
    // Turned feet, stretcher rails, inset leather blotter and brass drawer pulls.
    for(const s of [-1,1]){
      for(const z of [.256,.671]){
        const x=s*.633;
        cylinder(root,wood,x,.309,z,.039,.028,.556);
        for(const [y,r] of [[.06,.048],[.136,.039],[.427,.041],[.545,.049]]){
          ball(root,wood,x,y,z,r,r*.8,r);
          cylinder(root,brass,x,y+.019,z,r*.91,r*.97,.009);
        }
        box(root,wood,x,.6,z,.091,.116,.089);
        box(root,shadow,x,.016,z,.095,.032,.097);
      }
      box(root,wood,s*.633,.162,.462,.042,.044,.413);
      box(root,wood,s*.633,.596,.456,.073,.105,.404);
    }
    box(root,shadow,0,.613,.692,1.28,.102,.043);
    for(let i=-1;i<=1;i++){
      const x=i*.401;
      box(root,wood,x,.614,.721,.39,.092,.031);
      box(root,shadow,x,.614,.738,.34,.065,.006);
      box(root,wood,x,.614,.742,.331,.057,.006);
      ball(root,brass,x,.618,.756,.023,.016,.011);
      ring(root,brass,x,.596,.764,.019,.003);
    }
    box(root,wood,0,.679,.462,1.441,.039,.58);
    box(root,brass,0,.699,.462,1.445,.008,.587);
    box(root,wood,0,.714,.462,1.475,.024,.601);
    box(root,leather,0,.728,.433,.75,.005,.463);
    for(const s of [-1,1]){
      box(root,brass,0,.731,.433+s*.216,.72,.001,.003);
      box(root,brass,s*.359,.731,.433,.003,.001,.438);
    }
    const leaf=group(root,-.012,.737,.406);
    const page=surface(leaf,.327,.323,c=>{
      c.fillStyle='#fcf4da';c.fillRect(0,0,512,640);
      c.fillStyle='#23354c';c.font='bold 29px Georgia,serif';
      c.fillText(key==='paper'?'Systems Research':'Manuscript Review',46,66);
      c.fillStyle='#826545';c.font='18px Georgia,serif';c.fillText('S. CHEN     /     WORKING PAPER',48,105);
      c.fillRect(48,125,416,2);
      for(let i=0;i<9;i++)for(let j=0;j<2;j++){
        c.fillStyle=i===0?'#322a25':'#505d65';
        c.fillRect(48+215*j,155+i*22,147+43*Math.cos(i*.66+j*.47)**2,i?3:6);
      }
    });
    page.rotation.x=-Math.PI/2;page.rotation.z=Math.PI;
    for(let i=0;i<4;i++)lines.push(box(leaf,key==='paper'?0x283c51:0x9b3034,0,.001,.006-.022*i,.154,.001,.002));
    for(const s of [-1,1])for(let j=0;j<(s===1?5:3);j++){
      const book=group(root,s*.521,.752+.047*j,s<0?.586:.527);book.rotation.y=.068*Math.sin(2.2*j+s);
      const cover=[0x294553,0x803d31,0x224d43,0x52304a,0x253746][j];
      box(book,0xe8daba,0,0,0,.246,.037,.175);
      for(const g of [-1,1])box(book,cover,0,.02*g,0,.25,.005,.18);
      box(book,cover,0,0,.087,.25,.04,.012);
      for(const g of [-1,1])for(const x of [.083,.097])box(book,gilt,g*x,0,.094,.003,.036,.002);
      for(const w of [-1,1])box(book,gilt,0,w*.005,.094,w<0?.036:.073,.002,.002);
    }
    const lamp=group(root,-.536,.726,.309);
    cylinder(lamp,brass,0,.015,0,.078,.099,.03);
    cylinder(lamp,shadow,0,.038,0,.045,.072,.018);
    cylinder(lamp,brass,0,.19,0,.012,.018,.317);
    for(const y of [.079,.281,.338])ball(lamp,brass,0,y,0,.028,.034,.028);
    const shade=mat(0x327767,.16,.27);shade.emissive.set(0x154b3a);
    cylinder(lamp,shade,0,.395,0,.067,.154,.132);
    for(const [y,r] of [[.33,.154],[.461,.068]])cylinder(lamp,gilt,0,y,0,r+.002,r+.002,.008);
    ball(lamp,gilt,0,.485,0,.017,.029,.017);
    ball(lamp,new T.MeshBasicMaterial({color:0xffdf90}),0,.324,0,.065,.019,.063);
    const light=new T.PointLight(0xffbc63,.185,.81,1.75);light.position.set(.04,.292,.021);lamp.add(light);
    tube(lamp,brass,[[.049,.356,0],[.082,.315,.041],[.085,.18,.046]],.002);
    ball(lamp,brass,.085,.178,.046,.008);
    const chair=group(root,0,0,-.065);
    for(const x of [-.218,.218])for(const z of [-.162,.161]){
      const high=z<0?1.197:.433;
      cylinder(chair,wood,x,high*.5,z,.023,.029,high);
      ball(chair,brass,x,high,z,.031,.043,.031);
    }
    box(chair,wood,0,.417,0,.49,.054,.415);
    box(chair,burgundy,0,.461,0,.481,.05,.413);
    box(chair,wood,0,.844,-.176,.432,.621,.044);
    box(chair,burgundy,0,.85,-.146,.377,.517,.03);
    for(let i=0;i<12;i++)for(const s of [-1,1])ball(chair,brass,.187*s,.6+i*.044,-.127,.007);
    pen=group(root);
    cylinder(pen,0x262636,0,.089,0,.006,.004,.15);
    cylinder(pen,brass,0,.012,0,.005,.0004,.024);
    for(const y of [.031,.094,.168])cylinder(pen,gilt,0,y,0,.006,.006,.006);
    ball(pen,0xe4d2a7,0,.207,0,.016,.066,.004);
    cylinder(pen,brass,0,.199,0,.001,.002,.108);
    tip=point;
  }
  return {update(key,t,span,body,angle){
    const writing=key==='paper'||key==='review';
    root.visible=writing||key.startsWith('lecture-');
    if(!root.visible)return;
    if(active!==key)build(key);
    const u=t/span,k=fade(u,0,.136)*fade(1-u,0,.136);
    if(board){
      spark.position.set(-.52,.124,.057);
    }else{
      const grip=point.clone().copy(body.joints.pen).applyAxisAngle(up,angle).sub(parent.position);
      pen.visible=k>.985&&body.sit>.98;
      if(pen.visible){
        tip.set(grip.x+.036,.741,grip.z+.017);
        axis.copy(grip);axis.y+=body.lift;axis.sub(tip).normalize();
        pen.position.copy(tip);pen.quaternion.setFromUnitVectors(up,axis);
      }
      lines.forEach((line,i)=>{
        const n=Math.max(.001,Math.min(1,(u-.19)*6.4-i));
        line.scale.x=n;line.position.x=-.098+.077*n;
      });
    }
  },dispose(){clear(root);root.removeFromParent()}};
}
