import * as THREE from 'three';
import {
  ch01ScaleFromLogFreq,
  ch02HertzMetrics,
  ch03PolarizationMetrics,
  ch04WireMetrics,
  ch05ArrayMetrics,
  ch06ApertureMetrics,
  computeArrayFactor,
} from '../../utils/heroStagePhysics.ts';
import {
  createObservatoryFloor,
  type HeroSceneBuilder,
  type HeroSceneController,
  type StudioPalette,
} from './threeRuntime.ts';

/**
 * Helper: build a reusable parametric 3D radiation surface (spherical coords)
 * with smooth vertex-color thermal mapping (deep indigo -> cyan -> emerald -> gold).
 */
function createParametricPatternSurface(uSegs = 60, vSegs = 42) {
  const vertCount = (uSegs + 1) * (vSegs + 1);
  const positions = new Float32Array(vertCount * 3);
  const colors = new Float32Array(vertCount * 3);
  const indices: number[] = [];

  for (let v = 0; v < vSegs; v++) {
    for (let u = 0; u < uSegs; u++) {
      const a = v * (uSegs + 1) + u;
      const b = a + 1;
      const c = (v + 1) * (uSegs + 1) + u;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.setIndex(indices);

  // Self-luminous translucent volumetric radiation shell so narrow lobes glow vibrantly against dark observatory
  const mat = new THREE.MeshBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const mesh = new THREE.Mesh(geo, mat);
  const wireMat = new THREE.MeshBasicMaterial({
    color: 0xbae6fd,
    wireframe: true,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
  });
  const wire = new THREE.Mesh(geo, wireMat);
  mesh.add(wire);

  const cLow = new THREE.Color(0x1e3a8a);
  const cMid = new THREE.Color(0x0ea5e9);
  const cHigh = new THREE.Color(0x2dd4bf);
  const cPeak = new THREE.Color(0xf4d078);
  const cTmp = new THREE.Color();

  const updateSurface = (
    evalRadius: (theta: number, phi: number) => { r: number; norm: number; isGrating?: boolean },
  ) => {
    const posAttr = geo.attributes.position as THREE.BufferAttribute;
    const colAttr = geo.attributes.color as THREE.BufferAttribute;
    let idx = 0;
    for (let iv = 0; iv <= vSegs; iv++) {
      const theta = (iv / vSegs) * Math.PI;
      const sinT = Math.sin(theta);
      const cosT = Math.cos(theta);
      for (let iu = 0; iu <= uSegs; iu++) {
        const phi = (iu / uSegs) * Math.PI * 2;
        const { r, norm, isGrating } = evalRadius(theta, phi);
        // Up axis = +Y (polar axis)
        posAttr.setXYZ(idx, r * sinT * Math.cos(phi), r * cosT, r * sinT * Math.sin(phi));

        if (isGrating) {
          cTmp.setHex(0xf97316).lerp(cPeak, norm * 0.35);
        } else if (norm < 0.35) {
          cTmp.copy(cLow).lerp(cMid, norm / 0.35);
        } else if (norm < 0.72) {
          cTmp.copy(cMid).lerp(cHigh, (norm - 0.35) / 0.37);
        } else {
          cTmp.copy(cHigh).lerp(cPeak, (norm - 0.72) / 0.28);
        }
        colAttr.setXYZ(idx, cTmp.r, cTmp.g, cTmp.b);
        idx++;
      }
    }
    posAttr.needsUpdate = true;
    colAttr.needsUpdate = true;
    geo.computeVertexNormals();
  };

  return { mesh, wire, updateSurface };
}

/* ============================================================================
 * 0. BOOK COVER — Unified Maxwell Dipole × Phased Array × Earth-Ionosphere
 * ========================================================================== */
export const buildCoverScene: HeroSceneBuilder = (scene, palette) => {
  const root = new THREE.Group();
  scene.add(root);
  scene.add(createObservatoryFloor(-2.35, 5.8));

  // 1. Lower Curved Earth Horizon Arc & Subtle Lat/Lon Grid
  const earthRadius = 5.4;
  const earthCenterY = -6.55;
  const earthGeo = new THREE.SphereGeometry(earthRadius, 48, 28, 0, Math.PI * 2, 0, 0.76);
  const earthMat = new THREE.MeshStandardMaterial({
    color: 0x162947,
    metalness: 0.35,
    roughness: 0.65,
    emissive: 0x0c1c36,
    emissiveIntensity: 0.45,
  });
  const earthMesh = new THREE.Mesh(earthGeo, earthMat);
  earthMesh.position.y = earthCenterY;
  root.add(earthMesh);

  const earthWire = new THREE.Mesh(
    earthGeo,
    new THREE.MeshBasicMaterial({
      color: 0xe6be68,
      wireframe: true,
      transparent: true,
      opacity: 0.14,
    }),
  );
  earthWire.position.y = earthCenterY + 0.01;
  root.add(earthWire);

  // 2. Translucent Teal F2 Ionosphere Dome Shell
  const ionoGeo = new THREE.SphereGeometry(earthRadius + 1.12, 42, 20, 0, Math.PI * 2, 0, 0.72);
  const ionoMat = new THREE.MeshStandardMaterial({
    color: 0x2dd4bf,
    emissive: 0x0d9488,
    emissiveIntensity: 0.5,
    transparent: true,
    opacity: 0.16,
    roughness: 0.25,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const ionoShell = new THREE.Mesh(ionoGeo, ionoMat);
  ionoShell.position.y = earthCenterY;
  root.add(ionoShell);

  // Skywave curved reflection arc bouncing between ground and F2 dome
  const skyArcCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-2.3, -1.6, 0.4),
    new THREE.Vector3(0.0, 0.65, 0.3),
    new THREE.Vector3(2.3, -1.6, 0.4),
  );
  const skyArcGeo = new THREE.TubeGeometry(skyArcCurve, 48, 0.022, 8, false);
  const skyArcMesh = new THREE.Mesh(skyArcGeo, palette.emeraldGlow);
  root.add(skyArcMesh);

  // Traveling pulse bead along skywave arc
  const skyPulse = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 16), palette.emeraldGlow);
  root.add(skyPulse);

  // 3. Central Gilded Half-Wave Dipole & Toroidal E-Field Rings
  const dipoleGroup = new THREE.Group();
  dipoleGroup.position.set(0, 0.15, 0);
  root.add(dipoleGroup);

  const rodGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.72, 16);
  const upperRod = new THREE.Mesh(rodGeo, palette.gold);
  upperRod.position.y = 0.44;
  const lowerRod = new THREE.Mesh(rodGeo, palette.gold);
  lowerRod.position.y = -0.44;
  const feedCore = new THREE.Mesh(new THREE.SphereGeometry(0.11, 20, 20), palette.amberGlow);
  dipoleGroup.add(upperRod, lowerRod, feedCore);

  // Expanding dipole toroidal wave rings
  const dipoleRings: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const rMesh = new THREE.Mesh(
      new THREE.TorusGeometry(0.65, 0.016, 12, 48),
      new THREE.MeshBasicMaterial({
        color: 0xf4d078,
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
      }),
    );
    rMesh.rotation.x = Math.PI / 2;
    dipoleGroup.add(rMesh);
    dipoleRings.push(rMesh);
  }

  // 4. 8-Element Copper Phased Array Bar + Steerable 3D Interference Beam
  const arrayGroup = new THREE.Group();
  arrayGroup.position.set(0, 0.15, 0);
  root.add(arrayGroup);

  const boom = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.07, 0.18), palette.obsidian);
  arrayGroup.add(boom);

  const elemRings: THREE.Mesh[] = [];
  for (let i = 0; i < 8; i++) {
    const x = -1.47 + i * 0.42;
    const elem = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.34, 14), palette.copper);
    elem.position.set(x, 0.14, 0);
    arrayGroup.add(elem);

    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.085, 0.016, 10, 24),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
    );
    halo.rotation.x = Math.PI / 2;
    halo.position.set(x, 0.3, 0);
    arrayGroup.add(halo);
    elemRings.push(halo);
  }

  // Steerable 3D Array Factor Lobe Surface (high-resolution luminous holographic beam)
  const beamSurface = createParametricPatternSurface(64, 44);
  beamSurface.mesh.position.set(0, 0.25, 0);
  root.add(beamSurface.mesh);

  // Steering laser axis + equiphase wavefront arcs along main beam
  const beamRig = new THREE.Group();
  beamRig.position.set(0, 0.25, 0);
  root.add(beamRig);
  const axisLine = new THREE.Mesh(
    new THREE.CylinderGeometry(0.016, 0.016, 3.3, 10),
    palette.cyanGlow,
  );
  axisLine.position.y = 1.65;
  beamRig.add(axisLine);

  const waveArcs: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const arc = new THREE.Mesh(
      new THREE.TorusGeometry(0.45 + i * 0.24, 0.018, 10, 32, Math.PI * 0.6),
      new THREE.MeshBasicMaterial({
        color: 0x7dd3fc,
        transparent: true,
        opacity: 0.68,
        depthWrite: false,
      }),
    );
    arc.rotation.z = Math.PI * 0.2;
    arc.position.y = 1.3 + i * 0.55;
    beamRig.add(arc);
    waveArcs.push(arc);
  }

  let lastSteer = NaN;
  const tmpColor = new THREE.Color();
  const tmpPt = new THREE.Vector3();

  return {
    update: (elapsed, _dt, param) => {
      const steerDeg = param;
      const steerRad = (steerDeg * Math.PI) / 180;

      // Subtle living orbital breathing
      root.rotation.y = Math.sin(elapsed * 0.25) * 0.16;

      // Rebuild parametric 3D array beam when steering changes (including initial frame)
      if (!Number.isFinite(lastSteer) || Math.abs(steerDeg - lastSteer) > 0.25) {
        lastSteer = steerDeg;
        beamSurface.updateSurface((theta, phi) => {
          // Only upper hemisphere (+Y = broadside)
          if (theta > Math.PI * 0.52) return { r: 0.05, norm: 0.02 };
          // Project direction onto array X-axis: u = sin(theta) * cos(phi)
          const ux = Math.sin(theta) * Math.cos(phi);
          const uz = Math.sin(theta) * Math.sin(phi);
          const thetaEff = Math.asin(Math.max(-1, Math.min(1, ux)));
          const af = computeArrayFactor(8, 0.5, thetaEff, steerRad);
          // Pencil-beam taper in cross-plane Z so 3D steered beam is a clean luminous tear-drop cone
          const crossFocus = Math.exp(-uz * uz * 5.2);
          const elevWeight = Math.pow(Math.max(0, Math.cos(theta)), 0.35);
          const val = af * crossFocus * elevWeight;
          return { r: 0.22 + val * 3.05, norm: val };
        });
      }

      beamRig.rotation.z = -steerRad;

      // Animate phase colors across the 8 elements
      for (let i = 0; i < elemRings.length; i++) {
        const phase = (elapsed * 3.0 - i * Math.PI * Math.sin(steerRad)) % (Math.PI * 2);
        const hue = ((phase / (Math.PI * 2)) % 1 + 1) % 1;
        tmpColor.setHSL(0.52 + hue * 0.18, 0.88, 0.62);
        (elemRings[i].material as THREE.MeshBasicMaterial).color.copy(tmpColor);
      }

      // Expanding dipole wavefront rings
      for (let i = 0; i < dipoleRings.length; i++) {
        const cyc = (elapsed * 0.55 + i / dipoleRings.length) % 1;
        const s = 0.35 + cyc * 3.2;
        dipoleRings[i].scale.set(s, s, 1);
        (dipoleRings[i].material as THREE.MeshBasicMaterial).opacity = (1 - cyc) * 0.5;
      }

      // Wavefront pulses along main beam
      for (let i = 0; i < waveArcs.length; i++) {
        const cyc = (elapsed * 0.9 + i / waveArcs.length) % 1;
        waveArcs[i].position.y = 0.75 + cyc * 2.3;
        const sc = 0.5 + cyc * 0.85;
        waveArcs[i].scale.setScalar(sc);
        (waveArcs[i].material as THREE.MeshBasicMaterial).opacity = Math.sin(cyc * Math.PI) * 0.68;
      }

      // Skywave pulse travelling across F2 arc
      const u = (elapsed * 0.35) % 1;
      skyArcCurve.getPoint(u, tmpPt);
      skyPulse.position.copy(tmpPt);
    },
  };
};

