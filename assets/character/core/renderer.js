import { createWand } from './Magic/wand.js';
import * as T from './vendor/three/build/three.module.js';
import { GLTFLoader } from './vendor/three/examples/jsm/loaders/GLTFLoader.js';
import { VRMLoaderPlugin, VRMUtils } from './vendor/three-vrm/three-vrm.module.js';
import { createPose } from './Animation/pose.js?v=179';
import { wardrobeFor, tuneSurfaces } from './Algorithms/wardrobe.js?v=179';
import { assetBytes, releaseBytes, verifyTextures } from './Algorithms/assets.js?v=179';
import { orbitPosition, orbitUp } from './Algorithms/view.js';
import { makeSeminar } from './Clothing/seminar.js?v=179';

const degrees = Math.PI / 180;

export async function createRenderer(canvas, { model: entry, chosen, attempt }) {
  const profile = entry.rig;
  const source = new URL('./Model/' + entry.file + '?v=174', import.meta.url).href;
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
  renderer.debug.onShaderError = () => {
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
    if (!vrm || gltf.parser.json.extras.saviRig !== profile) throw Error('Unknown avatar rig');
    await verifyTextures(gltf.parser, renderer.capabilities.maxTextureSize);
    for (const bone of ['head', 'hips', 'spine', 'leftHand', 'rightHand', 'leftFoot', 'rightFoot']) {
      if (!vrm.humanoid?.getNormalizedBoneNode(bone)) throw Error('Missing required bone');
    }
    VRMUtils.rotateVRM0(vrm);
    const { materials } = tuneSurfaces(vrm.scene, renderer);
    // Keep the original rig, expression bindings and painted UVs. Only the
    // hair surface changes shader. All hair geometry still follows its springs.
    const hairSurfaces = new Map();
    // 4,218 samples from the supplied portrait. Use the same linear-light
    // ramp for each painted strip and for the back, including the nape.
    const hairDye = new T.Color(0x75675c);
    const rootTint = new T.Color(0x62564c);
    const strandTint = new T.Color(0x897467);
    const glintTint = new T.Color(0x9b8479);
    const hairMidtones = [0x646779,0x545868,0x565968,0x565968,0x525665,0x4c5261];
    for (const m of materials) {
      if (m.isOutline) {
        if (/_HAIR|_SKIN/.test(m.name)) m.visible = false;
        continue;
      }
      if (!m.color) continue;
      if (/_HAIR/.test(m.name) && m.map) {
        const newHair = new T.MeshStandardMaterial({
          name: m.name, vertexColors: false,
          map: m.map, normalMap: m.normalMap || null,
          normalScale: new T.Vector2(.72, .72), side: m.side,
          color: hairDye,
          alphaTest: Math.max(.38, m.alphaTest || 0),
          roughness: .43, metalness: 0, alphaToCoverage: !attempt
        });
        const slot = /HairBack/.test(m.name) ? 0 : Number(m.name.match(/_HAIR_0([1-5])/)?.[1] || 1);
        const middle = new T.Color(hairMidtones[slot]);
        const mid = .2126*middle.r + .7152*middle.g + .0722*middle.b;
        newHair.onBeforeCompile = shader => {
          Object.assign(shader.uniforms, {
            hairMiddle:{value:mid}, rootTint:{value:rootTint},
            strandTint:{value:strandTint},glintTint:{value:glintTint}
          });
          shader.vertexShader = 'varying vec3 hairBind;\n' + shader.vertexShader.replace(
            '#include <begin_vertex>', '#include <begin_vertex>\nhairBind = position;'
          );
          shader.fragmentShader = `uniform float hairMiddle;
            uniform vec3 rootTint, strandTint, glintTint;
            varying vec3 hairBind;
          ` + shader.fragmentShader.replace(
            '#include <color_fragment>',
            `#include <color_fragment>
            vec3 shade = diffuseColor.rgb / max(diffuse, vec3(.001));
            float level = dot(shade, vec3(.2126, .7152, .0722)) / hairMiddle;
            float grain = clamp(pow(max(level, .001), .61), .64, 1.72);
            float depth = smoothstep(1.538,1.790, hairBind.y);
            vec3 pigment = mix(mix(strandTint,diffuse,smoothstep(.0,.64,depth)),
                               rootTint, smoothstep(.6,1.,depth)*.82);
            diffuseColor.rgb = pigment * grain;`
          ).replace('#include <opaque_fragment>',
            `// The moving highlights follow the changing tangent, normal and view.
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
        m.color.multiply(new T.Color(.965, .827, .753));
        if (m.isMToonMaterial) {
          m.shadingToonyFactor = .12;
          m.shadingShiftFactor = .015;
          m.shadeColorFactor.setRGB(.74,.595,.58);
          m.matcapFactor?.multiplyScalar(.35);
          m.normalScale?.set(.68,.68);
        }
      }
    }
    vrm.scene.traverse(o => {
      if (!o.isMesh || !o.material) return;
      const replace = m => {
        const surface = hairSurfaces.get(m);
        if (!surface) return m;
        // HairBack has no COLOR_0. Reading a missing vertex attribute makes
        // the nape black on drivers that supply zero as the generic value.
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

  const { vrm, wardrobe } = await model();
  let academic = null,
    wand = createWand(scene),
    lastSize = '';
  const rig = createPose(vrm, turn),
    seminar = await makeSeminar(turn, wardrobe, renderer, attempt),
    smile = [];
  vrm.scene.traverse((o) => {
    const i = o.morphTargetDictionary?.Fcl_MTH_Fun;
    if (Number.isInteger(i)) smile.push([o, i]);
  });
  // Prepare shaders in the renderer's own queue before the first pixel check.
  // The visible trial below also compiles the wand on ordinary WebGL2 drivers.
  // Avoid waiting indefinitely for an extension reporting unfinished shaders.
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
  // A wide transparent stage gives hands clearance without expanding the hit target.
  function resize(w, h, devicePixelRatio, quality) {
    const key = [w, h, devicePixelRatio, quality].join('/');
    if (lastSize === key) return;
    lastSize = key;
    const dpr = Math.max(1, devicePixelRatio || 1);
    const edge =
      quality === 'native'
        ? h * dpr
        : quality === '4k'
          ? 3840
          : quality === '2k'
            ? 2048
            : Math.min(1200, h * Math.max(attempt ? 1.25 : 2, dpr));
    const scale = Math.min(
      edge / h,
      limit / w,
      limit / h,
      Math.sqrt((quality === '4k' ? 12582912 : 6291456) / (w * h))
    );
    renderer.setSize(Math.round(w * scale), Math.round(h * scale), false);
  }
  let hairInitialized = false,
    hairElapsed = 0;
  const hair = vrm.springBoneManager;
  const hairLimits = [];
  for (const joint of hair?.joints || []) {
    const node = joint.bone;
    if (!node || !/^J_Sec_(Hair|Fringe|Temple|Side|Nape)/.test(node.name)) continue;
    // Graduate the deflection along each spring chain. The roots remain seated.
    const tip = /Tip|_03/.test(node.name);
    const root = /Root|_01/.test(node.name);
    const limit = (node.name.includes('Nape') ? .118 : node.name.includes('Fringe') ? .154 : .176)
      * (root ? .68 : tip ? 1.38 : 1);
    hairLimits.push({ node, bind: node.quaternion.clone(), limit });
  }
  function moveHair(dt) {
    if (!hair) return;
    if (!hairInitialized || !(dt > 0)) {
      hair.reset();
      hairInitialized = true;
      hairElapsed = 0;
      return;
    }
    // Solve at a stable cadence independent of the display refresh rate.
    const step = 1 / 60;
    hairElapsed = Math.min(hairElapsed + dt, 0.1);
    while (hairElapsed + 1e-8 >= step) {
      hair.update(step);
      hairElapsed -= step;
      // Keep the original silhouette under fast changes of viewing direction.
      for (const { node, bind, limit } of hairLimits) {
        const turnAngle = node.quaternion.angleTo(bind);
        if (turnAngle > limit) {
          node.quaternion.slerp(bind, 1 - limit / turnAngle);
          node.updateMatrix();
        }
      }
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
    resize(w, h, dpr, quality);
    soft.intensity = 1.17 * lighting;
    key.intensity = 1.98 * lighting;
    rim.intensity = 1.36 * lighting;
    const view = 1 - (state?.view || 0);
    let grip = null;
    const body = rig.apply({
      key: action,
      time: t,
      duration,
      direction,
      gaze,
      spell: state,
      book: ['doctoral', 'seminar'].includes(wardrobe.current),
    });

    turn.rotation.y = body.yaw + (T.MathUtils.euclideanModulo(yaw + 180, 360) - 180) * degrees * view;
    turn.position.y = body.lift;
    seminar.update(body, !!wardrobe.seminar, wardrobe.current === 'seminar' ? state?.book ?? 1 : 0);
    academic?.update(body, wardrobe.current === 'doctoral', state?.book ?? 1);
    // The private side-by-side viewer can inspect specific areas with the same
    // materials and the same live rig. The web companion always uses full framing.
    const focus=params.detail;
    const center=focus?.[0] ?? .918;
    const hh = (focus?.[1] ?? .984) + Math.abs(Math.sin(roll * view * degrees)) * 0.03;
    camera.left = (-hh * w) / h;
    camera.right = (hh * w) / h;
    camera.top = hh;
    camera.bottom = -hh;
    camera.position.set(...orbitPosition(center, 5, pitch * view));
    camera.up.set(...orbitUp(pitch * view, roll * view));
    camera.lookAt(0, center, 0);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    turn.updateMatrixWorld(true);
    vrm.humanoid.update();
    turn.updateMatrixWorld(true);

    if (wand) wand.visible = false;
    if (state) {
      worldGrip.copy(body.joints.grip).applyMatrix4(turn.matrixWorld);
      point.copy(worldGrip).project(camera);
      grip = [point.x, point.y];
      if (params.wand && wand) wand.place(worldGrip, state, direction);
    }
    moveHair(dt);
    seminar.flex(dt, turn.rotation.y, turn.position.y, dt <= 0);
    wardrobe.update(dt);
    vrm.expressionManager?.setValue('blink', Math.max(lid, state?.eyes || 0));
    vrm.expressionManager?.setValue('relaxed', 0.14);
    vrm.expressionManager?.update();
    for (const [o, i] of smile) o.morphTargetInfluences[i] = 0.68;
    renderer.render(scene, camera);

    if (lost || gl.isContextLost()) throw Error('CONTEXT_LOST');
    if (shaderError || renderer.info.render.calls === 0 || gl.getError() !== gl.NO_ERROR) {
      shaderError = false;
      throw Error('Frame rejected');
    }
    if (trial) {
      // A resolved GLTF promise does not prove that the GPU drew a whole figure.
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
    return { frame, hh, grip, outfit: wardrobe.current };
  }

  return {
    render,
    async check(item) {
      if (item.id === 'doctoral' && !academic) {
        const { makeRegalia } = await import('../extensions/Clothing/regalia.js?v=179');
        academic = await makeRegalia(turn, renderer);
      }
      await wardrobe.check(item);
      return true;
    },
    async wear({ item, params }) {
      try {
        if (item.id === 'doctoral' && !academic) {
          const {makeRegalia} = await import('../extensions/Clothing/regalia.js?v=179');
          academic = await makeRegalia(turn,renderer);
        }
        if (!(await wardrobe.wear(item))) throw Error('Outfit superseded');
        const result = render({ ...params, trial: true });
        wardrobe.commit();
        return result;
      } catch (error) {
        wardrobe.rollback();
        throw error;
      }
    },
    dispose() {
      wardrobe.dispose();
      academic?.dispose();
      seminar.dispose();
      VRMUtils.deepDispose(vrm.scene);
      renderer.dispose();
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
