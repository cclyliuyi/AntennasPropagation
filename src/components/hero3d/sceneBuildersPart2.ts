import * as THREE from 'three';
import {
  ch07MicrostripMetrics,
  ch08XlMimoMetrics,
  ch09FresnelMetrics,
  ch10AtmoMetrics,
  ch11IonoMetrics,
  ch12ChannelMetrics,
} from '../../utils/heroStagePhysics.ts';
import {
  createObservatoryFloor,
  type HeroSceneBuilder,
} from './threeRuntime.ts';

/* ============================================================================
 * 7. CHAPTER 07 — Microstrip Patch TM10 Cavity Mode & Twin Radiating Slots
 * ========================================================================== */
export const buildCh07Scene: HeroSceneBuilder = (scene, palette) => {
  scene.add(createObservatoryFloor(-2.0, 5.4));
  const root = new THREE.Group();
  scene.add(root);

  // Layer 1: Brushed Silver/Titanium Ground Plane
  const ground = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.12, 3.2), palette.titanium);
  ground.position.y = -0.85;
  root.add(ground);

  // Layer 2: Translucent Dielectric Substrate Slab
  const subMat = new THREE.MeshStandardMaterial({
    color: 0x10b981,
    emissive: 0x065f46,
    emissiveIntensity: 0.35,
    transparent: true,
    opacity: 0.42,
    roughness: 0.22,
    metalness: 0.05,
  });
  const substrate = new THREE.Mesh(new THREE.BoxGeometry(3.75, 0.38, 3.15), subMat);
  substrate.position.y = -0.15;
  root.add(substrate);

  // Layer 3: Gilded Copper Rectangular Patch + Inset Microstrip Feedline
  const patchGroup = new THREE.Group();
  const patchMesh = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.065, 2.35), palette.gold);
  const feedLine = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.06, 0.24), palette.copper);
  feedLine.position.set(1.38, 0, 0);
  patchGroup.add(patchMesh, feedLine);
  patchGroup.position.y = 0.65;
  root.add(patchGroup);

  // Instanced TM10 Standing E-Field Pillars Inside Cavity (7x5 grid: left +E, right -E)
  const NX = 7;
  const NZ = 5;
  const pillarGeo = new THREE.CylinderGeometry(0.03, 0.03, 1.0, 10);
  const pillarMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const pillars = new THREE.InstancedMesh(pillarGeo, pillarMat, NX * NZ);
  root.add(pillars);

  // Twin Glowing Fringing Magnetic-Current Slots at Left & Right Patch Edges
  const slotL = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.14, 2.38), palette.cyanGlow);
  const slotR = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.14, 2.38), palette.cyanGlow);
  root.add(slotL, slotR);

  // Broadside Hemispherical Radiation Shell Above Patch
  const broadsideGeo = new THREE.SphereGeometry(1.85, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.52);
  const broadsideMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.55,
    transparent: true,
    opacity: 0.24,
    roughness: 0.25,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const broadsideLobe = new THREE.Mesh(broadsideGeo, broadsideMat);
  broadsideLobe.scale.set(0.95, 1.2, 0.95);
  root.add(broadsideLobe);

  const dummy = new THREE.Matrix4();
  const cTmp = new THREE.Color();

  return {
    update: (elapsed, _dt, param, mode) => {
      const m = ch07MicrostripMetrics(param, mode);
      const exp = m.explode;

      // Substrate color reflects dielectric family
      if (mode === 0) subMat.color.setHex(0x10b981); // FR-4 emerald
      else if (mode === 1) subMat.color.setHex(0x38bdf8); // Rogers PTFE blue
      else subMat.color.setHex(0xc084fc); // High-er Alumina ceramic

      // Patch physical miniaturization scales with 1 / sqrt(eps_eff)
      const scaleL = Math.max(0.55, Math.min(1.25, m.patchLengthMm / 28.8));
      patchMesh.scale.x = scaleL;

      // Exploded stack vertical coordinates
      const yGround = -0.35 - exp * 0.85;
      const ySub = 0.0;
      const yPatch = 0.26 + exp * 0.92;
      ground.position.y = yGround;
      substrate.position.y = ySub;
      patchGroup.position.y = yPatch;

      slotL.position.set(-1.02 * scaleL, yPatch - 0.02, 0);
      slotR.position.set(1.02 * scaleL, yPatch - 0.02, 0);
      broadsideLobe.position.y = yPatch + 0.04;

      // Animate TM10 cavity vertical E-field: E_z(x, t) = cos(pi * (x/L + 0.5)) * cos(wt)
      const wt = elapsed * 3.4;
      const cosWt = Math.cos(wt);
      const cavitySpan = Math.max(0.24, yPatch - yGround - 0.14);
      const yMid = (yPatch + yGround) * 0.5;

      let idx = 0;
      for (let ix = 0; ix < NX; ix++) {
        const u = ix / (NX - 1); // 0..1 across patch length
        const x = (u - 0.5) * 1.9 * scaleL;
        const field = Math.cos(u * Math.PI) * cosWt; // +1 on left, 0 at center, -1 on right
        for (let iz = 0; iz < NZ; iz++) {
          const z = (iz / (NZ - 1) - 0.5) * 1.95;
          const h = Math.max(0.04, Math.abs(field) * cavitySpan * 0.88);
          dummy.makeScale(1, h, 1);
          dummy.setPosition(x, yMid, z);
          pillars.setMatrixAt(idx, dummy);

          if (field >= 0) cTmp.setHex(0xf4d078);
          else cTmp.setHex(0x38bdf8);
          pillars.setColorAt(idx, cTmp);
          idx++;
        }
      }
      pillars.instanceMatrix.needsUpdate = true;
      if (pillars.instanceColor) pillars.instanceColor.needsUpdate = true;

      // Pulsing radiation lobe intensity synchronized with slots
      const pulse = 0.5 + 0.5 * Math.abs(cosWt);
      broadsideMat.opacity = 0.15 + pulse * 0.18;
      root.rotation.y = Math.sin(elapsed * 0.25) * 0.24;
    },
  };
};