/* ============================================================================
 * 1. CHAPTER 01 — 9-Order-of-Magnitude Electromagnetic Scale Monument (Replaces Stick Figure!)
 * ========================================================================== */
export const buildCh01Scene: HeroSceneBuilder = (scene, palette) => {
  scene.add(createObservatoryFloor(-1.85, 5.5));
  const stage = new THREE.Group();
  stage.position.y = -1.82;
  scene.add(stage);

  // Left Pedestal: Composite Antenna Sculptures (6 archetypes toggled smoothly by frequency)
  const antRoot = new THREE.Group();
  antRoot.position.set(-1.35, 0, 0);
  stage.add(antRoot);

  // Pedestal base ring
  const basePlate = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 0.1, 32), palette.obsidian);
  basePlate.position.y = 0.05;
  antRoot.add(basePlate);

  // Archetype A: Broadcast Lattice Tower (1 MHz / VLF)
  const towerGrp = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.04, 2.8, 8), palette.titanium);
    leg.position.set(Math.cos(a) * 0.22, 1.45, Math.sin(a) * 0.22);
    leg.rotation.z = Math.cos(a) * 0.12;
    leg.rotation.x = -Math.sin(a) * 0.12;
    towerGrp.add(leg);
  }
  for (let k = 0; k < 5; k++) {
    const y = 0.5 + k * 0.52;
    const r = 0.34 - k * 0.055;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.018, 8, 4), palette.gold);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = y;
    towerGrp.add(ring);
  }
  const towerTop = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 16), palette.amberGlow);
  towerTop.position.y = 2.9;
  towerGrp.add(towerTop);
  antRoot.add(towerGrp);

  // Archetype B: Car Silhouette + Quarter-Wave Whip (100 MHz FM)
  const carGrp = new THREE.Group();
  const carBody = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.36, 0.72), palette.obsidian);
  carBody.position.y = 0.36;
  const carCabin = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.3, 0.64), palette.titanium);
  carCabin.position.set(-0.08, 0.66, 0);
  for (const wx of [-0.46, 0.46]) {
    for (const wz of [-0.36, 0.36]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.09, 16), palette.obsidian);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(wx, 0.2, wz);
      carGrp.add(wheel);
    }
  }
  const whip = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.028, 1.65, 12), palette.gold);
  whip.position.set(0.32, 1.35, 0);
  const whipTip = new THREE.Mesh(new THREE.SphereGeometry(0.065, 16, 16), palette.amberGlow);
  whipTip.position.set(0.32, 2.2, 0);
  carGrp.add(carBody, carCabin, whip, whipTip);
  antRoot.add(carGrp);

  // Archetype C: Smartphone PCB Meander / mmWave Patch Array (2.4 GHz / 28 GHz)
  const phoneGrp = new THREE.Group();
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.95, 0.1), palette.obsidian);
  chassis.position.y = 1.15;
  const bezel = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.0, 0.07), palette.titanium);
  bezel.position.y = 1.15;
  const pcb = new THREE.Mesh(
    new THREE.BoxGeometry(0.86, 1.72, 0.115),
    new THREE.MeshStandardMaterial({ color: 0x0f4c3a, roughness: 0.45, metalness: 0.2 }),
  );
  pcb.position.y = 1.15;
  phoneGrp.add(bezel, chassis, pcb);
  // Copper microstrip patches on top edge
  for (let i = 0; i < 4; i++) {
    const patch = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.15, 0.14), palette.gold);
    patch.position.set(-0.27 + i * 0.18, 1.82, 0.01);
    phoneGrp.add(patch);
  }
  const trace = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.05, 0.14), palette.copper);
  trace.position.set(0, 1.6, 0.01);
  phoneGrp.add(trace);
  antRoot.add(phoneGrp);

  // Center Glowing Quarter-Wavelength Standing Wave Harmonic Ruler (lambda_0 / 4)
  const rulerGroup = new THREE.Group();
  rulerGroup.position.set(0.15, 0.1, 0);
  stage.add(rulerGroup);

  const rulerShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 2.4, 12), palette.gold);
  rulerShaft.position.y = 1.2;
  const rulerTopCap = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.035, 0.08), palette.gold);
  rulerTopCap.position.y = 2.4;
  const rulerBotCap = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.035, 0.08), palette.gold);
  rulerGroup.add(rulerShaft, rulerTopCap, rulerBotCap);

  // Animated quarter-wave sinusoidal current envelope along ruler
  const wavePts = new Float32Array(32 * 3);
  const waveGeo = new THREE.BufferGeometry();
  waveGeo.setAttribute('position', new THREE.BufferAttribute(wavePts, 3));
  const waveLine = new THREE.Line(
    waveGeo,
    new THREE.LineBasicMaterial({ color: 0x38bdf8 }),
  );
  rulerGroup.add(waveLine);

  // Right Pedestal: Sculptural Architectural Scale Reference (Everest / Human Figurine / Coin)
  const refRoot = new THREE.Group();
  refRoot.position.set(1.6, 0, 0);
  stage.add(refRoot);
  const refBase = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.85, 0.1, 32), palette.obsidian);
  refBase.position.y = 0.05;
  refRoot.add(refBase);

  // Refined Architectural Human Sculpture (NOT a stick figure — sleek museum mannequin)
  const humanSculpt = new THREE.Group();
  const hTorso = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.62, 10, 18), palette.titanium);
  hTorso.position.y = 1.32;
  const hHead = new THREE.Mesh(new THREE.SphereGeometry(0.145, 20, 20), palette.titanium);
  hHead.position.y = 1.94;
  const hLegL = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.65, 8, 12), palette.titanium);
  hLegL.position.set(-0.1, 0.52, 0);
  const hLegR = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.65, 8, 12), palette.titanium);
  hLegR.position.set(0.1, 0.52, 0);
  humanSculpt.add(hTorso, hHead, hLegL, hLegR);
  refRoot.add(humanSculpt);

  // Sculptural Mountain Peak (strictly for 20 kHz VLF — Mt. Everest 8.85 km)
  const mountainSculpt = new THREE.Mesh(
    new THREE.ConeGeometry(0.95, 2.3, 6),
    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.72, metalness: 0.25, flatShading: true }),
  );
  mountainSculpt.position.y = 1.25;
  refRoot.add(mountainSculpt);

  // Architectural 25-Story Glass Skyscraper (strictly for 1 MHz Tower — 75 m building)
  const buildingSculpt = new THREE.Group();
  const bldgCore = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 2.15, 0.62),
    new THREE.MeshStandardMaterial({ color: 0x1e2e4a, roughness: 0.32, metalness: 0.65 }),
  );
  bldgCore.position.y = 1.12;
  buildingSculpt.add(bldgCore);
  for (let f = 0; f < 7; f++) {
    const band = new THREE.Mesh(
      new THREE.BoxGeometry(0.79, 0.055, 0.65),
      palette.gold,
    );
    band.position.y = 0.28 + f * 0.27;
    buildingSculpt.add(band);
  }
  const bldgCrown = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.14, 0.44), palette.titanium);
  bldgCrown.position.y = 2.26;
  buildingSculpt.add(bldgCrown);
  refRoot.add(buildingSculpt);

  // Sculptural Milled Coin Disc (for GHz / mmWave)
  const coinSculpt = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.09, 36), palette.titanium);
  coinSculpt.rotation.z = Math.PI / 2;
  coinSculpt.position.y = 1.05;
  refRoot.add(coinSculpt);

  // Radiating spherical electromagnetic wavefront shells expanding from antenna
  const shells: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const s = new THREE.Mesh(
      new THREE.TorusGeometry(0.9, 0.024, 12, 56),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.62,
        depthWrite: false,
      }),
    );
    s.position.set(-1.35, 1.55, 0);
    stage.add(s);
    shells.push(s);
  }

  return {
    update: (elapsed, _dt, param) => {
      const m = ch01ScaleFromLogFreq(param);

      // Select antenna & reference archetypes
      towerGrp.visible = m.archetype === 'vlf' || m.archetype === 'tower';
      carGrp.visible = m.archetype === 'whip' || m.archetype === 'handset';
      phoneGrp.visible = m.archetype === 'pcb' || m.archetype === 'mmwave';

      mountainSculpt.visible = m.archetype === 'vlf';
      buildingSculpt.visible = m.archetype === 'tower';
      humanSculpt.visible = m.archetype === 'whip' || m.archetype === 'handset';
      coinSculpt.visible = m.archetype === 'pcb' || m.archetype === 'mmwave';

      // True physical proportional ratio (clamped gracefully into viewport [0.35, 2.75])
      const maxPhys = Math.max(m.quarterLambda, m.refMeters);
      const rulerH = Math.max(0.32, Math.min(2.75, (m.quarterLambda / maxPhys) * 2.55));
      const refH = Math.max(0.32, Math.min(2.75, (m.refMeters / maxPhys) * 2.55));

      rulerShaft.scale.y = rulerH / 2.4;
      rulerShaft.position.y = rulerH / 2;
      rulerTopCap.position.y = rulerH;
      refRoot.scale.setScalar(refH / 2.15);

      // Standing wave oscillation along quarter-wave ruler: I(y) = cos(pi/2 * y/H) * cos(wt)
      const posAttr = waveGeo.attributes.position as THREE.BufferAttribute;
      const osc = Math.cos(elapsed * 4.2);
      for (let i = 0; i < 32; i++) {
        const u = i / 31;
        const y = u * rulerH;
        const amp = Math.cos(u * Math.PI * 0.5) * 0.34 * osc;
        posAttr.setXYZ(i, amp, y, 0.04);
      }
      posAttr.needsUpdate = true;

      // Wavefront pulse speed scales logarithmically with frequency
      const normF = (param - Math.log10(20e3)) / (Math.log10(300e9) - Math.log10(20e3));
      const waveRate = 0.45 + normF * 1.15;
      for (let i = 0; i < shells.length; i++) {
        const cyc = (elapsed * waveRate + i / shells.length) % 1;
        const r = 0.35 + cyc * 3.1;
        shells[i].scale.set(r, r, 1);
        shells[i].rotation.y = elapsed * 0.25;
        (shells[i].material as THREE.MeshBasicMaterial).opacity = (1 - cyc) * 0.48;
      }
    },
  };
};

