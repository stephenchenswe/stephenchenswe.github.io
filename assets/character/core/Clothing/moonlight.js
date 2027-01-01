import { edgeSprings } from './hem.js?v=777';
import * as T from '../vendor/three/build/three.module.js';

const TAU = 2 * Math.PI;
const ink = 'white';
let floral;
// One repeating lace tile for the collection. The alpha channel carries
// the embroidered thread coverage independently of each fabric colour.
function embroidery() {
  if (floral) return floral;
  const c =
    typeof OffscreenCanvas !== 'undefined'
      ? new OffscreenCanvas(1536, 3072)
      : document.createElement('canvas');
  c.width = 1536;
  c.height = 3072;
  const g = c.getContext('2d');
  g.scale(4, 4);
  g.lineCap = g.lineJoin = 'round';
  g.strokeStyle = g.fillStyle = ink;
  function stroke(width, alpha = 1) {
    g.globalAlpha = alpha;
    g.lineWidth = width;
    g.stroke();
  }
  function curl(x, y, size, direction) {
    g.beginPath();
    for (let i = 0; i < 100; i++) {
      const t = i / 99,
        a = t * 8.6,
        r = size * (1 - t);
      g.lineTo(x + direction * r * Math.cos(a), y + r * Math.sin(a));
    }
    stroke(1.35, 0.9);
  }
  function leaf(x, y, a, len, w) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.beginPath();
    g.moveTo(0, 0);
    g.bezierCurveTo(-w, -0.35 * len, -w * 0.56, -0.71 * len, 0, -len);
    g.bezierCurveTo(w * 0.06, -0.68 * len, w * 1.2, -0.46 * len, 0, 0);
    g.globalAlpha = 0.4;
    g.fill();
    stroke(1.25, 0.94);
    for (let vein = 1; vein < 8; vein++) {
      const t = vein / 9;
      g.beginPath();
      g.moveTo(0, -len * t);
      g.lineTo(-w * 0.31 * Math.sin(t * Math.PI), -len * (t + 0.112));
      g.moveTo(0, -len * t);
      g.lineTo(w * 0.4 * Math.sin(t * Math.PI), -len * (t + 0.135));
      stroke(0.64, 0.88);
    }
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(-w * 0.23, -0.34 * len, 0, -len);
    stroke(0.86, 0.94);
    g.restore();
  }
  function flower(x, y, r, n, angle) {
    for (let i = 0; i < n; i++)
      leaf(x, y, angle + (i * TAU) / n, r * (0.91 + 0.08 * Math.cos(i * 4)), r * 0.43);
    for (let i = 0; i < n; i++) leaf(x, y, angle + ((i + 0.45) * TAU) / n, r * 0.58, r * 0.23);
    g.globalAlpha = 1;
    g.beginPath();
    g.arc(x, y, 0.146 * r, 0, TAU);
    g.fill();
    for (let i = 0; i < 10; i++) {
      g.beginPath();
      g.arc(x + 0.23 * r * Math.cos((TAU * i) / 10), y + 0.23 * r * Math.sin((TAU * i) / 10), 1.28, 0, TAU);
      g.fill();
    }
  }
  for (let k = 0; k < 3; k++) {
    const shift = k * 128;
    for (let j = 0; j < 5; j++) {
      g.beginPath();
      for (let i = 0; i <= 128; i++) g.lineTo(shift + i, 696 + j * 9 + Math.sin((i * Math.PI) / 128) * 26);
      stroke(j === 4 ? 3 : 1.36, j === 2 ? 0.44 : 0.9);
    }
    for (let i = 0; i < 16; i++) {
      const x = shift + i * 8;
      g.beginPath();
      g.arc(x + 4, 735 + 26 * Math.sin(((8 * i + 4) * Math.PI) / 128), 4, 0.04, Math.PI - 0.04);
      stroke(1.6);
      g.beginPath();
      g.arc(x + 4, 688 + 26 * Math.sin(((8 * i + 4) * Math.PI) / 128), 1.9, 0, TAU);
      g.globalAlpha = 0.95;
      g.fill();
    }
  }
  for (let sign of [-1, 1]) {
    g.beginPath();
    g.moveTo(192, 700);
    g.bezierCurveTo(192 + sign * 120, 694, 192 + sign * 143, 611, 192 + sign * 174, 681);
    stroke(2);
    g.beginPath();
    g.moveTo(192, 674);
    g.bezierCurveTo(192 + sign * 91, 601, 192 + sign * 110, 647, 192 + sign * 167, 585);
    stroke(2.1);
    for (let i = 1; i < 8; i++) {
      const x = 192 + sign * (25 + 18 * i),
        y = 671 - 39 * Math.sin(i * 0.33);
      leaf(x, y, sign * (i % 2 ? 0.63 : 2.09), 22 + (i % 3) * 6, 7.7);
    }
    // Paired scrolls, picot and seed pearls between the flower sprays.
    for (let j = 0; j < 3; j++) {
      const x = 192 + sign * (109 + j * 15),
        y = 575 - j * 41;
      g.beginPath();
      g.moveTo(192 + sign * 48, 583);
      g.bezierCurveTo(x + sign * 19, 540, x - sign * 54, y - 32, x, y);
      stroke(1.7 - j * 0.2, 0.85);
      flower(x, y, 17 - j, 6, j * 0.3);
      curl(x - sign * 9, y - 34, 14, -sign);
      for (let k = 0; k < 10; k++) {
        g.beginPath();
        g.arc(x - sign * (k * 1.7 + 9), y - 54 - 4 * k, 1.07, 0, TAU);
        g.fill();
      }
    }
    for (let i = 0; i < 15; i++) {
      const x = 192 + sign * (57 + 5 * i),
        y = 644 + 18 * Math.sin(i * 0.2);
      g.beginPath();
      g.arc(x, y, 1.95, 0, TAU);
      g.globalAlpha = 0.94;
      g.fill();
    }
    curl(192 + sign * 110, 565, 26, sign);
    curl(192 + sign * 139, 688, 18, sign);
    flower(192 + sign * 136, 630, 34, 5, 0.28);
    g.beginPath();
    g.moveTo(192, 622);
    g.bezierCurveTo(192 + sign * 146, 533, 192 + sign * 59, 490, 192 + sign * 6, 449);
    stroke(2.6);
    for (let i = 0; i < 5; i++)
      leaf(
        192 + sign * (44 + Math.sin(i * 0.74) * 37),
        574 - i * 21,
        sign * (i % 2 ? 0.96 : -0.55),
        27 + i,
        8
      );
  }
  for (let j = 0; j < 4; j++) {
    const sign = j % 2 ? 1 : -1,
      y = 487 - 92 * j;
    g.beginPath();
    g.moveTo(192, y);
    g.bezierCurveTo(192 + sign * 75, y - 49, 192 + sign * 35, y - 66, 192, y - 92);
    stroke(2.6 - j * 0.35, 0.96);
    leaf(192 + sign * 36, y - 45, sign * 1.02, 42 - j * 4, 8);
    leaf(192 + sign * 34, y - 52, sign * 0.15, 31, 8);
    curl(192 + sign * 18, y - 70, 17 - j * 2, sign);
    flower(192, y - 76, 28 - j * 3, 5, j * 0.8);
  }
  flower(192, 605, 70, 6, 0.16);
  flower(192, 499, 43, 5, 0.48);
  leaf(192, 116, 0, 66, 10);
  for (let j = 0; j < 21; j++) {
    g.beginPath();
    g.arc(192 + 79 * Math.sin(j * 0.56), 132 + 21 * j, j % 3 === 0 ? 2 : 1.14, 0, TAU);
    g.fill();
  }
  // Pack height derivatives into the spare channels of the same atlas.
  // The alpha coverage and raised metal thread share a single texture fetch.
  const pixels = new Uint8Array(g.getImageData(0, 0, c.width, c.height).data.buffer);
  const stride = c.width * 4;
  for (let j = stride + 4; j < pixels.length - stride - 4; j += 4) {
    pixels[j] = 128 + ((pixels[j + 7] - pixels[j - 1]) >> 1);
    pixels[j + 1] = 128 + ((pixels[j + stride + 3] - pixels[j - stride + 3]) >> 1);
    pixels[j + 2] = pixels[j + 3];
  }
  floral = new T.DataTexture(pixels, c.width, c.height);
  floral.minFilter = T.LinearMipmapLinearFilter;
  floral.magFilter = T.LinearFilter;
  floral.generateMipmaps = true;
  floral.wrapS = T.RepeatWrapping;
  floral.anisotropy = 4;
  floral.needsUpdate = true;
  return floral;
}