/* ============================================================================
 * 8. CHAPTER 08 — XL-MIMO Near-Field Spherical Focusing vs Multi-User Far-Field
 * ========================================================================== */
export const buildCh08Scene: HeroSceneBuilder = (scene, palette) => {
  scene.add(createObservatoryFloor(-2.1, 5.8));
  const root = new THREE.Group();
  scene.add(root);

  // Left Wall: Extremely Large Aperture Array (8x8 metallic panel on X = -2.5)
  const panelFrame = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.0, 3.0), palette.obsidian);
  panelFrame.position.set(-2.55, 0.2, 0);
  root.add(panelFrame);

  const elemGeo = new THREE.BoxGeometry(0.06, 0.22, 0.22);
  const elemInst = new THREE.InstancedMesh(elemGeo, palette.gold, 64);
  const dummy = new THREE.Matrix4();
  let ei = 0;
  for (let iy = 0; iy < 8; iy++) {
    for (let iz = 0; iz < 8; iz++) {
      dummy.makeTranslation(-2.43, -1.02 + iy * 0.35, -1.22 + iz * 0.35);
      elemInst.setMatrixAt(ei++, dummy);
    }
  }
  elemInst.instanceMatrix.needsUpdate = true;
  root.add(elemInst);

  // Mode 0: Near-Field Spherical Focusing Cone + Glowing 3D Focal Point Orb
  const focusGroup = new THREE.Group();
  root.add(focusGroup);

  const focalOrb = new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 24), palette.amberGlow);
  const focalHalo = new THREE.Mesh(
    new THREE.TorusGeometry(0.45, 0.02, 12, 48),
    palette.gold,
  );
  focusGroup.add(focalOrb, focalHalo);

  // Converging spherical wavefront arcs between aperture and focal spot
  const focusArcs: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const arc = new THREE.Mesh(
      new THREE.TorusGeometry(1.0, 0.02, 10, 40),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
      }),
    );
    arc.rotation.y = Math.PI / 2;
    focusGroup.add(arc);
    focusArcs.push(arc);
  }

  // 8 Converging Rays from Array Corners/Edges to Focal Spot
  const rayLines: THREE.Line[] = [];
  const edgePts: [number, number][] = [
    [-1.1, -1.1], [-1.1, 1.1], [1.4, -1.1], [1.4, 1.1],
    [0.2, -1.2], [0.2, 1.2], [-1.1, 0], [1.4, 0],
  ];
  for (const [ey, ez] of edgePts) {
    const geo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-2.4, ey, ez),
      new THREE.Vector3(1.2, 0.2, 0),
    ]);
    const line = new THREE.Line(
      geo,
      new THREE.LineBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.45 }),
    );
    focusGroup.add(line);
    rayLines.push(line);
  }

  // Mode 1: Multi-User Far-Field Spatial Multiplexing (3 independent color-coded beams)
  const muGroup = new THREE.Group();
  root.add(muGroup);
  const muBeams = [
    { target: new THREE.Vector3(2.8, 1.35, -1.25), color: 0x38bdf8 },
    { target: new THREE.Vector3(3.0, 0.15, 0.1), color: 0xf4d078 },
    { target: new THREE.Vector3(2.7, -0.75, 1.35), color: 0xc084fc },
  ];
  const muUsers: THREE.Mesh[] = [];
  for (const b of muBeams) {
    const origin = new THREE.Vector3(-2.35, 0.2, 0);
    const dir = new THREE.Vector3().subVectors(b.target, origin);
    const len = dir.length();
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(0.42, len, 24, 1, true),
      new THREE.MeshBasicMaterial({
        color: b.color,
        transparent: true,
        opacity: 0.28,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    cone.position.copy(origin).addScaledVector(dir, 0.5);
    cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir.clone().normalize());
    muGroup.add(cone);

    const userNode = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.18, 1),
      new THREE.MeshStandardMaterial({ color: b.color, emissive: b.color, emissiveIntensity: 0.7 }),
    );
    userNode.position.copy(b.target);
    muGroup.add(userNode);
    muUsers.push(userNode);
  }

  return {
    update: (elapsed, _dt, param, mode) => {
      const m = ch08XlMimoMetrics(param, mode);
      focusGroup.visible = mode === 0;
      muGroup.visible = mode === 1;

      if (mode === 0) {
        const focusX = -1.1 + ((param - 0.18) / (1.8 - 0.18)) * 4.2;
        const focusY = 0.2 + Math.sin(elapsed * 0.8) * 0.12;
        focalOrb.position.set(focusX, focusY, 0);
        focalHalo.position.set(focusX, focusY, 0);
        focalHalo.rotation.y = elapsed * 1.4;
        focalHalo.rotation.x = elapsed * 0.7;

        // Update converging rays
        for (let i = 0; i < rayLines.length; i++) {
          const pos = rayLines[i].geometry.attributes.position as THREE.BufferAttribute;
          pos.setXYZ(1, focusX, focusY, 0);
          pos.needsUpdate = true;
        }

        // Converging wavefront rings shrink as they approach focal point
        for (let i = 0; i < focusArcs.length; i++) {
          const cyc = (elapsed * 0.65 + i / focusArcs.length) % 1;
          const x = -2.35 + cyc * (focusX + 2.35);
          const radius = Math.max(0.18, (1 - cyc * 0.84) * 1.45);
          focusArcs[i].position.set(x, 0.2 + (focusY - 0.2) * cyc, 0);
          focusArcs[i].scale.setScalar(radius);
          (focusArcs[i].material as THREE.MeshBasicMaterial).opacity = Math.sin(cyc * Math.PI) * 0.65;
        }

        // Glow brighter in true near-field
        (focalOrb.material as THREE.MeshStandardMaterial).emissiveIntensity =
          m.phaseErrorDeg > 22.5 ? 1.15 : 0.45;
      } else {
        for (let i = 0; i < muUsers.length; i++) {
          muUsers[i].rotation.y = elapsed * 1.5 + i;
        }
      }
    },
  };
};