/* ============================================================================
 * 2. CHAPTER 02 — Hertzian Dipole Near-Field Breathing vs Far-Field Detachment
 * ========================================================================== */
export const buildCh02Scene: HeroSceneBuilder = (scene, palette) => {
  scene.add(createObservatoryFloor(-2.3, 5.4));
  const root = new THREE.Group();
  scene.add(root);

  // Central Gilded Hertzian Dipole Electrodes
  const topPole = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 20), palette.gold);
  topPole.position.y = 0.48;
  const botPole = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 20), palette.cyanGlow);
  botPole.position.y = -0.48;
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.88, 16), palette.copper);
  root.add(topPole, botPole, stem);

  // Critical Boundary Sphere kr = 1 (r = 1.35 world units)
  const KR1_R = 1.35;
  const critSphere = new THREE.Mesh(
    new THREE.SphereGeometry(KR1_R, 36, 24),
    new THREE.MeshStandardMaterial({
      color: 0xa78bfa,
      emissive: 0x6d28d9,
      emissiveIntensity: 0.42,
      transparent: true,
      opacity: 0.16,
      roughness: 0.2,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
  root.add(critSphere);

  // Equator ring for kr = 1
  const critRing = new THREE.Mesh(
    new THREE.TorusGeometry(KR1_R, 0.016, 12, 64),
    palette.violetGlow,
  );
  critRing.rotation.x = Math.PI / 2;
  root.add(critRing);

  // Interactive Probe Sphere Ring (tracks slider kr in [0.2, 5.5])
  const probeRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.0, 0.026, 12, 64),
    palette.gold,
  );
  probeRing.rotation.x = Math.PI / 2;
  root.add(probeRing);

  // Reactive Near-Field Breathing Loops (inside kr = 1, oscillate in/out without escaping)
  const nearLoops: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const loop = new THREE.Mesh(
      new THREE.TorusGeometry(0.55, 0.018, 10, 36),
      new THREE.MeshBasicMaterial({
        color: 0xc4b5fd,
        transparent: true,
        opacity: 0.65,
        depthWrite: false,
      }),
    );
    loop.rotation.y = a;
    root.add(loop);
    nearLoops.push(loop);
  }

  // Detached Far-Field Closed E-Field Loops Peeling Outward in 4 Azimuth Planes
  const farLoops: { mesh: THREE.Mesh; az: number; phaseOffset: number }[] = [];
  for (let azIdx = 0; azIdx < 4; azIdx++) {
    const az = (azIdx / 4) * Math.PI;
    for (let k = 0; k < 3; k++) {
      for (const side of [-1, 1]) {
        const mesh = new THREE.Mesh(
          new THREE.TorusGeometry(0.58, 0.017, 10, 40),
          new THREE.MeshBasicMaterial({
            color: 0x38bdf8,
            transparent: true,
            opacity: 0.6,
            depthWrite: false,
          }),
        );
        mesh.rotation.y = az;
        mesh.userData.side = side;
        root.add(mesh);
        farLoops.push({ mesh, az, phaseOffset: k / 3 });
      }
    }
  }

  // Orthogonal H-field Equatorial Rings Expanding Outward
  const hRings: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.0, 0.016, 10, 56),
      new THREE.MeshBasicMaterial({
        color: 0x2dd4bf,
        transparent: true,
        opacity: 0.5,
        depthWrite: false,
      }),
    );
    ring.rotation.x = Math.PI / 2;
    root.add(ring);
    hRings.push(ring);
  }

  return {
    update: (elapsed, _dt, param) => {
      const m = ch02HertzMetrics(param);
      const probeR = Math.max(0.32, Math.min(3.9, (m.kr / 1.0) * KR1_R * 0.58 + 0.45));
      probeRing.scale.setScalar(probeR);

      // Oscillating dipole polarity glow
      const osc = Math.sin(elapsed * 3.4);
      (topPole.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.35 + Math.max(0, osc) * 0.85;
      (botPole.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.35 + Math.max(0, -osc) * 0.85;

      // Near-field reactive breathing (90 deg out of phase!)
      const breathe = 0.55 + Math.abs(Math.cos(elapsed * 3.4)) * 0.72;
      for (let i = 0; i < nearLoops.length; i++) {
        const a = (i / nearLoops.length) * Math.PI * 2;
        nearLoops[i].scale.set(breathe, breathe * 1.15, 1);
        nearLoops[i].position.set(Math.cos(a) * 0.42 * breathe, 0, -Math.sin(a) * 0.42 * breathe);
      }

      // Far-field detached closed loops expanding radially outward
      for (const fl of farLoops) {
        const cyc = (elapsed * 0.42 + fl.phaseOffset) % 1;
        const dist = KR1_R * 0.92 + cyc * 2.85;
        const side = fl.mesh.userData.side as number;
        fl.mesh.position.set(
          Math.cos(fl.az) * dist * side,
          0,
          -Math.sin(fl.az) * dist * side,
        );
        const sx = 0.55 + cyc * 0.65;
        const sy = 0.8 + cyc * 1.45;
        fl.mesh.scale.set(sx, sy, 1);
        (fl.mesh.material as THREE.MeshBasicMaterial).opacity = Math.sin(cyc * Math.PI) * 0.68;
      }

      // H-field rings expanding along equator
      for (let i = 0; i < hRings.length; i++) {
        const cyc = (elapsed * 0.42 + i / hRings.length) % 1;
        const r = KR1_R * 0.85 + cyc * 2.9;
        hRings[i].scale.setScalar(r);
        (hRings[i].material as THREE.MeshBasicMaterial).opacity = Math.sin(cyc * Math.PI) * 0.55;
      }

      root.rotation.y = elapsed * 0.14;
    },
  };
};

/* ============================================================================
 * 3. CHAPTER 03 — 3D Sculptural Radiation Pattern & Propagating Polarization Helix
 * ========================================================================== */
export const buildCh03Scene: HeroSceneBuilder = (scene, palette) => {
  scene.add(createObservatoryFloor(-2.15, 5.5));
  const root = new THREE.Group();
  scene.add(root);

  // Spherical Armillary Reference Rings around Pattern Origin
  const armillary = new THREE.Group();
  armillary.position.set(-1.35, 0.15, 0);
  root.add(armillary);

  for (let i = 0; i < 3; i++) {
    const r = new THREE.Mesh(
      new THREE.TorusGeometry(2.05, 0.01, 10, 72),
      new THREE.MeshBasicMaterial({ color: 0x334e73, transparent: true, opacity: 0.45 }),
    );
    if (i === 0) r.rotation.x = Math.PI / 2;
    if (i === 1) r.rotation.y = Math.PI / 2;
    armillary.add(r);
  }

  // Central feed hub
  const hub = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 1), palette.gold);
  armillary.add(hub);

  // True 3D Sculpted Radiation Pattern Surface (points along +X axis)
  const pattern = createParametricPatternSurface(38, 28);
  // Rotate so polar +Y points along +X propagation axis
  pattern.mesh.rotation.z = -Math.PI / 2;
  armillary.add(pattern.mesh);

  // Propagating 3D Polarization Helix along +X from x = 0.2 to 3.8
  const HELIX_PTS = 96;
  const helixPositions = new Float32Array(HELIX_PTS * 3);
  const helixGeo = new THREE.BufferGeometry();
  helixGeo.setAttribute('position', new THREE.BufferAttribute(helixPositions, 3));
  const helixLine = new THREE.Line(
    helixGeo,
    new THREE.LineBasicMaterial({ color: 0xf4d078 }),
  );
  root.add(helixLine);

  // Instanced Electric Field Vector Needles along Propagation Axis (28 needles)
  const NEEDLE_COUNT = 28;
  const needleGeo = new THREE.CylinderGeometry(0.015, 0.015, 1, 8);
  needleGeo.translate(0, 0.5, 0);
  const needleInst = new THREE.InstancedMesh(needleGeo, palette.cyanGlow, NEEDLE_COUNT);
  root.add(needleInst);

  // Propagation axis rod
  const propAxis = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.012, 4.1, 8),
    palette.titanium,
  );
  propAxis.rotation.z = Math.PI / 2;
  propAxis.position.set(1.75, 0.15, 0);
  root.add(propAxis);

  // Polarization Ellipse Projection Screen at x = 3.85
  const screenGroup = new THREE.Group();
  screenGroup.position.set(3.85, 0.15, 0);
  root.add(screenGroup);
  const screenRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.92, 0.018, 12, 48),
    palette.titanium,
  );
  screenRing.rotation.y = Math.PI / 2;
  screenGroup.add(screenRing);

  const ellipsePts = new Float32Array(65 * 3);
  const ellipseGeo = new THREE.BufferGeometry();
  ellipseGeo.setAttribute('position', new THREE.BufferAttribute(ellipsePts, 3));
  const ellipseLine = new THREE.Line(
    ellipseGeo,
    new THREE.LineBasicMaterial({ color: 0x2dd4bf }),
  );
  screenGroup.add(ellipseLine);

  const dummyMat = new THREE.Matrix4();
  const upVec = new THREE.Vector3(0, 1, 0);
  const dirVec = new THREE.Vector3();
  const posVec = new THREE.Vector3();
  const quat = new THREE.Quaternion();
  const scaleVec = new THREE.Vector3();

  let lastMode = -1;

  return {
    update: (elapsed, _dt, param, mode) => {
      const m = ch03PolarizationMetrics(param, mode);
      const deltaRad = (param * Math.PI) / 180;

      // Update 3D directivity sculpture whenever focus mode changes
      if (mode !== lastMode) {
        lastMode = mode;
        const p = m.order;
        const peakGainScale = 1.45 + Math.log10(p + 1) * 0.95;
        pattern.updateSurface((theta) => {
          const main = theta < Math.PI / 2 ? Math.pow(Math.max(0, Math.cos(theta)), p) : 0;
          const sidelobe = 0.14 * Math.abs(Math.sin(theta * 3.5)) * Math.exp(-theta * 0.7);
          const norm = Math.min(1, main + sidelobe);
          return { r: 0.12 + norm * peakGainScale, norm };
        });
      }

      // Update propagating 3D polarization helix & E-field needles
      const hAttr = helixGeo.attributes.position as THREE.BufferAttribute;
      const amp = 0.78;
      const k = 3.2;
      const wt = elapsed * 3.2;
      for (let i = 0; i < HELIX_PTS; i++) {
        const x = -0.15 + (i / (HELIX_PTS - 1)) * 3.9;
        const phase = k * x - wt;
        const ey = amp * Math.cos(phase);
        const ez = amp * Math.cos(phase + deltaRad);
        hAttr.setXYZ(i, x, 0.15 + ey, ez);
      }
      hAttr.needsUpdate = true;

      for (let i = 0; i < NEEDLE_COUNT; i++) {
        const x = -0.05 + (i / (NEEDLE_COUNT - 1)) * 3.7;
        const phase = k * x - wt;
        const ey = amp * Math.cos(phase);
        const ez = amp * Math.cos(phase + deltaRad);
        const len = Math.max(0.02, Math.hypot(ey, ez));
        dirVec.set(0, ey / len, ez / len);
        quat.setFromUnitVectors(upVec, dirVec);
        posVec.set(x, 0.15, 0);
        scaleVec.set(1, len, 1);
        dummyMat.compose(posVec, quat, scaleVec);
        needleInst.setMatrixAt(i, dummyMat);
      }
      needleInst.instanceMatrix.needsUpdate = true;

      // Update terminal polarization ellipse
      const eAttr = ellipseGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i <= 64; i++) {
        const a = (i / 64) * Math.PI * 2;
        eAttr.setXYZ(i, 0, amp * Math.cos(a), amp * Math.cos(a + deltaRad));
      }
      eAttr.needsUpdate = true;
    },
  };
};