const vertexHeader = `
 uniform float textileTime;
 uniform vec3 clothMotion;
 uniform vec3 edgeMotion[6];
 uniform vec3 fallDirection;
 uniform vec4 trainState;
 uniform vec3 legArc[6];
 uniform float walkMix;
 varying vec2 fabricUv;
 attribute float flutter;
`;
const move = `
 fabricUv=uv;
 float hemAngle=atan(position.x,-position.z);
 float response=flutter*flutter;
 vec2 polar=position.xz/max(.001,length(position.xz));
 vec3 nearEdge=mix(edgeMotion[1],edgeMotion[4],.5+.5*polar.x);
 vec3 farEdge=mix(edgeMotion[0],edgeMotion[3],.5+.5*polar.x);
 vec3 sideEdge=mix(edgeMotion[2],edgeMotion[5],.5+.5*polar.x);
 vec3 delta=mix(mix(nearEdge,farEdge,.5+.5*polar.y),sideEdge,polar.x*polar.x);
 float twist=response*(clothMotion.x+.018*sin(2.0*textileTime+hemAngle*3.0));
 float ca=cos(twist), sa=sin(twist);
 transformed.xz=mat2(ca,sa,-sa,ca)*transformed.xz;
 transformed+=response*(delta*1.28+fallDirection*(.045+.079*response));
 transformed.x+=response*(clothMotion.y+.005*sin(2.1*textileTime+hemAngle));
 transformed.z+=response*(clothMotion.z+.006*cos(2.4*textileTime+hemAngle*2.0));
 transformed.y+=response*(.003+.003*cos(1.6*textileTime+hemAngle*4.0));
 // The trailing edge lags behind a turn. As it touches the floor, use
 // friction in the tangent plane and keep the vertical contact unilateral.
 float contact=1.-smoothstep(.008,.21,position.y-trainState.z);
 float train=contact*smoothstep(.13,.58,position.z);
 float yawLag=trainState.x*train;
 float cLag=cos(yawLag),sLag=sin(yawLag);
 transformed.xz=mat2(cLag,sLag,-sLag,cLag)*transformed.xz;
 transformed.z+=train*trainState.y;
 float slitAngle=hemAngle-trainState.w;
 float foldSide=sin(slitAngle);
 float opening=exp(-12.*abs(foldSide))*smoothstep(.74,1.,cos(slitAngle));
 float strideSpace=clamp(abs(clothMotion.x)*.4+clothMotion.z*3.,0.,1.);
 transformed.x+=step(-1.,trainState.w)*opening*sign(foldSide)*strideSpace*.075*smoothstep(.0,.44,flutter);
 transformed.y=mix(transformed.y,position.y,contact*.87);
 transformed.y=max(trainState.z+.002,transformed.y);
 // Front and rear panels contact the posed thigh and shin in bind space.
 // Preserve openings and embroidery by using the same field for every layer.
 if(walkMix>.001&&position.y<1.001){
  float zSign=sign(position.z);
  float edge=0.;
  for(int k=0;k<6;k+=3){
   vec3 hip=legArc[k],knee=legArc[k+1],ankle=legArc[k+2];
   float t=clamp((hip.y-position.y)/max(.09,hip.y-knee.y),0.,1.);
   float r=clamp((knee.y-position.y)/max(.07,knee.y-ankle.y),0.,1.);
   vec3 center=mix(mix(hip,knee,t),ankle,r);
   float radius=mix(mix(.139,.111,t),.092,r)+.023;
   float dx=transformed.x-center.x;
   float halfDepth=sqrt(max(0.,radius*radius-dx*dx));
   float limb=mix(.0,center.z*zSign+halfDepth+.011,1.-smoothstep(.023,.134,abs(dx)-radius));
   edge=max(edge,limb);
  }
  float loose=walkMix*smoothstep(.001,.049,abs(position.z))*(1.-smoothstep(.905,1.0,position.y));
  transformed.z+=zSign*loose*max(0.,edge-zSign*transformed.z);
  transformed.x+=walkMix*sign(position.x)*.04*smoothstep(.062,.17,abs(position.x))*(1.-smoothstep(.72,1.,position.y));
 }

`;
const fragmentHeader = `
 uniform float textileTime;
 uniform sampler2D embroideryMap;
 uniform vec3 moonTint;
 uniform vec3 threadTint;
 uniform vec4 fabricCut;
 varying vec2 fabricUv;
 float starPoint(vec2 delta,float rate){
   vec2 d=abs(delta)*vec2(1.,rate);
   float dots=exp(-950.*dot(d,d))+.28*exp(-110.*dot(d,d));
   float rays=exp(-115.*min(d.x,d.y)-13.*max(d.x,d.y));
   return dots+.65*rays;
 }
`;
// The reflected band, edge shine and stitch glints are local to this shader.
const silk = `
 vec2 local=fabricUv;
 float cells=local.x*fabricCut.x;
 float tile=floor(cells);
 float phase=6.2831853*fract(tile*.61803+.277);
 float arc=sin(6.2831853*cells);
 float weaveY=1.-(1.-local.y)*fabricCut.y;
 vec4 relief=texture2D(embroideryMap,vec2(cells,clamp(weaveY,0.,1.)));
 float trim=relief.a*step(.005,weaveY);
 float ridge=dot(relief.rg-vec2(.502),vec2(cos(.7*textileTime),sin(.7*textileTime)))*step(.005,weaveY);
 vec2 jacquard=vec2(cells*2.+.5,fract(weaveY*2.));
 float damask=texture2D(embroideryMap,jacquard).a;
 vec2 warp=local*vec2(1854.,2940.);
 float visibleThread=1.-smoothstep(1.,3.,max(fwidth(warp.x),fwidth(warp.y)));
 float grain=visibleThread*(.5*sin(warp.x+warp.y)+.5*cos(warp.y-warp.x));
 float lace=1.-smoothstep(.04,.075,(1.-local.y)*fabricCut.y);
 float sweep=.5+.5*cos(6.28318*(local.x*2.-local.y*.67)+textileTime*.57);
 float edginess=clamp(1.-abs(dot(normalize(vViewPosition),normal)),0.,1.);
 float band=pow(max(.0,sweep),6.)*(.3+.7*pow(abs(normal.x),.76));
 float silk=pow(.5+.5*sin(15.*normal.x+normal.y*3.+local.y*3.2+.74*textileTime),10.);
 float ridgeLight=pow(.5+.5*cos(normal.x*10.+local.y*2.5+arc*.9-textileTime*.63),4.);
 float gloss=(.004+.087*band+.019*silk+.071*pow(edginess,3.)+.023*ridgeLight)*(.57+.43*abs(normal.x));
 float seam=1.-smoothstep(.003,.013,1.-local.y);
 float detail=max(seam*.74,trim)*fabricCut.z;
 float halo=pow(.5+.5*sin(phase+textileTime*1.18+weaveY*2.),6.);
 vec2 starCoord=vec2(fract(cells)-.5,weaveY-.786);
 float twinkle=starPoint(starCoord,1.8)*pow(.5+.5*cos(phase+textileTime*(1.92+.24*sin(phase))),19.);
 twinkle+=starPoint(vec2(fract(cells)-.854,weaveY-.822),1.8)*pow(.5+.5*cos(phase*2.17-textileTime*1.84),25.);
 float fold=clamp(.73+.14*arc+.19*sweep+.08*ridgeLight+.043*grain,.42,1.28);
 outgoingLight=outgoingLight*fold+moonTint*gloss;
 outgoingLight+=moonTint*damask*(.009+.085*band+.016*halo)*fabricCut.z;
 outgoingLight=mix(outgoingLight,threadTint*(.37+.67*halo+.47*sweep+.41*ridgeLight+.48*ridge),clamp(detail*1.16,0.,1.));
 outgoingLight+=moonTint*(.034*lace+detail*(.37*halo+.32*band)+.075*ridge*trim)+vec3(1.,.967,.895)*twinkle*2.7*fabricCut.z;
 if(fabricCut.w>.5){
   // Crossing warp and weft with open diamond cells, filtered at distance.
   vec2 bias=vec2(cells*6.,local.y*19.*fabricCut.y);
   vec2 loom=vec2(bias.x+bias.y,bias.x-bias.y);
   vec2 distanceToYarn=abs(fract(loom+.5)-.5);
   vec2 pixel=max(vec2(.002),fwidth(loom));
   vec2 yarn=1.-smoothstep(vec2(.036)-.46*pixel,vec2(.073)+.46*pixel,distanceToYarn);
   float focus=1.-smoothstep(.33,1.22,max(pixel.x,pixel.y));
   float net=mix(.205,max(yarn.x,yarn.y),focus);
   float motif=max(max(trim,.68*damask),.86*seam);
   float crystal=starPoint(distanceToYarn,.92)*focus;
   float pulse=pow(.5+.5*cos(phase*1.29+floor(loom.x+.5)*3.1+floor(loom.y+.5)*1.87+textileTime*1.92),28.);
   outgoingLight+=threadTint*(.098*net+.14*damask+.035*halo)+vec3(1.,.936,.864)*pulse*crystal*1.65;
   diffuseColor.a*=clamp(.018+.68*net+.94*motif+.72*crystal*pulse,.015,1.);
   if(diffuseColor.a<.028) discard;
 }
`;