/* ============================================================================
 * 9. CHAPTER 09 — First Fresnel Zone Ellipsoid & Knife-Edge Terrain Diffraction
 * ========================================================================== */
export const buildCh09Scene: HeroSceneBuilder = (scene, palette) => {
  scene.add(createObservatoryFloor(-2.05, 6.2));
  const root = new THREE.Group();
  scene.add(root);

  // Dark Ground Terrain Strip
  const groundBar = new THREE.Mesh(
    new THREE.BoxGeometry(9.2, 0.16, 2.4),
    new THREE.MeshStandardMaterial({ color: 0x18253a, roughness: 0.85, metalness: 0.15 }),
  );
  groundBar.position.y = -1.96;
  root.add(groundBar);

  // Left Tx Tower & Right Rx Tower
  const buildTower = (x: number) => {
    const g = new THREE.Group();
    g.position.set(x, -1.88, 0);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.12, 2.4, 8), palette.titanium);
    mast.position.y = 1.2;
    const dish = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 16), palette.gold);
    dish.position.y = 2.4;
    g.add(mast, dish);
    return g;
  };
  root.add(buildTower(-3.4), buildTower(3.4));

  const losY = 0.52;

  // Direct LOS Line
  const losLine = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.018, 6.8, 10),
    palette.gold,
  );
  losLine.rotation.z = Math.PI / 2;
  losLine.position.y = losY;
  root.add(losLine);

  // Ground-Reflected Two-Ray Path
  const reflCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-3.4, losY, 0),
    new THREE.Vector3(0, -1.84, 0),
    new THREE.Vector3(3.4, losY, 0),
  ]);
  const reflMesh = new THREE.Mesh(
    new THREE.TubeGeometry(reflCurve, 32, 0.014, 8, false),
    palette.violetGlow,
  );
  root.add(reflMesh);

  // Translucent Glowing First Fresnel Zone Ellipsoid (semi-axes a = 3.4, b = 1.08)
  const FRESNEL_B = 1.08;
  const fresnelGeo = new THREE.SphereGeometry(1, 36, 24);
  const fresnelMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.45,
    transparent: true,
    opacity: 0.24,
    roughness: 0.2,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const fresnelShell = new THREE.Mesh(fresnelGeo, fresnelMat);
  fresnelShell.position.y = losY;
  fresnelShell.scale.set(3.4, FRESNEL_B, FRESNEL_B);
  root.add(fresnelShell);

  const fresnelWire = new THREE.Mesh(
    fresnelGeo,
    new THREE.MeshBasicMaterial({
      color: 0x7dd3fc,
      wireframe: true,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
    }),
  );
  fresnelWire.position.y = losY;
  fresnelWire.scale.set(3.4, FRESNEL_B, FRESNEL_B);
  root.add(fresnelWire);

  // Sculptural Movable Mountain Ridge Obstacle at Midpoint (x = 0)
  const ridge = new THREE.Mesh(
    new THREE.ConeGeometry(1.15, 2.6, 5),
    new THREE.MeshStandardMaterial({
      color: 0x3b4d68,
      roughness: 0.78,
      metalness: 0.2,
      flatShading: true,
    }),
  );
  root.add(ridge);

  // Traveling energy pulse along LOS
  const pulse = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 16), palette.gold);
  root.add(pulse);

  return {
    update: (elapsed, _dt, param) => {
      const m = ch09FresnelMetrics(param);
      // Clearance h/r1: peak tip sits at losY - clearanceRatio * FRESNEL_B
      const tipY = losY - param * FRESNEL_B;
      ridge.position.set(0, tipY - 1.3, 0);

      // Shift Fresnel shell color smoothly from cyan/emerald (clear) -> amber (obstructed)
      if (param >= 0.6) {
        fresnelMat.color.setHex(0x2dd4bf);
        fresnelMat.emissive.setHex(0x0d9488);
      } else if (param >= 0) {
        fresnelMat.color.setHex(0x38bdf8);
        fresnelMat.emissive.setHex(0x0284c7);
      } else {
        fresnelMat.color.setHex(0xf97316);
        fresnelMat.emissive.setHex(0xc2410c);
      }

      // Pulse dims after passing mountain when diffraction loss is high
      const u = (elapsed * 0.48) % 1;
      const px = -3.4 + u * 6.8;
      const atten = u > 0.5 ? Math.max(0.25, 1 - m.lossDb / 22) : 1;
      pulse.position.set(px, losY, 0);
      pulse.scale.setScalar(atten);
    },
  };
};