/* ============================================================================
 * 4. CHAPTER 04 — Wire Antenna Family: Half-Wave Dipole, 5-El Yagi, Axial Helix
 * ========================================================================== */
export const buildCh04Scene: HeroSceneBuilder = (scene, palette) => {
  scene.add(createObservatoryFloor(-2.1, 5.4));
  const root = new THREE.Group();
  scene.add(root);

  // Group 0: Center-Fed Dipole
  const dipoleGrp = new THREE.Group();
  const dUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.45, 16), palette.copper);
  dUpper.position.y = 0.8;
  const dLower = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.45, 16), palette.copper);
  dLower.position.y = -0.8;
  const dFeed = new THREE.Mesh(new THREE.SphereGeometry(0.11, 18, 18), palette.amberGlow);
  const dMast = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 1.8, 12), palette.obsidian);
  dMast.rotation.z = Math.PI / 2;
  dMast.position.set(-0.95, 0, 0);
  dipoleGrp.add(dUpper, dLower, dFeed, dMast);
  root.add(dipoleGrp);

  // Group 1: 5-Element Yagi-Uda Directional Array (fires along +X)
  const yagiGrp = new THREE.Group();
  const yBoom = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 4.1, 14), palette.titanium);
  yBoom.rotation.z = Math.PI / 2;
  yBoom.position.x = 0.3;
  yagiGrp.add(yBoom);

  const yagiSpecs = [
    { x: -1.45, len: 2.25, mat: palette.titanium }, // Reflector
    { x: -0.65, len: 2.0, mat: palette.gold },      // Driven element
    { x: 0.25, len: 1.78, mat: palette.copper },    // D1
    { x: 1.1, len: 1.66, mat: palette.copper },     // D2
    { x: 1.95, len: 1.56, mat: palette.copper },    // D3
  ];
  const yagiElems: THREE.Mesh[] = [];
  for (const ys of yagiSpecs) {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, ys.len, 14), ys.mat);
    rod.rotation.x = Math.PI / 2;
    rod.position.set(ys.x, 0, 0);
    yagiGrp.add(rod);
    yagiElems.push(rod);
  }
  root.add(yagiGrp);

  // Group 2: Axial-Mode Helical Antenna (fires along +X)
  const helixGrp = new THREE.Group();
  const groundCup = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.94, 0.12, 32), palette.titanium);
  groundCup.rotation.z = Math.PI / 2;
  groundCup.position.x = -1.6;
  helixGrp.add(groundCup);

  const hPts: THREE.Vector3[] = [];
  const turns = 6;
  for (let i = 0; i <= 140; i++) {
    const u = i / 140;
    const ang = u * turns * Math.PI * 2;
    hPts.push(new THREE.Vector3(-1.5 + u * 3.4, Math.cos(ang) * 0.56, Math.sin(ang) * 0.56));
  }
  const helixCurve = new THREE.CatmullRomCurve3(hPts);
  const helixCoil = new THREE.Mesh(
    new THREE.TubeGeometry(helixCurve, 140, 0.04, 10, false),
    palette.gold,
  );
  helixGrp.add(helixCoil);

  const helixPulse = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 16), palette.cyanGlow);
  helixGrp.add(helixPulse);
  root.add(helixGrp);

  // Synchronized 3D Radiation Lobe Surface
  const lobe = createParametricPatternSurface(36, 26);
  root.add(lobe.mesh);

  let lastKey = '';
  const tmpP = new THREE.Vector3();

  return {
    update: (elapsed, _dt, param, mode) => {
      dipoleGrp.visible = mode === 0;
      yagiGrp.visible = mode === 1;
      helixGrp.visible = mode === 2;

      const m = ch04WireMetrics(param, mode);

      if (mode === 0) {
        const lenScale = Math.max(0.45, Math.min(1.45, param * 1.65));
        dUpper.scale.y = lenScale;
        dUpper.position.y = 0.08 + 0.725 * lenScale;
        dLower.scale.y = lenScale;
        dLower.position.y = -(0.08 + 0.725 * lenScale);
        lobe.mesh.rotation.set(0, 0, 0);
      } else {
        // Endfire along +X
        lobe.mesh.rotation.set(0, 0, -Math.PI / 2);
      }

      const key = `${mode}:${param.toFixed(2)}`;
      if (key !== lastKey) {
        lastKey = key;
        if (mode === 0) {
          const kh = Math.PI * Math.max(0.2, param);
          lobe.updateSurface((theta) => {
            const sinT = Math.sin(theta);
            if (sinT < 1e-4) return { r: 0.05, norm: 0.02 };
            const num = Math.cos(kh * Math.cos(theta)) - Math.cos(kh);
            const raw = Math.abs(num / sinT);
            const norm = Math.min(1, raw / Math.max(0.25, 1 - Math.cos(kh)));
            return { r: 0.14 + norm * 2.25, norm };
          });
        } else if (mode === 1) {
          const focus = 3.2 + (m.gainDbi - 9) * 0.45;
          lobe.updateSurface((theta) => {
            const main = theta < Math.PI / 2 ? Math.pow(Math.max(0, Math.cos(theta)), focus) : 0;
            const back = theta > Math.PI * 0.65 ? 0.16 * Math.pow(-Math.cos(theta), 2) : 0;
            const norm = Math.min(1, main + back);
            return { r: 0.15 + norm * 2.75, norm };
          });
        } else {
          lobe.updateSurface((theta) => {
            const main = theta < Math.PI / 2 ? Math.pow(Math.max(0, Math.cos(theta)), 4.6) : 0;
            const side = 0.12 * Math.abs(Math.sin(theta * 4)) * Math.exp(-theta * 0.9);
            const norm = Math.min(1, main + side);
            return { r: 0.14 + norm * 2.8, norm };
          });
        }
      }

      if (mode === 2) {
        helixCurve.getPoint((elapsed * 0.45) % 1, tmpP);
        helixPulse.position.copy(tmpP);
      }

      root.rotation.y = Math.sin(elapsed * 0.28) * 0.22;
    },
  };
};

