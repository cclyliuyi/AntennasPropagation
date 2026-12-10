import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

let cachedSoftwareGl: boolean | null = null;

/** Detect software WebGL (SwiftShader / llvmpipe / softpipe) once and cleanly release probe context. */
export function detectSoftwareWebGL(): boolean {
  if (cachedSoftwareGl !== null) return cachedSoftwareGl;
  if (typeof document === 'undefined') {
    cachedSoftwareGl = false;
    return false;
  }
  try {
    const probe = document.createElement('canvas');
    const gl =
      (probe.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (probe.getContext('webgl') as WebGLRenderingContext | null);
    if (!gl) {
      cachedSoftwareGl = true;
      return true;
    }
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererStr = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) ?? '') : '';
    cachedSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    cachedSoftwareGl = false;
  }
  return cachedSoftwareGl;
}

export interface StudioPalette {
  copper: THREE.MeshStandardMaterial;
  gold: THREE.MeshStandardMaterial;
  titanium: THREE.MeshStandardMaterial;
  obsidian: THREE.MeshStandardMaterial;
  cyanGlow: THREE.MeshStandardMaterial;
  emeraldGlow: THREE.MeshStandardMaterial;
  violetGlow: THREE.MeshStandardMaterial;
  amberGlow: THREE.MeshStandardMaterial;
}

export function createStudioPalette(): StudioPalette {
  return {
    copper: new THREE.MeshStandardMaterial({
      color: 0xd98245,
      metalness: 0.86,
      roughness: 0.28,
    }),
    gold: new THREE.MeshStandardMaterial({
      color: 0xe6be68,
      metalness: 0.88,
      roughness: 0.24,
    }),
    titanium: new THREE.MeshStandardMaterial({
      color: 0x93a8bf,
      metalness: 0.72,
      roughness: 0.34,
    }),
    obsidian: new THREE.MeshStandardMaterial({
      color: 0x161e2e,
      metalness: 0.35,
      roughness: 0.62,
    }),
    cyanGlow: new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.72,
      metalness: 0.15,
      roughness: 0.25,
    }),
    emeraldGlow: new THREE.MeshStandardMaterial({
      color: 0x2dd4bf,
      emissive: 0x14b8a6,
      emissiveIntensity: 0.68,
      metalness: 0.15,
      roughness: 0.28,
    }),
    violetGlow: new THREE.MeshStandardMaterial({
      color: 0xa78bfa,
      emissive: 0x7c3aed,
      emissiveIntensity: 0.65,
      metalness: 0.15,
      roughness: 0.3,
    }),
    amberGlow: new THREE.MeshStandardMaterial({
      color: 0xfb923c,
      emissive: 0xea580c,
      emissiveIntensity: 0.8,
      metalness: 0.2,
      roughness: 0.28,
    }),
  };
}

/** Build a subtle precision architectural polar reference floor for every observatory stage. */
export function createObservatoryFloor(y = -2.0, radius = 5.4): THREE.Group {
  const group = new THREE.Group();
  group.position.y = y;

  // Soft matte dark stone disc
  const discGeo = new THREE.CircleGeometry(radius, 64);
  const discMat = new THREE.MeshStandardMaterial({
    color: 0x0d1525,
    roughness: 0.86,
    metalness: 0.18,
  });
  const disc = new THREE.Mesh(discGeo, discMat);
  disc.rotation.x = -Math.PI / 2;
  disc.receiveShadow = true;
  group.add(disc);

  // Subtle concentric azimuth rings
  const ringRadii = [radius * 0.34, radius * 0.66, radius * 0.96];
  ringRadii.forEach((r, idx) => {
    const pts: THREE.Vector3[] = [];
    const segs = 72;
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * r, 0.008, Math.sin(a) * r));
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineBasicMaterial({
      color: idx === 2 ? 0x476187 : 0x263854,
      transparent: true,
      opacity: idx === 2 ? 0.52 : 0.36,
    });
    group.add(new THREE.Line(geo, mat));
  });

  // Cardinal crosshair hairlines
  const axesPts: THREE.Vector3[] = [];
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 4;
    axesPts.push(
      new THREE.Vector3(-Math.cos(a) * radius * 0.96, 0.006, -Math.sin(a) * radius * 0.96),
      new THREE.Vector3(Math.cos(a) * radius * 0.96, 0.006, Math.sin(a) * radius * 0.96),
    );
  }
  const axesGeo = new THREE.BufferGeometry().setFromPoints(axesPts);
  const axesMat = new THREE.LineBasicMaterial({
    color: 0x273957,
    transparent: true,
    opacity: 0.28,
  });
  group.add(new THREE.LineSegments(axesGeo, axesMat));

  return group;
}