/* ============================================================================
 * 10. CHAPTER 10 — Tropospheric Refraction & Rain-Attenuated Satellite Link
 * ========================================================================== */
export const buildCh10Scene: HeroSceneBuilder = (scene, palette) => {
  scene.add(createObservatoryFloor(-2.35, 6.0));
  const root = new THREE.Group();
  scene.add(root);

  // Curved Earth Limb
  const earthR = 5.6;
  const earthCY = -6.9;
  const earth = new THREE.Mesh(
    new THREE.SphereGeometry(earthR, 44, 24, 0, Math.PI * 2, 0, 0.72),
    new THREE.MeshStandardMaterial({ color: 0x162b4a, roughness: 0.7, metalness: 0.25 }),
  );
  earth.position.y = earthCY;
  root.add(earth);

  // Translucent Troposphere Layer Shell
  const tropo = new THREE.Mesh(
    new THREE.SphereGeometry(earthR + 0.9, 40, 18, 0, Math.PI * 2, 0, 0.7),
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0369a1,
      emissiveIntensity: 0.35,
      transparent: true,
      opacity: 0.16,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  tropo.position.y = earthCY;
  root.add(tropo);

  // Ground Gateway Dish at Left
  const gwPos = new THREE.Vector3(-2.45, -1.45, 0.2);
  const gwDish = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.25, 20), palette.gold);
  gwDish.position.copy(gwPos);
  gwDish.rotation.z = -0.85;
  root.add(gwDish);

  // Orbiting LEO Satellite Composite Model at Top-Right
  const satGroup = new THREE.Group();
  const satPos = new THREE.Vector3(2.45, 2.05, -0.2);
  satGroup.position.copy(satPos);
  const satBody = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 0.36), palette.gold);
  const panelL = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.03, 0.32), palette.cyanGlow);
  panelL.position.x = -0.7;
  const panelR = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.03, 0.32), palette.cyanGlow);
  panelR.position.x = 0.7;
  satGroup.add(satBody, panelL, panelR);
  root.add(satGroup);

  // Slant Satellite Link Beam split at Storm Column (Upper Clear Segment + Lower Rain-Attenuated Segment)
  const midStorm = new THREE.Vector3(-0.35, 0.05, 0.05);
  const upperCurve = new THREE.LineCurve3(satPos, midStorm);
  const lowerCurve = new THREE.LineCurve3(midStorm, gwPos);

  const upperBeam = new THREE.Mesh(
    new THREE.TubeGeometry(upperCurve, 8, 0.045, 10, false),
    palette.cyanGlow,
  );
  const lowerMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.8,
    transparent: true,
    opacity: 0.9,
  });
  const lowerBeam = new THREE.Mesh(new THREE.TubeGeometry(lowerCurve, 8, 0.045, 10, false), lowerMat);
  root.add(upperBeam, lowerBeam);

  // Storm Cloud Cap + 120 Falling Raindrops (InstancedMesh)
  const cloudGroup = new THREE.Group();
  cloudGroup.position.set(-0.55, 0.45, 0.05);
  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0x475569,
    roughness: 0.9,
    transparent: true,
    opacity: 0.78,
  });
  for (const [cx, cy, cz, cr] of [
    [-0.45, 0.05, 0, 0.48],
    [0.05, 0.22, 0.1, 0.58],
    [0.52, 0.02, -0.05, 0.44],
  ]) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(cr, 18, 14), cloudMat);
    puff.position.set(cx, cy, cz);
    cloudGroup.add(puff);
  }
  root.add(cloudGroup);

  const DROP_COUNT = 120;
  const dropGeo = new THREE.CylinderGeometry(0.01, 0.01, 0.22, 6);
  const dropMat = new THREE.MeshBasicMaterial({
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.7,
  });
  const drops = new THREE.InstancedMesh(dropGeo, dropMat, DROP_COUNT);
  root.add(drops);

  // Precomputed deterministic raindrop seeds
  const dropSeeds: { x: number; z: number; phase: number; speed: number }[] = [];
  for (let i = 0; i < DROP_COUNT; i++) {
    const a = (i * 2.39996) % (Math.PI * 2);
    const r = Math.sqrt((i + 0.5) / DROP_COUNT) * 0.95;
    dropSeeds.push({
      x: -0.55 + Math.cos(a) * r,
      z: 0.05 + Math.sin(a) * r * 0.6,
      phase: (i * 0.173) % 1,
      speed: 0.8 + (i % 5) * 0.14,
    });
  }
  const dummy = new THREE.Matrix4();

  return {
    update: (elapsed, _dt, param, mode) => {
      const m = ch10AtmoMetrics(param, mode);
      const rainFrac = param / 100;

      // Cloud opacity and raindrop visibility scale smoothly with rain rate
      cloudMat.opacity = 0.15 + rainFrac * 0.75;
      dropMat.opacity = rainFrac > 0.02 ? 0.25 + rainFrac * 0.65 : 0;

      const visibleDrops = Math.round(rainFrac * DROP_COUNT);
      for (let i = 0; i < DROP_COUNT; i++) {
        if (i >= visibleDrops) {
          dummy.makeScale(0, 0, 0);
        } else {
          const s = dropSeeds[i];
          const cyc = (elapsed * s.speed + s.phase) % 1;
          const y = 0.35 - cyc * 1.95;
          dummy.makeTranslation(s.x, y, s.z);
        }
        drops.setMatrixAt(i, dummy);
      }
      drops.instanceMatrix.needsUpdate = true;

      // Attenuate lower beam intensity realistically per ITU-R P.838 totalAtmoDb
      const attenFactor = Math.max(0.12, Math.exp(-m.totalAtmoDb * 0.12));
      lowerMat.opacity = 0.18 + attenFactor * 0.82;
      lowerMat.emissiveIntensity = 0.15 + attenFactor * 0.95;
      if (m.totalAtmoDb > 10) {
        lowerMat.color.setHex(0xf97316);
        lowerMat.emissive.setHex(0xea580c);
      } else {
        lowerMat.color.setHex(0x38bdf8);
        lowerMat.emissive.setHex(0x0ea5e9);
      }

      // Gentle satellite orbital attitude float
      satGroup.position.y = satPos.y + Math.sin(elapsed * 0.9) * 0.09;
      satGroup.rotation.y = Math.sin(elapsed * 0.4) * 0.25;
    },
  };
};