/* ============================================================================
 * 5. CHAPTER 05 — 8×8 Active Phased Array & Grating-Lobe Emergence
 * ========================================================================== */
export const buildCh05Scene: HeroSceneBuilder = (scene, palette) => {
  scene.add(createObservatoryFloor(-1.95, 5.8));
  const root = new THREE.Group();
  root.position.y = -1.1;
  scene.add(root);

  // Dark metallic AESA backplane housing
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.22, 3.7), palette.obsidian);
  chassis.position.y = -0.14;
  const frame = new THREE.Mesh(new THREE.BoxGeometry(3.86, 0.14, 3.86), palette.titanium);
  frame.position.y = -0.22;
  root.add(chassis, frame);

  // 8x8 = 64 Instanced Copper Patch Elements + Phase-Colored Emitter Caps
  const N = 8;
  const patchGeo = new THREE.BoxGeometry(0.3, 0.055, 0.3);
  const patchInst = new THREE.InstancedMesh(patchGeo, palette.gold, N * N);
  root.add(patchInst);

  const ledGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.04, 14);
  const ledMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const ledInst = new THREE.InstancedMesh(ledGeo, ledMat, N * N);
  root.add(ledInst);

  const dummy = new THREE.Matrix4();
  const cTmp = new THREE.Color();

  // Dynamic 3D Parametric Array Factor Surface above the AESA tile
  const afSurface = createParametricPatternSurface(60, 42);
  afSurface.mesh.position.y = 0.08;
  root.add(afSurface.mesh);

  // Beam Steering Pointer
  const pointer = new THREE.Group();
  pointer.position.y = 0.08;
  const beamCore = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.018, 3.5, 10),
    palette.cyanGlow,
  );
  beamCore.position.y = 1.75;
  pointer.add(beamCore);
  root.add(pointer);

  let lastKey = '';

  return {
    update: (elapsed, _dt, param, mode) => {
      const m = ch05ArrayMetrics(param, mode);
      const steerRad = (param * Math.PI) / 180;
      const spacingVisual = mode === 0 ? 0.4 : mode === 1 ? 0.44 : 0.46;

      // Update 64 array element positions & traveling phase colors
      let idx = 0;
      for (let ix = 0; ix < N; ix++) {
        for (let iz = 0; iz < N; iz++) {
          const x = (ix - (N - 1) / 2) * spacingVisual;
          const z = (iz - (N - 1) / 2) * spacingVisual;
          dummy.makeTranslation(x, 0.01, z);
          patchInst.setMatrixAt(idx, dummy);
          dummy.makeTranslation(x, 0.06, z);
          ledInst.setMatrixAt(idx, dummy);

          // Progressive phase gradient along X
          const phase = elapsed * 3.4 - 2 * Math.PI * m.dLambda * ix * Math.sin(steerRad);
          const normP = (Math.sin(phase) + 1) * 0.5;
          cTmp.setHSL(0.55 - normP * 0.42, 0.9, 0.56);
          ledInst.setColorAt(idx, cTmp);
          idx++;
        }
      }
      patchInst.instanceMatrix.needsUpdate = true;
      ledInst.instanceMatrix.needsUpdate = true;
      if (ledInst.instanceColor) ledInst.instanceColor.needsUpdate = true;

      pointer.rotation.z = -steerRad;

      // Rebuild 3D array pattern surface whenever steer or d/lambda changes
      const key = `${Math.round(param)}:${mode}`;
      if (key !== lastKey) {
        lastKey = key;
        afSurface.updateSurface((theta, phi) => {
          if (theta > Math.PI * 0.52) return { r: 0.04, norm: 0.01 };
          const ux = Math.sin(theta) * Math.cos(phi);
          const uz = Math.sin(theta) * Math.sin(phi);
          const tx = Math.asin(Math.max(-1, Math.min(1, ux)));
          const tz = Math.asin(Math.max(-1, Math.min(1, uz)));
          const afX = computeArrayFactor(8, m.dLambda, tx, steerRad);
          const afZ = computeArrayFactor(6, 0.5, tz, 0);
          const val = afX * afZ * Math.pow(Math.max(0, Math.cos(theta)), 0.35);
          // Highlight secondary grating lobe (far from steer direction!) in amber-orange
          const isGrating =
            m.hasGrating &&
            val > 0.32 &&
            Math.abs(ux - Math.sin(steerRad)) > 0.38;
          return { r: 0.16 + val * 3.15, norm: val, isGrating };
        });
      }
    },
  };
};