// A single skinned batch for the little points of reflected light. Each
// anchor copies a stitch from a panel, including the weights and flutter.
// Depth testing keeps points on the far side hidden through a turn.
function glintBatch(anchors, uniforms) {
  const geometry = new T.BufferGeometry();
  const position = [],
    uv = [],
    joint = [],
    weight = [],
    flutter = [],
    cycle = [],
    indices = [];
  for (const [i, a] of anchors.entries()) {
    for (const [x, y] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      position.push(...a.p);
      uv.push(x, y);
      joint.push(...a.j);
      weight.push(...a.w);
      flutter.push(a.f);
      cycle.push(i * 2.39996 + a.u * 2.4);
    }
    const k = 4 * i;
    indices.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  for (const [name, data, n] of [
    ['position', position, 3],
    ['uv', uv, 2],
    ['skinWeight', weight, 4],
    ['flutter', flutter, 1],
    ['cycle', cycle, 1],
  ]) {
    geometry.setAttribute(name, new T.Float32BufferAttribute(data, n));
  }
  geometry.setAttribute('skinIndex', new T.Uint16BufferAttribute(joint, 4));
  geometry.setIndex(indices);
  const material = new T.ShaderMaterial({
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    uniforms,
    vertexShader:
      vertexHeader +
      `
    #include <common>
    #include <skinning_pars_vertex>
    attribute float cycle;
    varying float glow;
    void main(){
      #include <skinbase_vertex>
      #include <begin_vertex>
      ` +
      move +
      `
      #include <skinning_vertex>
      float gate = .5+.5*cos(cycle+textileTime*(1.49+.33*sin(cycle)));
      glow=pow(gate,32.)*(.65+.35*sin(cycle*4.+textileTime));
      vec4 mv=modelViewMatrix*vec4(transformed,1.);
      mv.xy+=uv*(.013+.025*glow);
      mv.z+=.0032;
      gl_Position=projectionMatrix*mv;
    }`,
    fragmentShader: `
    uniform vec3 shine;
    varying vec2 fabricUv;
    varying float glow;
    void main(){
      vec2 p=abs(fabricUv);
      float r=length(p);
      float a=exp(-29.*min(p.x,p.y)-3.4*max(p.x,p.y));
      float b=exp(-17.*abs(p.x-p.y)-6.5*r);
      float energy=(a+.48*b+.65*exp(-12.*r*r))*(1.-smoothstep(.65,1.,r));
      gl_FragColor=vec4(mix(shine,vec3(1.),.45),energy*glow);
      #include <colorspace_fragment>
    }`,
  });
  return { geometry, material };
}

export function fabricSet(palette, textileTime, lift = 0, slit = false) {
  const trainState = { value: new T.Vector4(0, 0, -lift, slit ? (palette.span === 0.277 ? 0 : 0.49) : -4) };
  let tailAngle = 0, drag = 0;
  const clothMotion = { value: new T.Vector3() },
    materials = new Map();
  const legArc={value:Array.from({length:6},()=>new T.Vector3())},walkMix={value:0};
  const guides = edgeSprings();
  const edgeMotion = { value: guides.out };
  const fallDirection = { value: new T.Vector3() };
  const up = new T.Vector3(0, 1, 0);
  let velocity = 0,
    swing = 0,
    prev;
  function material(base, cells = 8, aspect = 1, amount = 1, lace = false) {
    const key = [base, cells, aspect, amount, lace].join();
    if (materials.has(key)) return materials.get(key);
    const mat = new T.MeshStandardMaterial({
      color: base,
      metalness: 0.012,
      roughness: lace ? 0.89 : 0.82,
      side: T.DoubleSide,
      transparent: lace,
      depthWrite: !lace,
    });
    mat.customProgramCacheKey = () => 'moonlit-silk';
    mat.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, {
        textileTime,
        clothMotion,
        edgeMotion,
        fallDirection,
        trainState,legArc,walkMix,
        embroideryMap: { value: embroidery() },
        moonTint: { value: new T.Color(palette.shine) },
        threadTint: { value: new T.Color(palette.thread) },
        fabricCut: { value: new T.Vector4(cells, aspect, amount, lace ? 1 : 0) },
      });
      s.vertexShader =
        vertexHeader +
        s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + move);
      s.fragmentShader =
        fragmentHeader +
        s.fragmentShader.replace('#include <opaque_fragment>', silk + '\n#include <opaque_fragment>');
    };
    mat.userData.embroidery = [cells, aspect];
    mat.userData.strength = amount;
    materials.set(key, mat);
    return mat;
  }
  function step(dt, yaw, params, joints, stride) {
    const h = Math.min(0.065, dt || 0);
    walkMix.value=params.walk?.campus?params.walk.stride:0;
    if(walkMix.value&&joints.strideLegs){
      let i=0;
      for(const leg of joints.strideLegs)for(const b of leg)
        legArc.value[i++].set(-b.x,b.y,-b.z);
    }
    const rate =
      prev == null || !h
        ? 0
        : T.MathUtils.clamp(Math.atan2(Math.sin(yaw - prev), Math.cos(yaw - prev)) / h, -7, 7);
    prev = yaw;
    guides.advance(h, yaw, params.slide || 0, params.up || 0, joints[1].wrist.y, stride || 0, joints.legs);
    const gravity = params.gravity || [0, -1, 0];
    fallDirection.value.fromArray(gravity).applyAxisAngle(up, -yaw).add(up);
    // The trailing panel has a longer relaxation time than the hanging silk.
    if (!h) tailAngle = drag = 0;
    const liftOff = Math.min(1, Math.abs(1 + gravity[1]));
    const follow = Math.exp(-(3.6 + 8 * liftOff) * h);
    tailAngle = T.MathUtils.clamp((tailAngle - h * rate * 0.64) * follow, -0.6, 0.6);
    const speed = Math.abs(stride || 0) + 0.15 * Math.abs(params.slide || 0);
    drag += (Math.min(0.108, 0.095 * speed) - drag) * (1 - Math.exp(-4.7 * h));
    trainState.value.x = tailAngle;
    trainState.value.y = drag;
    const goal = -0.044 * rate;
    velocity += h * (41 * (goal - swing) - 8.2 * velocity);
    swing += velocity * h;
    clothMotion.value.set(
      swing,
      T.MathUtils.clamp(-0.026 * (params.slide || 0), -0.048, 0.048),
      (walkMix.value?.032:.11) * Math.abs(stride || 0) + 0.028 * Math.abs(swing)
    );
  }
  step.reset = () => {
    prev = undefined;
    tailAngle = drag = velocity = swing = 0;
  };
  function glints(anchors) {
    const batch = glintBatch(anchors, {
      textileTime,
      clothMotion,
      edgeMotion,
      fallDirection,
      trainState,legArc,walkMix,
      shine: { value: new T.Color(palette.shine) },
    });
    materials.set('glints', batch.material);
    return batch;
  }
  return {
    material,
    step,
    glints,
    dispose() {
      for (const m of materials.values()) m.dispose();
    },
  };
}