/* ============================================================================
 * 11. CHAPTER 11 — Ionospheric Plasma Mirror, Skip Zone & Escape Rays
 * ========================================================================== */
export const buildCh11Scene: HeroSceneBuilder = (scene, palette) => {
  scene.add(createObservatoryFloor(-2.35, 6.0));
  const root = new THREE.Group();
  scene.add(root);

  const earthR = 5.4;
  const earthCY = -6.7;
  const earth = new THREE.Mesh(
    new THREE.SphereGeometry(earthR, 44, 24, 0, Math.PI * 2, 0, 0.8),
    new THREE.MeshStandardMaterial({ color: 0x132642, roughness: 0.72, metalness: 0.28 }),
  );
  earth.position.y = earthCY;
  root.add(earth);

  // Shimmering F2 Plasma Layer Dome
  const f2Mat = new THREE.MeshStandardMaterial({
    color: 0x2dd4bf,
    emissive: 0x0d9488,
    emissiveIntensity: 0.55,
    transparent: true,
    opacity: 0.22,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const f2Dome = new THREE.Mesh(
    new THREE.SphereGeometry(earthR + 1.85, 44, 20, 0, Math.PI * 2, 0, 0.76),
    f2Mat,
  );
  f2Dome.position.y = earthCY;
  root.add(f2Dome);

  // Transmitter Beacon on Left Earth Arc
  const txAngle = -0.44;
  const txPos = new THREE.Vector3(
    Math.sin(txAngle) * earthR,
    earthCY + Math.cos(txAngle) * earthR,
    0,
  );
  const txBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 16), palette.gold);
  txBeacon.position.copy(txPos);
  root.add(txBeacon);

  // 7 Elevation-Angle Skywave Rays (14 deg to 78 deg)
  const RAY_COUNT = 7;
  const RAY_SAMPLES = 36;
  const rayMeshes: { line: THREE.Line; mat: THREE.LineBasicMaterial; elevDeg: number }[] = [];
  for (let i = 0; i < RAY_COUNT; i++) {
    const elevDeg = 14 + i * 10.5;
    const pts = new Float32Array(RAY_SAMPLES * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pts, 3));
    const mat = new THREE.LineBasicMaterial({ color: 0x38bdf8 });
    const line = new THREE.Line(geo, mat);
    root.add(line);
    rayMeshes.push({ line, mat, elevDeg });
  }

  // Highlighted Skip-Zone Ground Arc (between Tx and nearest landing point)
  const skipPts = new Float32Array(24 * 3);
  const skipGeo = new THREE.BufferGeometry();
  skipGeo.setAttribute('position', new THREE.BufferAttribute(skipPts, 3));
  const skipLine = new THREE.Line(
    skipGeo,
    new THREE.LineBasicMaterial({ color: 0xf97316 }),
  );
  root.add(skipLine);

  let lastKey = '';

  return {
    update: (elapsed, _dt, param, mode) => {
      const m = ch11IonoMetrics(param, mode);
      const domeOffset = mode === 0 ? 1.75 : 2.1;
      f2Dome.scale.setScalar((earthR + domeOffset) / (earthR + 1.85));
      f2Mat.color.setHex(mode === 0 ? 0x2dd4bf : 0xa78bfa);
      f2Mat.emissive.setHex(mode === 0 ? 0x0d9488 : 0x6d28d9);
      f2Mat.opacity = 0.18 + Math.sin(elapsed * 1.4) * 0.04;

      const key = `${param.toFixed(2)}:${mode}`;
      if (key !== lastKey) {
        lastKey = key;
        let nearestLandAngle = 0.8;
        let anyRefracted = false;

        for (const rm of rayMeshes) {
          const escapes = rm.elevDeg > m.maxRefractElevDeg + 0.5;
          const pos = rm.line.geometry.attributes.position as THREE.BufferAttribute;

          if (escapes) {
            // Pierces ionospheric layer into deep space (amber-violet)
            rm.mat.color.setHex(0xfb923c);
            const elRad = (rm.elevDeg * Math.PI) / 180;
            for (let s = 0; s < RAY_SAMPLES; s++) {
              const u = s / (RAY_SAMPLES - 1);
              const x = txPos.x + Math.cos(elRad) * u * 4.8;
              const y = txPos.y + Math.sin(elRad) * u * 4.8;
              pos.setXYZ(s, x, y, 0);
            }
          } else {
            // Smoothly refracts inside F2 layer and lands beyond horizon (cyan/gold)
            anyRefracted = true;
            rm.mat.color.setHex(rm.elevDeg > m.maxRefractElevDeg - 11 ? 0xf4d078 : 0x38bdf8);
            const elRad = (rm.elevDeg * Math.PI) / 180;
            const hopSpan = Math.max(0.28, Math.min(1.05, 0.24 + (1 / Math.max(0.25, Math.tan(elRad))) * 0.28 * (domeOffset / 1.75)));
            const landAngle = txAngle + hopSpan;
            if (landAngle < nearestLandAngle) nearestLandAngle = landAngle;

            const midAngle = txAngle + hopSpan * 0.5;
            const apexR = earthR + domeOffset * (0.72 + 0.26 * (rm.elevDeg / Math.max(20, m.maxRefractElevDeg)));
            const p1 = new THREE.Vector3(
              Math.sin(midAngle) * apexR,
              earthCY + Math.cos(midAngle) * apexR,
              0,
            );
            const p2 = new THREE.Vector3(
              Math.sin(landAngle) * earthR,
              earthCY + Math.cos(landAngle) * earthR,
              0,
            );

            for (let s = 0; s < RAY_SAMPLES; s++) {
              const t = s / (RAY_SAMPLES - 1);
              const inv = 1 - t;
              const x = inv * inv * txPos.x + 2 * inv * t * p1.x + t * t * p2.x;
              const y = inv * inv * txPos.y + 2 * inv * t * p1.y + t * t * p2.y;
              pos.setXYZ(s, x, y, 0);
            }
          }
          pos.needsUpdate = true;
        }

        // Update Skip-Zone ground highlight arc
        const sPos = skipGeo.attributes.position as THREE.BufferAttribute;
        const endAng = anyRefracted ? nearestLandAngle : txAngle + 0.85;
        for (let i = 0; i < 24; i++) {
          const a = txAngle + (i / 23) * (endAng - txAngle);
          sPos.setXYZ(i, Math.sin(a) * (earthR + 0.04), earthCY + Math.cos(a) * (earthR + 0.04), 0.04);
        }
        sPos.needsUpdate = true;
      }
    },
  };
};

