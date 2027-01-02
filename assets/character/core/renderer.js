import {sampleMaid,loadMaid} from './Animation/maid.js?v=777';
import {seaside} from './seaside.js?v=777';
import {climate,rainGear} from './weather.js?v=777';
import { prefetch, pauseTransfers } from './Algorithms/transfers.js?v=777';
import { member, native } from '../../atelier/faculty.js?v=777';
import { faculty } from './Clothing/faculty.js?v=777';
import { academicScene } from './Clothing/academic.js?v=777';
import { bench } from "./Clothing/bench.js?v=777";
import { makeAccessories } from './Clothing/accessories.js?v=777';
import { createWand } from './Magic/wand.js?v=777';
import * as T from './vendor/three/build/three.module.js';
import { GLTFLoader } from './vendor/three/examples/jsm/loaders/GLTFLoader.js';
import { VRMLoaderPlugin, VRMUtils } from './vendor/three-vrm/three-vrm.module.js';

import { wardrobeFor, tuneSurfaces } from './Algorithms/wardrobe.js?v=777';
import { assetBytes, releaseBytes, verifyTextures } from './Algorithms/assets.js?v=777';
import { orbitPosition, orbitUp } from './Algorithms/view.js?v=777';
import { makeSeminar } from './Clothing/seminar.js?v=777';

const degrees = Math.PI / 180;