// Shared with the gown. At the front hem u = 0, v = 1. Continue its
// phase from the instep to the toe without adding any scene lighting.
export function shoeGlow(material, textileTime, tint, accent = false) {
  material.customProgramCacheKey = () => 'moonlit-shoe-' + Number(accent);
  material.onBeforeCompile = (program) => {
    Object.assign(program.uniforms, {
      textileTime,
      reflectionTint: { value: new T.Color(tint) },
      setting: { value: Number(accent) },
    });
    program.vertexShader =
      'varying vec3 shoePoint;\n' +
      program.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n shoePoint = position;'
      );
    program.fragmentShader =
      `
      varying vec3 shoePoint;
      uniform float textileTime, setting;
      uniform vec3 reflectionTint;
    ` +
      program.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      float across = (abs(shoePoint.x)-.043)*27.;
      float travel = smoothstep(-.09,.14,.036-shoePoint.z);
      float phase = .89*textileTime-6.28318*.67-1.67*travel+.45*across;
      float glow = pow(.5+.5*cos(phase),6.);
      float satin = pow(.5+.5*cos(phase*1.32+normal.x*6.+normal.y*1.8),9.);
      float sparkle = pow(.5+.5*cos(phase*2.+.53*sign(shoePoint.x)),29.);
      float edge = pow(clamp(1.-abs(dot(normalize(vViewPosition),normal)),0.,1.),2.);
      outgoingLight += reflectionTint*(.004+.047*glow+.032*satin+.026*edge);
      outgoingLight += setting * (.28*glow+.74*sparkle) * vec3(1.,.964,.89);
      #include <opaque_fragment>
    `
      );
  };
}