/* ============================================================================
 * 12. CHAPTER 12 — Urban Multipath Rayleigh Fading & RIS Metasurface Reconstruction
 * ========================================================================== */
export const buildCh12Scene: HeroSceneBuilder = (scene, palette) => {
  scene.add(createObservatoryFloor(-1.85, 6.2));
  const root = new THREE.Group();
  root.position.y = -1.75;
  scene.add(root);

  // 1. Dynamic 3D Rayleigh Fading Landscape Grid on Ground (26x26)
  const GRID = 26;
  const fieldGeo = new THREE.PlaneGeometry(6.8, 5.2, GRID, GRID);
  fieldGeo.rotateX(-Math.PI / 2);
  const fCount = fieldGeo.attributes.position.count;
  const fColors = new Float32Array(fCount * 3);
  fieldGeo.setAttribute('color', new THREE.BufferAttribute(fColors, 3));
  const fieldMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.52,
    roughness: 0.4,
    wireframe: false,
    side: THREE.DoubleSide,
  });
  const fieldMesh = new THREE.Mesh(fieldGeo, fieldMat);
  fieldMesh.position.y = 0.25;
  root.add(fieldMesh);

  // 2. Sculptural Night Urban Canyon Buildings (5 glass-and-slate towers)
  const bldgMat = new THREE.MeshStandardMaterial({
    color: 0x1b2840,
    roughness: 0.35,
    metalness: 0.55,
  });
  const bldgs: [number, number, number, number, number][] = [
    [-0.25, 0.2, 1.35, 2.35, 1.35], // Central blocker tower casting NLOS shadow!
    [-2.4, -1.5, 1.0, 1.85, 1.0],
    [2.1, -1.55, 1.15, 2.1, 1.1],
    [-2.1, 1.65, 1.05, 1.5, 0.95],
    [0.6, -1.85, 0.95, 1.7, 0.9],
  ];
  for (const [bx, bz, bw, bh, bd] of bldgs) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), bldgMat);
    m.position.set(bx, bh / 2, bz);
    root.add(m);
  }

  // 3. Base Station Tower (Left-Back) & Shadowed Mobile Receiver (Right-Front)
  const bsPos = new THREE.Vector3(-2.6, 1.95, 0.35);
  const bsMast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 1.95, 10), palette.titanium);
  bsMast.position.set(bsPos.x, 0.98, bsPos.z);
  const bsHead = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 16), palette.cyanGlow);
  bsHead.position.copy(bsPos);
  root.add(bsMast, bsHead);

  const rxPos = new THREE.Vector3(2.35, 0.55, 0.95);
  const rxOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 1), palette.emeraldGlow);
  rxOrb.position.copy(rxPos);
  root.add(rxOrb);

  // 4. Wall-Mounted Golden RIS Smart Metasurface Panel (on upper-right tower face)
  const risPos = new THREE.Vector3(1.5, 1.45, -1.0);
  const risGroup = new THREE.Group();
  risGroup.position.copy(risPos);
  risGroup.rotation.y = -0.35;
  const risBack = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.85, 0.08), palette.obsidian);
  risGroup.add(risBack);
  const risCells = new THREE.InstancedMesh(new THREE.BoxGeometry(0.14, 0.14, 0.05), palette.gold, 24);
  const dummy = new THREE.Matrix4();
  let ri = 0;
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 6; c++) {
      dummy.makeTranslation(-0.42 + c * 0.17, -0.25 + r * 0.17, 0.05);
      risCells.setMatrixAt(ri++, dummy);
    }
  }
  risCells.instanceMatrix.needsUpdate = true;
  risGroup.add(risCells);
  root.add(risGroup);

  // 5. Multipath Chaotic Scattered Rays vs Coherent RIS Bypass Beam
  const scatterGroup = new THREE.Group();
  const scatterPaths: THREE.Vector3[][] = [
    [bsPos, new THREE.Vector3(-0.95, 1.2, 0.2), new THREE.Vector3(-1.55, 0.9, 1.25), rxPos],
    [bsPos, new THREE.Vector3(0.55, 1.1, -1.35), rxPos],
    [bsPos, new THREE.Vector3(-0.25, 2.45, 0.2), rxPos],
  ];
  for (const pts of scatterPaths) {
    const line = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({ color: 0x64748b, transparent: true, opacity: 0.6 }),
    );
    scatterGroup.add(line);
  }
  root.add(scatterGroup);

  // Coherent Golden RIS Beam (BS -> RIS -> Shadowed Rx)
  const risBeamGroup = new THREE.Group();
  const seg1 = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.LineCurve3(bsPos, risPos), 6, 0.04, 10, false),
    palette.gold,
  );
  const seg2 = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.LineCurve3(risPos, rxPos), 6, 0.048, 10, false),
    palette.gold,
  );
  const risPulse = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 16), palette.amberGlow);
  risBeamGroup.add(seg1, seg2, risPulse);
  root.add(risBeamGroup);

  const cDeep = new THREE.Color(0x1e1b4b);
  const cMid = new THREE.Color(0x0ea5e9);
  const cPeak = new THREE.Color(0xf4d078);
  const cTmp = new THREE.Color();

  return {
    update: (elapsed, _dt, param, mode) => {
      const m = ch12ChannelMetrics(param, mode);
      const dopplerRate = 0.6 + (param / 120) * 3.0;

      risBeamGroup.visible = m.isRis;
      risGroup.scale.setScalar(m.isRis ? 1.05 : 0.72);

      // Animate 3D Rayleigh multipath standing-wave fading field on ground
      const posAttr = fieldGeo.attributes.position as THREE.BufferAttribute;
      const colAttr = fieldGeo.attributes.color as THREE.BufferAttribute;
      for (let i = 0; i < posAttr.count; i++) {
        const x = posAttr.getX(i);
        const z = posAttr.getZ(i);
        // Superposition of 4 multipath plane waves
        const w1 = Math.sin(x * 1.6 + elapsed * dopplerRate);
        const w2 = Math.cos(z * 1.9 - elapsed * dopplerRate * 0.85);
        const w3 = Math.sin((x + z) * 1.25 + elapsed * dopplerRate * 0.6);
        let amp = Math.abs(w1 + w2 + w3) / 3;

        // When RIS is enabled, boost coherent signal smoothly around shadowed Rx
        if (m.isRis) {
          const dRx = Math.hypot(x - rxPos.x, z - rxPos.z);
          amp = Math.min(1, amp * 0.65 + 0.55 * Math.exp(-dRx * dRx * 0.35));
        }

        posAttr.setY(i, amp * 0.52);
        if (amp < 0.45) cTmp.copy(cDeep).lerp(cMid, amp / 0.45);
        else cTmp.copy(cMid).lerp(cPeak, (amp - 0.45) / 0.55);
        colAttr.setXYZ(i, cTmp.r, cTmp.g, cTmp.b);
      }
      posAttr.needsUpdate = true;
      colAttr.needsUpdate = true;

      // Pulse travelling along BS -> RIS -> Rx
      if (m.isRis) {
        const u = (elapsed * 0.75) % 1;
        if (u < 0.5) risPulse.position.lerpVectors(bsPos, risPos, u * 2);
        else risPulse.position.lerpVectors(risPos, rxPos, (u - 0.5) * 2);
        rxOrb.scale.setScalar(1.15 + Math.sin(elapsed * 5) * 0.12);
      } else {
        rxOrb.scale.setScalar(0.75 + Math.abs(Math.sin(elapsed * dopplerRate * 2)) * 0.25);
      }
    },
  };
};