export async function createRenderer(canvas, { model: entry, chosen, attempt }) {
  const profile = entry.rig;
  const source = new URL('./Model/' + entry.file + '?v=193', import.meta.url).href;
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: !attempt,
    powerPreference: 'default',
    preserveDrawingBuffer: typeof canvas.transferToImageBitmap !== 'function',
    failIfMajorPerformanceCaveat: false,
    });
  if (!gl) throw Error('WEBGL2_UNAVAILABLE');
  const renderer = new T.WebGLRenderer({
    canvas,
    context: gl,
    alpha: true,
    antialias: !attempt,
    });

  let shaderError = false;
  renderer.debug.onShaderError = (gl,pr,v,f) => {
    console.error('Shader build',gl.getProgramInfoLog(pr),gl.getShaderInfoLog(v),gl.getShaderInfoLog(f));
    shaderError = true;
  };
  let lost = false;
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    lost = true;
    });
  canvas.addEventListener('webglcontextrestored', () => {
    lost = false;
    });
  renderer.setClearColor(0, 0);
  renderer.outputColorSpace = T.SRGBColorSpace;
  if ('drawingBufferColorSpace' in gl) gl.drawingBufferColorSpace = 'srgb';
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 12),
  scene = new T.Scene(),
  turn = new T.Group();
  const soft = new T.HemisphereLight(0xf3f7ff, 0xc2b1ae, 1.17),
  key = new T.DirectionalLight(0xfff6ee, 1.72),
  rim = new T.DirectionalLight(0xc9ddff, 0.82);
  key.position.set(-3.3, 4.1, 4.2);
  rim.position.set(3, 2.6, -3.2);
  scene.add(soft, key, rim, turn);
  const load = new GLTFLoader().register((p) => new VRMLoaderPlugin(p));
  const model = async () => {
    const data = await assetBytes(source, entry.bytes, entry.sha256, attempt);
    const gltf = await load.parseAsync(data, new URL('.', source).href);
    releaseBytes(source);
    const vrm = gltf.userData.vrm;
    if(vrm)vrm.__expressionNames=gltf.parser?.json?.meshes?.map(m=>({extras:{targetNames:m.extras?.targetNames||m.primitives?.[0]?.extras?.targetNames}}));
    if (!vrm || gltf.parser.json.extras.saviRig !== profile) throw Error('Unknown avatar rig');
    await verifyTextures(gltf.parser, renderer.capabilities.maxTextureSize);
    for (const bone of ['head', 'hips', 'spine', 'leftHand', 'rightHand', 'leftFoot', 'rightFoot']) {
      if (!vrm.humanoid?.getNormalizedBoneNode(bone)) throw Error('Missing required bone');
    }
    VRMUtils.rotateVRM0(vrm);
    const { materials } = tuneSurfaces(vrm.scene, renderer);

    const hairSurfaces = new Map();

    const hairDye = new T.Color(0xa3744d);
    const rootTint = new T.Color(0x73503b);
    const strandTint = new T.Color(0xb78960);
    const glintTint = new T.Color(0xe1bb86);
    const hairMidtones = [0x646779, 0x545868, 0x565968, 0x565968, 0x525665, 0x4c5261];
    for (const m of materials) {
      if (m.isOutline) {
        if (/_HAIR|_SKIN/.test(m.name)) m.visible = false;
        continue;
      }
      if (!m.color) continue;
      if (/_HAIR/.test(m.name) && m.map) {
        const newHair = new T.MeshStandardMaterial({
          name: m.name,
          vertexColors: false,
          map: m.map,
          normalMap: m.normalMap || null,
          normalScale: new T.Vector2(0.72, 0.72),
          side: m.side,
          color: hairDye,
          alphaTest: Math.max(0.38, m.alphaTest || 0),
          roughness: 0.43,
          metalness: 0,
          alphaToCoverage: !attempt,
          });
        const slot = /HairBack/.test(m.name) ? 0 : Number(m.name.match(/_HAIR_0([1-5])/)?.[1] || 1);
        const middle = new T.Color(hairMidtones[slot]);
        const mid = 0.2126 * middle.r + 0.7152 * middle.g + 0.0722 * middle.b;
        newHair.onBeforeCompile = (shader) => {
          Object.assign(shader.uniforms, {
            hairMiddle: { value: mid },
            rootTint: { value: rootTint },
            strandTint: { value: strandTint },
            glintTint: { value: glintTint },
            });
          shader.vertexShader =
            'varying vec3 hairBind;\n' +
            shader.vertexShader.replace(
            '#include <begin_vertex>',
            '#include <begin_vertex>\nhairBind = position;'
          );
          shader.fragmentShader =
            `uniform float hairMiddle;
            uniform vec3 rootTint, strandTint, glintTint;
            varying vec3 hairBind;
          ` +
            shader.fragmentShader
            .replace(
            '#include <color_fragment>',
            `#include <color_fragment>
            vec3 shade = diffuseColor.rgb / max(diffuse, vec3(.001));
            float level = dot(shade, vec3(.2126, .7152, .0722)) / hairMiddle;
            float grain = clamp(pow(max(level, .001), .61), .64, 1.72);
            float depth = smoothstep(1.538,1.790, hairBind.y);
            vec3 pigment = mix(mix(strandTint,diffuse,smoothstep(.0,.64,depth)),
                               rootTint, smoothstep(.6,1.,depth)*.82);
            diffuseColor.rgb = pigment * grain;`
          )
            .replace(
            '#include <opaque_fragment>',
            `
             vec3 N = normalize(normal);
             vec3 V = normalize(vViewPosition);
             vec3 down = normalize(vec3(.08,-1.,.07));
             vec3 Tstrand = normalize(down - N * dot(down,N) + vec3(.001,0.,.001));
             vec3 Hkey = normalize(V + normalize(vec3(-.56,.67,.56)));
             float longitudinal = dot(Hkey,Tstrand);
             float ridge = exp(-58.*pow(abs(longitudinal+.075),2.));
             float glint = exp(-210.*pow(abs(longitudinal-.04),2.));
             float fresnelHair = pow(1.-clamp(dot(N,V),0.,1.),3.);
             float coat = (.28*ridge+.14*glint)*smoothstep(.05,.96,dot(N,Hkey));
             outgoingLight = mix(pigment*grain,outgoingLight,.48)
                + glintTint*(coat*(.48+.52*grain)+.082*fresnelHair);
             #include <opaque_fragment>`
          );
        };
        hairSurfaces.set(m, newHair);
      }
      if (/_SKIN/.test(m.name)) {
        m.color.multiply(new T.Color(0.965, 0.827, 0.753));
        if (m.isMToonMaterial) {
          m.shadingToonyFactor = 0.12;
          m.shadingShiftFactor = 0.015;
          m.shadeColorFactor.setRGB(0.74, 0.595, 0.58);
          m.matcapFactor?.multiplyScalar(0.35);
          m.normalScale?.set(0.68, 0.68);
        }
      }
    }
    vrm.scene.traverse((o) => {
      if (!o.isMesh || !o.material) return;
      const replace = (m) => {
        const surface = hairSurfaces.get(m);
        if (!surface) return m;

        surface.vertexColors = o.geometry.hasAttribute('color');
        return surface;
      };
      o.material = Array.isArray(o.material) ? o.material.map(replace) : replace(o.material);
      });
    for (const old of hairSurfaces.keys()) old.dispose();
    turn.add(vrm.scene);
    turn.updateMatrixWorld(true);
    const wardrobe = wardrobeFor(vrm, renderer, profile, attempt);
    await wardrobe.wear(chosen);
    return {
      vrm,
      wardrobe,
    };
  };

  const id = chosen.look?.model;
  if (native(id)) {
    const p = member(id), path = new URL('../extensions/Faculty/' + p.file, import.meta.url);
    path.searchParams.set('v', p.sha256.slice(0, 12));
    // Start the actual Studio portrait before the required internal skeleton.
    // cast.prepare will join this same request, including validation.
    void assetBytes(path, p.bytes, p.sha256, attempt).catch (() => {});
  }
  const { vrm, wardrobe } = await model();
  let bay,umbrella;
  const weather=climate();
  await loadMaid();
  const cast = faculty(turn, vrm, wardrobe, renderer, attempt);
  const stage = new T.Group();
  scene.add(stage);
  const accessories = makeAccessories(turn, wardrobe, cast), lab = bench(stage);
  let anchor = null;
  let academic = null,
  wand = createWand(scene),
  lastSize = '';
  const seminar = await makeSeminar(turn, wardrobe, renderer, attempt),
  academicProps = academicScene(stage);

  if (chosen.look) {
    if (['doctoral', 'graduate'].includes(chosen.id) || ['doctoral', 'graduate'].includes(chosen.look.hat)) {
      const { makeRegalia } = await import('../extensions/Clothing/regalia.js?v=777');
      academic = await makeRegalia(turn, renderer);
    }
    cast.install(await cast.prepare(chosen.look));
    cast.commit();
    wardrobe.commit();
  }
  if (!attempt && renderer.extensions.has('KHR_parallel_shader_compile')) {
    await Promise.race([renderer.compileAsync(scene, camera), new Promise((r) => setTimeout(r, 6000))]);
  }
  const vp = gl.getParameter(gl.MAX_VIEWPORT_DIMS),
  limit = Math.min(
    renderer.capabilities.maxTextureSize,
    gl.getParameter(gl.MAX_RENDERBUFFER_SIZE),
    vp[0],
    vp[1]
  );

  function resize(w, h, devicePixelRatio, quality) {
    const key = [w, h, devicePixelRatio, quality].join('/');
    if (lastSize === key) return;
    lastSize = key;
    const dpr = Math.max(1, devicePixelRatio || 1);
    const large=Math.max(dpr,3840/Math.max(w,h),Math.min(3840/h,Math.sqrt(12582912/(w*h))));
    const edge=quality==='game'?devicePixelRatio:quality==='native'?dpr:quality==='2k'?2048/h:quality==='4k'?large:Math.max(large,5120/Math.max(w,h));
    const scale=Math.min(edge,limit/w,limit/h),width=Math.round(w*scale),height=Math.round(h*scale);
    renderer.setSize(width,height,false);
    if(gl.drawingBufferWidth&&gl.drawingBufferHeight&&(gl.drawingBufferWidth<width||gl.drawingBufferHeight<height)){
      const z=Math.min(gl.drawingBufferWidth/w,gl.drawingBufferHeight/h);
      renderer.setSize(Math.floor(w*z),Math.floor(h*z),false)
    }
  }
  const point = new T.Vector3(),
  worldGrip = new T.Vector3();

  function render(params) {
    if (lost || gl.isContextLost()) throw Error('CONTEXT_LOST');
    const {
      w,
      h,
      dpr,
      quality,
      lighting,
      yaw,
      roll,
      pitch,
      action,
      t,
      duration,
      direction,
      gaze,
      state,
      dt,
      lid,
      trial,
    } = params;
    const area=w*h;
    const goal=({low:921600,medium:2073600,high:3686400,ultra:8294400})[params.coast?.graphics]||8294400;
    resize(w,h,params.coast?Math.min(Math.max(2,dpr),Math.sqrt(goal/area)):dpr,params.coast?'game':quality);
    soft.intensity = 1.17 * lighting;
    key.intensity = 1.98 * lighting;
    rim.intensity = 1.36 * lighting;
    const view = 1 - (state?.view || 0);
    let grip = null;
    const rain=weather(params);
    if(params.walk?.garden && rain){rain.u=rain.grasp=rain.lower=0}
    const body = cast.rig.apply({
      rain,maid:!state&&!params.walk?.campus?sampleMaid(action,t,duration,params.walk):null,
      key: action,
      time: t,
      breathTime: params.breathTime ?? t,
      duration,
      direction,
      gaze,
      spell: state,
      walk: params.walk,
      book: accessories.fit(),
      });

    turn.rotation.y = body.yaw + (T.MathUtils.euclideanModulo(yaw + 180, 360) - 180) * degrees * view * (1 - Math.abs(params.walk?.heading ||
      0));
    if(params.walk?.facing!=null)turn.rotation.y=params.walk.facing;
    const bearing=params.coast?turn.rotation.y:0;
    if(params.coast)turn.rotation.y=0;
    turn.position.y = body.lift + (cast.fit?.rise || 0) * cast.bodyHeight / 1.57517;
    seminar.update(body, !!wardrobe.seminar, wardrobe.pieces.gadget ? body.bookAmount : 0);
    academic?.update(
      body,
      wardrobe.current === 'doctoral',
      0,
      ['doctoral', 'graduate'].includes(wardrobe.hat) ? wardrobe.hat : false,
      dt,
      params.slide || 0,cast.crownHeight
    );

    const focus = params.detail;
    const production = action.startsWith('lecture-') || action.startsWith('lab-') || action === 'paper' ||
      action === 'review';
    const staging = production ? 1 : 0;
    // Tables, chair and board keep their screen anchor when the actor turns
    // or the floating canvas is dragged. The pen is held by the writing hand.
    if (!production) anchor = null;
    else if (!anchor || anchor.key !== action || anchor.time > t) {
      const [x, y] = params.screenOrigin || [0, 0];
      anchor = { key: action, time: t, x, y, pitch, roll };
    }
    if (anchor) anchor.time = t;
    const viewRoll = anchor?.roll ?? roll, viewPitch = anchor?.pitch ?? pitch;
    const framing = focus ? 1 : Math.max(1, (cast.frameTop + .052) / 1.902);
    const center = focus?.[0] ?? (0.918 * framing - ((action === "paper" || action === "review") ? .121 : 0));
    const extent = wardrobe.pieces.gadget ? ({ spruce: .595, cedar: .595, racket: .585, iron: .45 }[wardrobe.pieces.gadget] ||
      0) : 0;
    const half = Math.max(extent * h / w, focus?.[1] ?? (.984 * framing + staging * Math.max(0, .89 * h / w - .984))) + Math.abs(Math.sin(viewRoll * view * degrees)) * 0.03;
    const hh=half/(params.inspection||1),dx=(params.centerX||0)*half*w/h,dy=(params.centerY||0)*half;
    camera.left = dx-hh*w/h;
    camera.right=dx+hh*w/h;
    camera.top=dy+hh;
    camera.bottom=dy-hh;
    camera.position.set(...orbitPosition(center, 5, Math.min(30, viewPitch * view + ((action === "paper" ||
      action === "review") ? 9 : 0))));
    camera.up.set(...orbitUp(Math.min(30, viewPitch * view + ((action === "paper" || action === "review") ? 9 : 0)),
      viewRoll * view));
    camera.lookAt(0, center, 0);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    if (anchor && params.screenOrigin) {
      const [x, y] = params.screenOrigin;
      stage.position.set(anchor.x - x, y - anchor.y, 0).multiplyScalar(2 * hh / h).applyQuaternion(camera.quaternion);
    } else stage.position.setScalar(0);
    turn.updateMatrixWorld(true);
    cast.sync(body, params);
    turn.updateMatrixWorld(true);

    if (wand) wand.visible = false;
    if (state) {
      worldGrip.copy(body.joints.grip).applyMatrix4(turn.matrixWorld);
      point.copy(worldGrip).project(camera);
      grip = [point.x, point.y];
      if (params.wand && wand) wand.place(worldGrip, state, direction);
    }
    lab.update(action, t, duration);
    academicProps.update(action, t, duration, body, turn.rotation.y);
    if(params.coast&&!bay)bay=seaside(scene,renderer,turn,key,soft,rim);
    if(bay)bay.group.visible=!!params.coast;
    if(rain?.u&&!umbrella)umbrella=rainGear(turn);
    umbrella?.update(rain,body);
    const lens=params.coast?bay.update(params,viewPitch,viewRoll,center,rain):camera;
    accessories.update(body,dt,body.bookAmount,params.slide||0,lens,key);

    seminar.flex(dt, turn.rotation.y, turn.position.y, dt <= 0, params.slide, params.up);
    if (!cast.usingUniform) wardrobe.update(dt, turn.rotation.y, params.slide || 0, params.up || 0, body.joints[-1].wrist,
      body.step, params.colorProfile, body.sit, body.joints.legs);

    const loc=turn.position.clone();
    if(params.coast){
      const w=params.coast,b=params.walk?.garden;
      turn.rotation.y=bearing;
      turn.position.add(new T.Vector3(w.x,bay.height,w.z));
      if(b?.sag!=null&&body.joints.campusHip){
        turn.rotation.set(b.pitch||0,bearing,b.roll||0,'YXZ');
        const h=body.joints.campusHip.clone().applyQuaternion(turn.quaternion);
        const f=b.blend??1;
        turn.position.x-=h.x*f;turn.position.z-=h.z*f;
        turn.position.y=T.MathUtils.lerp(turn.position.y,bay.height+b.sag+(b.onSeat?body.joints.seatPad||.136:0)-h.y,f);
      }
      turn.visible=!w.covered&&!bay.hideHero;
      bay.place(w,turn,body);bay.draw(w)
    }
    else if(bay){key.position.set(-3.3,4.1,4.2);key.color.set(0xfff6ee);rim.position.set(3,2.6,-3.2)}
    try{renderer.render(scene,lens)}finally{if(params.coast)turn.rotation.set(0,0,0,'XYZ');turn.visible=true;turn.position.copy(loc);turn.updateMatrixWorld(true)}

    if (lost || gl.isContextLost()) throw Error('CONTEXT_LOST');
    if (shaderError || renderer.info.render.calls === 0 || gl.getError() !== gl.NO_ERROR) {
      shaderError = false;
      throw Error('Frame rejected');
    }
    if (trial) {
      const width = gl.drawingBufferWidth,
      height = gl.drawingBufferHeight;
      const rgba = new Uint8Array(width * height * 4);
      gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, rgba);
      const bands = [0, 0, 0];
      for (let y = 0; y < height; y += 3) {
        for (let x = 0; x < width; x += 3) {
          if (rgba[(y * width + x) * 4 + 3] > 64) bands[Math.floor((3 * y) / height)]++;
        }
      }
      if (bands.some((n) => n < (width * height) / 4200)) throw Error('Incomplete silhouette');
    }
    const frame =
      typeof canvas.transferToImageBitmap === 'function' ? canvas.transferToImageBitmap() : canvas;
    return { frame, hh, grip, campusReady:bay?.loaded, outfit: wardrobe.current, avatar: cast.portrait.id };
  }

  return {
    render,
    preload: prefetch,
    pauseQueue: pauseTransfers,
    async check(item) {
      if ((item.id === 'doctoral' || item.id === 'graduate' || ['graduate', 'doctoral'].includes(item.look?.hat)) &&
        !academic) {
        const { makeRegalia } = await import('../extensions/Clothing/regalia.js?v=777');
        academic = await makeRegalia(turn, renderer);
      }
      await wardrobe.check(item);
      return true;
    },
    async wear({ item, params }) {
      try {
        if ((item.id === 'doctoral' || item.id === 'graduate' || ['graduate', 'doctoral'].includes(item.look?.hat)) &&
          !academic) {
          const { makeRegalia } = await import('../extensions/Clothing/regalia.js?v=777');
          academic = await makeRegalia(turn, renderer);
        }
        const selected = await cast.prepare(item.look);
        if (!(await wardrobe.wear(item))) throw Error('Outfit superseded');
        cast.install(selected);
        const result = render({ ...params, trial: !params.studio });
        wardrobe.commit();
        cast.commit();
        return result;
      } catch (error) {
        wardrobe.rollback();
        cast.rollback();
        throw error;
      }
    },
    dispose(releaseContext = true) {
      bay?.dispose();umbrella?.dispose();accessories.dispose();
      lab.dispose();
      academicProps.dispose();
      cast.dispose();
      wardrobe.dispose();
      academic?.dispose();
      seminar.dispose();
      VRMUtils.deepDispose(vrm.scene);
      renderer.dispose();
      if (releaseContext) gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