/** Build a soft translucent star/instrument dust backdrop (single Points draw call). */
export function createAmbientFieldStars(count = 160, spread = 18): THREE.Points {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const c1 = new THREE.Color(0x93c5fd);
  const c2 = new THREE.Color(0xfde68a);
  const tmp = new THREE.Color();

  // Deterministic LCG so scene is reproducible without flicker
  let seed = 1337;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0xffffffff;
  };

  for (let i = 0; i < count; i++) {
    const r = spread * (0.45 + rand() * 0.55);
    const theta = rand() * Math.PI * 2;
    const phi = Math.acos(2 * rand() - 1);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.cos(phi) * 0.65 + 1.2;
    positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

    tmp.copy(c1).lerp(c2, rand() * 0.5);
    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const mat = new THREE.PointsMaterial({
    size: 0.065,
    vertexColors: true,
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
  });
  return new THREE.Points(geo, mat);
}

/** Recursively dispose geometries, materials, and textures in a Three.js object subtree. */
export function disposeSceneSubtree(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry && typeof mesh.geometry.dispose === 'function') {
      mesh.geometry.dispose();
    }
    const mat = mesh.material;
    if (mat) {
      const mats = Array.isArray(mat) ? mat : [mat];
      for (const m of mats) {
        const anyMat = m as unknown as Record<string, unknown>;
        for (const key of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'alphaMap']) {
          const tex = anyMat[key];
          if (tex && typeof (tex as THREE.Texture).dispose === 'function') {
            (tex as THREE.Texture).dispose();
          }
        }
        m.dispose();
      }
    }
  });
}

export interface HeroSceneController {
  update: (elapsedSec: number, dtSec: number, param: number, mode: number) => void;
  dispose?: () => void;
}

export type HeroSceneBuilder = (
  scene: THREE.Scene,
  palette: StudioPalette,
) => HeroSceneController;

export interface HeroRuntimeHandle {
  resetCamera: () => void;
  requestRender: () => void;
  dispose: () => void;
}

export interface HeroRuntimeOptions {
  container: HTMLElement;
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
  buildScene: HeroSceneBuilder;
  getState: () => { param: number; mode: number; playing: boolean };
  onContextLost?: () => void;
}

/**
 * Mounts a full Three.js Observatory stage with:
 * - RoomEnvironment PBR lighting & 3-point studio lights
 * - Scroll-safe OrbitControls (enableZoom = false)
 * - Software-WebGL fenceSync + 80ms pacing so headless/SwiftShader never starves the main thread
 * - IntersectionObserver auto-pause when offscreen
 */