/* ============================================================================
 * 6. CHAPTER 06 — Parabolic Reflector Aperture Equiphase Conversion & Airy Beam
 * ========================================================================== */
export const buildCh06Scene: HeroSceneBuilder = (scene, palette) => {
  scene.add(createObservatoryFloor(-2.15, 5.6));
  const root = new THREE.Group();
  root.position.set(-1.35, 0.1, 0);
  scene.add(root);

  // Parabolic Dish via LatheGeometry (y = r^2 / (4*f), f = 1.45)
  const focalLen = 1.45;
  const dishPts: THREE.Vector2[] = [];
  for (let i = 0; i <= 24; i++) {
    const r = (i / 24) * 1.95;
    const depth = (r * r) / (4 * focalLen);
    dishPts.push(new THREE.Vector2(r, depth));
  }
  const dishGeo = new THREE.LatheGeometry(dishPts, 48);
  const dishMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    metalness: 0.78,
    roughness: 0.28,
    side: THREE.DoubleSide,
  });
  const dishMesh = new THREE.Mesh(dishGeo, dishMat);
  // Rotate so dish opens toward +X
  dishMesh.rotation.z = -Math.PI / 2;
  root.add(dishMesh);

  // Structural Rear Backing Hub & Gilded Rim
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.95, 0.036, 12, 48), palette.gold);
  rim.rotation.y = Math.PI / 2;
  rim.position.x = (1.95 * 1.95) / (4 * focalLen);
  root.add(rim);

  // Tripod Feed Struts + Gilded Feed Horn at Focal Point (x = focalLen)
  const feedHorn = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.42, 20, 1, true), palette.gold);
  feedHorn.rotation.z = -Math.PI / 2;
  feedHorn.position.set(focalLen, 0, 0);
  root.add(feedHorn);

  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3 + 0.3;
    const pRim = new THREE.Vector3(rim.position.x, Math.cos(a) * 1.88, Math.sin(a) * 1.88);
    const pFeed = new THREE.Vector3(focalLen, 0, 0);
    const curve = new THREE.LineCurve3(pRim, pFeed);
    const strut = new THREE.Mesh(new THREE.TubeGeometry(curve, 2, 0.022, 8, false), palette.titanium);
    root.add(strut);
  }

  // Geometric Optics Ray Bundle (Focus -> Paraboloid -> Parallel Collimated Rays)
  const rayMat = new THREE.LineBasicMaterial({ color: 0xf4d078, transparent: true, opacity: 0.65 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const r = 1.48;
    const hx = (r * r) / (4 * focalLen);
    const pts = [
      new THREE.Vector3(focalLen, 0, 0),
      new THREE.Vector3(hx, Math.cos(a) * r, Math.sin(a) * r),
      new THREE.Vector3(4.3, Math.cos(a) * r, Math.sin(a) * r),
    ];
    root.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), rayMat));
  }

  // Animated Planar Equiphase Wavefront Discs Marching Along +X
  const planes: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const disc = new THREE.Mesh(
      new THREE.RingGeometry(0.15, 1.82, 40),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.25,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    disc.rotation.y = Math.PI / 2;
    root.add(disc);
    planes.push(disc);
  }

  // Sculpted Far-Field Airy Main Lobe extending along +X
  const airySurface = createParametricPatternSurface(32, 24);
  airySurface.mesh.rotation.z = -Math.PI / 2;
  airySurface.mesh.position.x = 1.4;
  root.add(airySurface.mesh);

  let lastKey = '';

  return {
    update: (elapsed, _dt, param, mode) => {
      const m = ch06ApertureMetrics(param, mode);
      const dishScale = 0.7 + ((m.dLambda - 4) / 20) * 0.42;
      dishMesh.scale.setScalar(dishScale);
      rim.scale.setScalar(dishScale);
      rim.position.x = ((1.95 * 1.95) / (4 * focalLen)) * dishScale;

      // March equiphase wavefront planes cleanly out of the aperture
      for (let i = 0; i < planes.length; i++) {
        const cyc = (elapsed * 0.55 + i / planes.length) % 1;
        planes[i].position.x = 0.85 + cyc * 3.3;
        planes[i].scale.setScalar(dishScale);
        (planes[i].material as THREE.MeshBasicMaterial).opacity = Math.sin(cyc * Math.PI) * 0.32;
      }

      const key = `${m.dLambda.toFixed(1)}:${mode}`;
      if (key !== lastKey) {
        lastKey = key;
        const sharpness = 2.2 + m.dLambda * 0.65;
        const sllScale = mode === 1 ? 0.08 : 0.16;
        airySurface.updateSurface((theta) => {
          if (theta > Math.PI * 0.52) return { r: 0.03, norm: 0.01 };
          const x = Math.sin(theta) * m.dLambda * 0.55;
          const airy = x < 1e-3 ? 1 : Math.abs(Math.sin(x * Math.PI) / (x * Math.PI));
          const main = Math.pow(Math.max(0, Math.cos(theta)), sharpness);
          const norm = Math.min(1, main + sllScale * airy * Math.sin(theta));
          return { r: 0.12 + norm * (2.2 + m.dLambda * 0.06), norm };
        });
      }

      root.rotation.y = Math.sin(elapsed * 0.22) * 0.16;
    },
  };
};