export function mountHeroObservatory(opts: HeroRuntimeOptions): HeroRuntimeHandle {
  const { container, cameraPos, cameraTarget, buildScene, getState, onContextLost } = opts;
  const doc = container.ownerDocument;
  const win = doc.defaultView ?? window;
  const isSoftwareGl = detectSoftwareWebGL();
  const prefersReducedMotion =
    typeof win.matchMedia === 'function' &&
    win.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const width = Math.max(240, container.clientWidth || 640);
  const height = Math.max(200, container.clientHeight || 400);

  const canvas = doc.createElement('canvas');
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.display = 'block';
  container.innerHTML = '';
  container.appendChild(canvas);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !isSoftwareGl,
    alpha: false,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: false,
  });
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(win.devicePixelRatio || 1, 2));
  renderer.setSize(width, height, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = !isSoftwareGl;
  if (!isSoftwareGl) {
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  }

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x090f1d);
  scene.fog = new THREE.FogExp2(0x090f1d, 0.022);

  // Studio IBL environment map (hardware GPU only; software WebGL uses fast analytical studio lights to avoid 1.5s cubemap stall)
  let envTarget: THREE.WebGLRenderTarget | null = null;
  if (!isSoftwareGl) {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.72;
    roomEnv.dispose();
    pmrem.dispose();
  }

  // Three-point observatory lighting
  const hemi = new THREE.HemisphereLight(0x8ec5ff, 0x162033, isSoftwareGl ? 1.25 : 0.78);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xffeed6, isSoftwareGl ? 2.5 : 2.25);
  keyLight.position.set(6, 9, 7);
  if (!isSoftwareGl) {
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 26;
    keyLight.shadow.camera.left = -7;
    keyLight.shadow.camera.right = 7;
    keyLight.shadow.camera.top = 7;
    keyLight.shadow.camera.bottom = -7;
    keyLight.shadow.bias = -0.0005;
  }
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x52a8ff, isSoftwareGl ? 1.45 : 1.15);
  rimLight.position.set(-7, 4, -6);
  scene.add(rimLight);

  // Subtle ambient star dust
  scene.add(createAmbientFieldStars(150, 17));

  const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 80);
  camera.position.set(cameraPos[0], cameraPos[1], cameraPos[2]);

  const controls = new OrbitControls(camera, canvas);
  controls.target.set(cameraTarget[0], cameraTarget[1], cameraTarget[2]);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.07;
  controls.enablePan = false;
  controls.enableZoom = false; // Never hijack textbook vertical scroll!
  controls.minPolarAngle = 0.18;
  controls.maxPolarAngle = Math.PI * 0.56;
  controls.update();

  const palette = createStudioPalette();
  const controller = buildScene(scene, palette);

  let disposed = false;
  let visible = true;
  let elapsed = 0;
  let lastNow = performance.now();
  let rafId: number | null = null;
  let timerId: number | null = null;
  let activeSync: WebGLSync | null = null;
  let renderBusy = false;
  let renderDirty = false;
  let isUpdatingControls = false;
  let userDragging = false;

  const gl2 = renderer.getContext() as WebGL2RenderingContext;
  const hasFence = isSoftwareGl && typeof gl2.fenceSync === 'function';

  const cancelScheduled = () => {
    if (rafId !== null) {
      win.cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (timerId !== null) {
      win.clearTimeout(timerId);
      timerId = null;
    }
    if (activeSync) {
      try {
        gl2.deleteSync(activeSync);
      } catch {
        // Ignore if context already lost
      }
      activeSync = null;
    }
    renderBusy = false;
  };

  const afterSoftwareDraw = (cb: () => void) => {
    if (disposed) return;
    if (hasFence) {
      const sync = gl2.fenceSync(gl2.SYNC_GPU_COMMANDS_COMPLETE, 0);
      activeSync = sync;
      gl2.flush();
      const poll = () => {
        timerId = null;
        if (disposed || !visible) {
          if (activeSync) {
            try {
              gl2.deleteSync(activeSync);
            } catch {
              // Ignore
            }
            activeSync = null;
          }
          renderBusy = false;
          return;
        }
        const status = sync ? gl2.clientWaitSync(sync, 0, 0) : gl2.ALREADY_SIGNALED;
        if (status === gl2.TIMEOUT_EXPIRED) {
          timerId = win.setTimeout(poll, 16);
          return;
        }
        if (activeSync) {
          try {
            gl2.deleteSync(activeSync);
          } catch {
            // Ignore
          }
          activeSync = null;
        }
        timerId = win.setTimeout(() => {
          timerId = null;
          cb();
        }, 85);
      };
      timerId = win.setTimeout(poll, 16);
    } else {
      timerId = win.setTimeout(() => {
        timerId = null;
        cb();
      }, 95);
    }
  };

  const scheduleNextLoop = () => {
    if (disposed || !visible || renderBusy) return;
    if (rafId !== null || timerId !== null) return;
    rafId = win.requestAnimationFrame(() => {
      rafId = null;
      renderFrame();
    });
  };

  const requestRender = () => {
    if (disposed || !visible) return;
    renderDirty = true;
    if (!renderBusy && rafId === null && timerId === null) {
      lastNow = performance.now();
      scheduleNextLoop();
    }
  };

  const renderFrame = () => {
    if (disposed || !visible) return;
    if (renderBusy) {
      renderDirty = true;
      return;
    }
    renderBusy = true;
    renderDirty = false;
    let controlsMoved = false;

    try {
      const now = performance.now();
      const rawDt = Math.min(0.08, Math.max(0, (now - lastNow) / 1000));
      lastNow = now;
      const st = getState();
      const isActiveLoop = st.playing && !prefersReducedMotion;
      const dt = isActiveLoop ? rawDt : 0;
      elapsed += dt;

      // Guard against OrbitControls 'change' re-entering render while updating
      isUpdatingControls = true;
      try {
        controlsMoved = Boolean(controls.update());
      } finally {
        isUpdatingControls = false;
      }

      controller.update(elapsed, dt, st.param, st.mode);
      renderer.render(scene, camera);
    } catch {
      renderBusy = false;
      return;
    }

    const finishFrame = () => {
      renderBusy = false;
      if (disposed || !visible) return;
      const stNow = getState();
      const shouldContinue =
        (stNow.playing && !prefersReducedMotion) ||
        renderDirty ||
        userDragging ||
        (controls.enableDamping && controlsMoved);
      if (shouldContinue) {
        scheduleNextLoop();
      }
    };

    if (isSoftwareGl) {
      afterSoftwareDraw(finishFrame);
    } else {
      finishFrame();
    }
  };

  const handleControlStart = () => {
    userDragging = true;
    requestRender();
  };
  const handleControlEnd = () => {
    userDragging = false;
    requestRender();
  };
  const handleControlChange = () => {
    if (disposed || isUpdatingControls) return;
    requestRender();
  };
  controls.addEventListener('start', handleControlStart);
  controls.addEventListener('end', handleControlEnd);
  controls.addEventListener('change', handleControlChange);

  const handleContextLost = (e: Event) => {
    e.preventDefault();
    cancelScheduled();
    disposed = true;
    onContextLost?.();
  };
  canvas.addEventListener('webglcontextlost', handleContextLost);

  const resizeObserver = new win.ResizeObserver(() => {
    if (disposed) return;
    const w = Math.max(240, container.clientWidth || 640);
    const h = Math.max(200, container.clientHeight || 400);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    requestRender();
  });
  resizeObserver.observe(container);

  const intersectionObserver = new win.IntersectionObserver(
    (entries) => {
      const isVis = entries.some((entry) => entry.isIntersecting);
      if (isVis === visible) return;
      visible = isVis;
      if (!visible) {
        cancelScheduled();
      } else if (!disposed) {
        lastNow = performance.now();
        requestRender();
      }
    },
    { threshold: 0.02 },
  );
  intersectionObserver.observe(container);

  // Initial synchronous hero frame
  renderFrame();

  return {
    resetCamera: () => {
      if (disposed) return;
      isUpdatingControls = true;
      try {
        camera.position.set(cameraPos[0], cameraPos[1], cameraPos[2]);
        controls.target.set(cameraTarget[0], cameraTarget[1], cameraTarget[2]);
        controls.update();
      } finally {
        isUpdatingControls = false;
      }
      requestRender();
    },
    requestRender,
    dispose: () => {
      disposed = true;
      cancelScheduled();
      controls.removeEventListener('start', handleControlStart);
      controls.removeEventListener('end', handleControlEnd);
      controls.removeEventListener('change', handleControlChange);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      controls.dispose();
      controller.dispose?.();
      disposeSceneSubtree(scene);
      envTarget?.dispose();
      for (const m of Object.values(palette)) {
        m.dispose();
      }
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    },
  };
}
