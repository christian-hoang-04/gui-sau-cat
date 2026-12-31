import * as THREE from 'three';

interface CelebrationParticle {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  rotVel: THREE.Vector3;
  life: number;
  maxLife: number;
  baseScale: number;
}

interface ActiveStrawberry {
  group: THREE.Group;
  age: number;
  duration: number;
  startPos: THREE.Vector3;
  targetPos: THREE.Vector3;
  burstTriggered: boolean;
}

export interface CaterpillarIslandSystem {
  group: THREE.Group;
  interactiveMeshes: THREE.Object3D[];
  updateLayout: (viewportAspect: number, visibleWidthAtIsland: number) => void;
  setHovered: (hovered: boolean) => void;
  triggerTapBounce: () => void;
  feedCaterpillar: () => void;
  update: (
    time: number,
    dt: number,
    scroll: number,
    pointerX: number,
    pointerY: number,
    reducedMotion: boolean
  ) => void;
  dispose: () => void;
}

/**
 * Expressive Smiling 3D Clay-Style `sâu cát` Caterpillar Sculpture on a miniature floating
 * warm-cream sand & matcha island (scroll ~0.46 - 0.65).
 * Features cute curved smile, warm rosy cheeks, glossy catchlight eyes that switch to joyful
 * squinting `^ ^` smiling eyes on happy blinks, taps, and strawberry feeding!
 */
export function createCaterpillarIsland(): CaterpillarIslandSystem {
  const group = new THREE.Group();
  const baseY = -5.25;
  group.position.set(0, baseY, 0.28);

  const islandPivot = new THREE.Group();
  group.add(islandPivot);

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const interactiveMeshes: THREE.Object3D[] = [];

  // --- Shared tactile clay/ceramic materials ---
  const sandClayMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#F5E8D3'),
    roughness: 0.65,
    metalness: 0.0,
    clearcoat: 0.18,
    clearcoatRoughness: 0.48,
  });
  const islandUndersideMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#E1C8AC'),
    roughness: 0.76,
    metalness: 0.0,
  });
  const matchaMossMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#A9C696'),
    roughness: 0.5,
    metalness: 0.0,
    clearcoat: 0.26,
    clearcoatRoughness: 0.4,
  });
  const deepMatchaMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#86AA76'),
    roughness: 0.44,
    metalness: 0.0,
    clearcoat: 0.32,
    clearcoatRoughness: 0.36,
  });
  const sageBodyMatA = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#BBD8AA'),
    roughness: 0.24,
    metalness: 0.0,
    clearcoat: 0.76,
    clearcoatRoughness: 0.16,
    sheen: 0.38,
    sheenColor: new THREE.Color('#FFF8EC'),
  });
  const sageBodyMatB = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#C9E2BA'),
    roughness: 0.24,
    metalness: 0.0,
    clearcoat: 0.76,
    clearcoatRoughness: 0.16,
    sheen: 0.38,
    sheenColor: new THREE.Color('#FFF8EC'),
  });
  const creamFeetMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#EFE8CF'),
    roughness: 0.32,
    clearcoat: 0.55,
    clearcoatRoughness: 0.22,
  });
  const eyeGlossMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#1B1622'),
    roughness: 0.04,
    metalness: 0.05,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
  });
  const catchlightMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#FFFFFF'),
  });
  const blushMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#F59BAA'),
    emissive: new THREE.Color('#F08498'),
    emissiveIntensity: 0.16,
    roughness: 0.3,
    clearcoat: 0.55,
    clearcoatRoughness: 0.22,
  });
  const smileMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#3F2D30'),
    roughness: 0.32,
  });
  const pebbleTaupeMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#D8C3AE'),
    roughness: 0.58,
    clearcoat: 0.2,
  });
  const pebbleBlushMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#ECC8C3'),
    roughness: 0.5,
    clearcoat: 0.28,
  });
  const pebbleCreamMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#F8F0E5'),
    roughness: 0.5,
    clearcoat: 0.25,
  });
  const strawberryRedMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#E33B51'),
    roughness: 0.15,
    metalness: 0.02,
    clearcoat: 0.94,
    clearcoatRoughness: 0.1,
  });
  const strawberryLeafMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#5AA152'),
    roughness: 0.34,
    clearcoat: 0.45,
    clearcoatRoughness: 0.24,
  });
  const strawberrySeedMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#FCE08B'),
    roughness: 0.28,
    emissive: new THREE.Color('#E2B548'),
    emissiveIntensity: 0.22,
  });
  const pastelStarBurstMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#CBE2BA'),
    emissive: new THREE.Color('#8FB878'),
    emissiveIntensity: 0.32,
    roughness: 0.24,
    clearcoat: 0.72,
    transparent: true,
    opacity: 1,
  });
  const sparkleMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#FCE8B4'),
    transparent: true,
    opacity: 1,
  });

  materials.push(
    sandClayMat,
    islandUndersideMat,
    matchaMossMat,
    deepMatchaMat,
    sageBodyMatA,
    sageBodyMatB,
    creamFeetMat,
    eyeGlossMat,
    catchlightMat,
    blushMat,
    smileMat,
    pebbleTaupeMat,
    pebbleBlushMat,
    pebbleCreamMat,
    strawberryRedMat,
    strawberryLeafMat,
    strawberrySeedMat,
    pastelStarBurstMat,
    sparkleMat
  );

  // --- 1. Miniature Floating Warm-Cream Sand & Matcha Island ---
  const islandProfile = [
    new THREE.Vector2(0.001, -0.78),
    new THREE.Vector2(0.32, -0.72),
    new THREE.Vector2(0.78, -0.52),
    new THREE.Vector2(1.26, -0.24),
    new THREE.Vector2(1.48, -0.02),
    new THREE.Vector2(1.44, 0.08),
  ];
  const undersideGeo = new THREE.LatheGeometry(islandProfile, 40);
  geometries.push(undersideGeo);
  const undersideMesh = new THREE.Mesh(undersideGeo, islandUndersideMat);
  undersideMesh.scale.set(1.04, 1.0, 0.84);
  islandPivot.add(undersideMesh);

  const sandTopGeo = new THREE.SphereGeometry(1.48, 36, 22, 0, Math.PI * 2, 0, Math.PI * 0.52);
  geometries.push(sandTopGeo);
  const sandTopMesh = new THREE.Mesh(sandTopGeo, sandClayMat);
  sandTopMesh.scale.set(1.05, 0.24, 0.85);
  sandTopMesh.position.y = 0.02;
  islandPivot.add(sandTopMesh);

  const mossMoundGeo = new THREE.SphereGeometry(0.55, 24, 16);
  geometries.push(mossMoundGeo);
  const mossConfigs: Array<{ pos: [number, number, number]; scale: [number, number, number]; mat: THREE.Material }> = [
    { pos: [-0.82, 0.17, -0.22], scale: [1.15, 0.36, 0.92], mat: matchaMossMat },
    { pos: [0.85, 0.15, -0.28], scale: [0.95, 0.32, 0.82], mat: matchaMossMat },
    { pos: [-0.36, 0.18, -0.54], scale: [0.92, 0.34, 0.72], mat: deepMatchaMat },
    { pos: [0.34, 0.14, 0.44], scale: [0.74, 0.22, 0.55], mat: matchaMossMat },
  ];
  for (const cfg of mossConfigs) {
    const mound = new THREE.Mesh(mossMoundGeo, cfg.mat);
    mound.position.set(...cfg.pos);
    mound.scale.set(...cfg.scale);
    islandPivot.add(mound);
  }

  const pebbleGeo = new THREE.SphereGeometry(0.11, 16, 12);
  geometries.push(pebbleGeo);
  const pebbleSpecs: Array<{ pos: [number, number, number]; scale: [number, number, number]; mat: THREE.Material }> = [
    { pos: [-0.95, 0.21, 0.34], scale: [1.1, 0.55, 0.9], mat: pebbleTaupeMat },
    { pos: [-0.74, 0.22, 0.48], scale: [0.72, 0.48, 0.72], mat: pebbleBlushMat },
    { pos: [0.88, 0.21, 0.24], scale: [1.0, 0.52, 0.82], mat: pebbleCreamMat },
    { pos: [1.05, 0.17, 0.06], scale: [0.68, 0.44, 0.65], mat: pebbleTaupeMat },
    { pos: [0.12, 0.24, 0.58], scale: [0.62, 0.4, 0.58], mat: pebbleBlushMat },
  ];
  for (const p of pebbleSpecs) {
    const mesh = new THREE.Mesh(pebbleGeo, p.mat);
    mesh.position.set(...p.pos);
    mesh.scale.set(...p.scale);
    islandPivot.add(mesh);
  }

  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0);
  leafShape.bezierCurveTo(0.08, 0.06, 0.1, 0.2, 0, 0.28);
  leafShape.bezierCurveTo(-0.1, 0.2, -0.08, 0.06, 0, 0);
  const leafGeo = new THREE.ExtrudeGeometry(leafShape, {
    depth: 0.025,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.012,
    bevelThickness: 0.012,
  });
  geometries.push(leafGeo);

  const leafSpots: Array<{ pos: [number, number, number]; rot: [number, number, number]; scale: number }> = [
    { pos: [-1.02, 0.28, -0.2], rot: [0.35, 0.5, 0.35], scale: 0.95 },
    { pos: [-0.94, 0.3, -0.28], rot: [0.2, -0.4, -0.25], scale: 0.8 },
    { pos: [0.96, 0.24, -0.35], rot: [0.3, -0.7, -0.35], scale: 0.9 },
    { pos: [0.88, 0.26, -0.42], rot: [0.15, 0.25, 0.28], scale: 0.72 },
  ];
  for (const ls of leafSpots) {
    const leaf = new THREE.Mesh(leafGeo, deepMatchaMat);
    leaf.position.set(...ls.pos);
    leaf.rotation.set(...ls.rot);
    leaf.scale.setScalar(ls.scale);
    islandPivot.add(leaf);
  }

  // --- 2. Expressive Smiling 3D Clay-Style `sâu cát` Caterpillar ---
  const caterpillarGroup = new THREE.Group();
  caterpillarGroup.position.set(-0.04, 0.34, 0.06);
  islandPivot.add(caterpillarGroup);

  const segGeo = new THREE.SphereGeometry(1, 28, 22);
  geometries.push(segGeo);

  interface SegmentSpec {
    basePos: THREE.Vector3;
    radius: number;
    mesh: THREE.Group;
  }
  const segmentDefs: Array<{ pos: [number, number, number]; r: number }> = [
    { pos: [0.56, 0.35, 0.16], r: 0.345 }, // Head
    { pos: [0.24, 0.22, 0.07], r: 0.27 },
    { pos: [-0.04, 0.27, -0.02], r: 0.265 },
    { pos: [-0.31, 0.21, -0.06], r: 0.245 },
    { pos: [-0.55, 0.16, -0.02], r: 0.215 },
    { pos: [-0.74, 0.14, 0.05], r: 0.165 },
  ];

  const segments: SegmentSpec[] = [];
  const footGeo = new THREE.SphereGeometry(0.068, 14, 12);
  geometries.push(footGeo);

  for (let i = 0; i < segmentDefs.length; i++) {
    const def = segmentDefs[i];
    const segHolder = new THREE.Group();
    segHolder.position.set(...def.pos);

    const sphere = new THREE.Mesh(segGeo, i % 2 === 0 ? sageBodyMatA : sageBodyMatB);
    sphere.scale.set(def.r * 1.04, def.r * 0.96, def.r * 1.0);
    segHolder.add(sphere);

    if (i >= 1 && i <= 4) {
      const footL = new THREE.Mesh(footGeo, creamFeetMat);
      footL.position.set(0, -def.r * 0.78, def.r * 0.45);
      footL.scale.set(1.0, 0.78, 1.0);
      segHolder.add(footL);

      const footR = new THREE.Mesh(footGeo, creamFeetMat);
      footR.position.set(0, -def.r * 0.78, -def.r * 0.45);
      footR.scale.set(1.0, 0.78, 1.0);
      segHolder.add(footR);
    }

    caterpillarGroup.add(segHolder);
    segments.push({
      basePos: new THREE.Vector3(...def.pos),
      radius: def.r,
      mesh: segHolder,
    });
  }

  // --- Expressive Head Facial Features (Open Glossy Eyes + Joyful `^ ^` Squinting Smiling Eyes!) ---
  const headGroup = segments[0].mesh;
  headGroup.rotation.y = 0.4;

  const openEyesGroup = new THREE.Group();
  const happySquintEyesGroup = new THREE.Group();
  happySquintEyesGroup.visible = false;
  headGroup.add(openEyesGroup);
  headGroup.add(happySquintEyesGroup);

  const eyeGeo = new THREE.SphereGeometry(0.065, 18, 14);
  const catchBigGeo = new THREE.SphereGeometry(0.022, 10, 8);
  const catchSmallGeo = new THREE.SphereGeometry(0.011, 10, 8);
  geometries.push(eyeGeo, catchBigGeo, catchSmallGeo);

  const blushCheeks: THREE.Mesh[] = [];

  for (const side of [-1, 1]) {
    // Glossy sparkling open eye
    const eyePivot = new THREE.Group();
    eyePivot.position.set(side * 0.138, 0.048, 0.288);
    const eyeBall = new THREE.Mesh(eyeGeo, eyeGlossMat);
    eyeBall.scale.set(0.95, 1.08, 0.78);
    eyePivot.add(eyeBall);

    const catchBig = new THREE.Mesh(catchBigGeo, catchlightMat);
    catchBig.position.set(0.02, 0.026, 0.046);
    eyePivot.add(catchBig);

    const catchSmall = new THREE.Mesh(catchSmallGeo, catchlightMat);
    catchSmall.position.set(-0.018, -0.018, 0.048);
    eyePivot.add(catchSmall);
    openEyesGroup.add(eyePivot);

    // Joyful squinting `^ ^` smiling eye arc!
    const squintCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(side * 0.138 - 0.056, 0.032, 0.305),
      new THREE.Vector3(side * 0.138, 0.095, 0.326),
      new THREE.Vector3(side * 0.138 + 0.056, 0.032, 0.305)
    );
    const squintGeo = new THREE.TubeGeometry(squintCurve, 14, 0.016, 8, false);
    geometries.push(squintGeo);
    const squintMesh = new THREE.Mesh(squintGeo, smileMat);
    happySquintEyesGroup.add(squintMesh);

    // Plump rosy pastel-strawberry blush cheek
    const blush = new THREE.Mesh(eyeGeo, blushMat);
    blush.position.set(side * 0.212, -0.036, 0.246);
    blush.scale.set(1.12, 0.68, 0.48);
    headGroup.add(blush);
    blushCheeks.push(blush);
  }

  // Cheerful curved happy smile
  const smileCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-0.082, -0.028, 0.32),
    new THREE.Vector3(0.0, -0.106, 0.342),
    new THREE.Vector3(0.082, -0.028, 0.32)
  );
  const smileGeo = new THREE.TubeGeometry(smileCurve, 18, 0.015, 8, false);
  geometries.push(smileGeo);
  const smileMesh = new THREE.Mesh(smileGeo, smileMat);
  headGroup.add(smileMesh);

  // Curved antennae with glossy blush tips
  const antennaePivots: THREE.Group[] = [];
  const tipGeo = new THREE.SphereGeometry(0.05, 16, 12);
  geometries.push(tipGeo);

  for (const side of [-1, 1]) {
    const antPivot = new THREE.Group();
    antPivot.position.set(side * 0.11, 0.275, 0.06);

    const antCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(side * 0.06, 0.15, 0.05),
      new THREE.Vector3(side * 0.15, 0.25, 0.11),
    ]);
    const antGeo = new THREE.TubeGeometry(antCurve, 14, 0.018, 8, false);
    geometries.push(antGeo);
    const antMesh = new THREE.Mesh(antGeo, creamFeetMat);
    antPivot.add(antMesh);

    const tip = new THREE.Mesh(tipGeo, blushMat);
    tip.position.set(side * 0.15, 0.255, 0.115);
    antPivot.add(tip);

    headGroup.add(antPivot);
    antennaePivots.push(antPivot);
  }

  // Unified generous invisible raycast hit sphere
  const hitGeo = new THREE.SphereGeometry(1.55, 16, 12);
  const hitMat = new THREE.MeshBasicMaterial({
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  geometries.push(hitGeo);
  materials.push(hitMat);
  const hitMesh = new THREE.Mesh(hitGeo, hitMat);
  hitMesh.position.set(0, 0.32, 0.05);
  hitMesh.scale.set(1.1, 0.78, 0.92);
  hitMesh.userData = { interactiveType: 'caterpillar' };
  islandPivot.add(hitMesh);
  interactiveMeshes.push(hitMesh);

  // --- 3. Reusable 3D Glossy Red Strawberry Prototype Builder ---
  const berryProfile = [
    new THREE.Vector2(0.001, -0.24),
    new THREE.Vector2(0.095, -0.19),
    new THREE.Vector2(0.175, -0.07),
    new THREE.Vector2(0.215, 0.07),
    new THREE.Vector2(0.175, 0.19),
    new THREE.Vector2(0.085, 0.235),
    new THREE.Vector2(0.001, 0.24),
  ];
  const berryBodyGeo = new THREE.LatheGeometry(berryProfile, 26);
  const seedGeo = new THREE.SphereGeometry(0.015, 8, 6);
  const stemCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(0, 0.22, 0),
    new THREE.Vector3(0.02, 0.31, 0.01),
    new THREE.Vector3(0.06, 0.35, 0.02)
  );
  const stemGeo = new THREE.TubeGeometry(stemCurve, 8, 0.016, 6, false);
  geometries.push(berryBodyGeo, seedGeo, stemGeo);

  const starShape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 0.115 : 0.055;
    const ang = (i / 10) * Math.PI * 2 - Math.PI * 0.5;
    const x = Math.cos(ang) * r;
    const y = Math.sin(ang) * r;
    if (i === 0) starShape.moveTo(x, y);
    else starShape.lineTo(x, y);
  }
  starShape.closePath();
  const clayStarGeo = new THREE.ExtrudeGeometry(starShape, {
    depth: 0.036,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.015,
    bevelThickness: 0.015,
  });
  clayStarGeo.center();
  const sparkleGeo = new THREE.OctahedronGeometry(0.065, 0);
  geometries.push(clayStarGeo, sparkleGeo);

  function buildStrawberryMesh(): THREE.Group {
    const berryGroup = new THREE.Group();
    const body = new THREE.Mesh(berryBodyGeo, strawberryRedMat);
    berryGroup.add(body);

    const seedRings = [
      { y: -0.11, r: 0.145, count: 6 },
      { y: 0.01, r: 0.205, count: 9 },
      { y: 0.12, r: 0.202, count: 8 },
    ];
    for (const ring of seedRings) {
      for (let k = 0; k < ring.count; k++) {
        const ang = (k / ring.count) * Math.PI * 2 + ring.y * 5.0;
        const seed = new THREE.Mesh(seedGeo, strawberrySeedMat);
        seed.position.set(Math.cos(ang) * ring.r, ring.y, Math.sin(ang) * ring.r);
        seed.scale.set(0.85, 1.35, 0.7);
        seed.lookAt(Math.cos(ang) * (ring.r + 1), ring.y, Math.sin(ang) * (ring.r + 1));
        berryGroup.add(seed);
      }
    }

    for (let k = 0; k < 6; k++) {
      const ang = (k / 6) * Math.PI * 2;
      const calyxLeaf = new THREE.Mesh(leafGeo, strawberryLeafMat);
      calyxLeaf.position.set(0, 0.225, 0);
      calyxLeaf.rotation.set(Math.PI * 0.44, ang, 0);
      calyxLeaf.scale.set(0.68, 0.65, 0.68);
      berryGroup.add(calyxLeaf);
    }

    const stem = new THREE.Mesh(stemGeo, strawberryLeafMat);
    berryGroup.add(stem);
    return berryGroup;
  }

  const activeStrawberries: ActiveStrawberry[] = [];
  const celebrationParticles: CelebrationParticle[] = [];
  let wiggleTimeLeft = 0;
  let happySquintTimeLeft = 0;
  let tapBounce = 0;
  let isHovered = false;
  let hoverBlend = 0;
  let currentScale = 1.0;
  let layoutOffsetX = 0;

  function spawnCelebrationBurst(origin: THREE.Vector3, count = 20): void {
    for (let i = 0; i < count; i++) {
      const mod = i % 5;
      const isMiniBerry = mod === 0;
      const isStar = mod === 1 || mod === 3;
      const mat = isStar ? pastelStarBurstMat.clone() : sparkleMat.clone();
      const mesh: THREE.Mesh = isMiniBerry
        ? new THREE.Mesh(berryBodyGeo, strawberryRedMat.clone())
        : new THREE.Mesh(isStar ? clayStarGeo : sparkleGeo, mat);
      if (isMiniBerry) {
        (mesh.material as THREE.MeshPhysicalMaterial).transparent = true;
      }
      mesh.position.copy(origin).add(
        new THREE.Vector3(
          (Math.random() - 0.5) * 0.6,
          0.16 + Math.random() * 0.26,
          (Math.random() - 0.5) * 0.48
        )
      );
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      const speed = 0.68 + Math.random() * 0.92;
      const vel = new THREE.Vector3(
        Math.cos(angle) * speed,
        1.25 + Math.random() * 1.25,
        Math.sin(angle) * speed * 0.65
      );
      const rotVel = new THREE.Vector3(
        (Math.random() - 0.5) * 4.2,
        (Math.random() - 0.5) * 5.2,
        (Math.random() - 0.5) * 4.2
      );
      const baseScale = isMiniBerry
        ? 0.24 + Math.random() * 0.1
        : isStar
          ? 0.72 + Math.random() * 0.42
          : 0.54 + Math.random() * 0.48;
      mesh.scale.setScalar(baseScale);
      islandPivot.add(mesh);

      celebrationParticles.push({
        mesh,
        vel,
        rotVel,
        life: 0,
        maxLife: 1.4 + Math.random() * 0.7,
        baseScale,
      });
    }
  }

  function feedCaterpillar(): void {
    while (activeStrawberries.length >= 3) {
      const oldest = activeStrawberries.shift();
      if (oldest) islandPivot.remove(oldest.group);
    }

    const berry = buildStrawberryMesh();
    const startPos = new THREE.Vector3(0.75 + (Math.random() - 0.5) * 0.25, 2.75, 0.35);
    const targetPos = new THREE.Vector3(0.78, 0.56, 0.44);
    berry.position.copy(startPos);
    berry.scale.setScalar(0.98);
    islandPivot.add(berry);

    activeStrawberries.push({
      group: berry,
      age: 0,
      duration: 1.65,
      startPos,
      targetPos,
      burstTriggered: false,
    });

    // Immediate excited happy bounce + joyful squinting `^ ^` eyes!
    wiggleTimeLeft = Math.max(wiggleTimeLeft, 3.2);
    happySquintTimeLeft = Math.max(happySquintTimeLeft, 3.0);
    tapBounce = 1.0;
  }

  function triggerTapBounce(): void {
    tapBounce = 1.0;
    wiggleTimeLeft = Math.max(wiggleTimeLeft, 1.8);
    happySquintTimeLeft = Math.max(happySquintTimeLeft, 1.8);
    spawnCelebrationBurst(new THREE.Vector3(0.28, 0.74, 0.2), 18);
  }

  function setHovered(hovered: boolean): void {
    isHovered = hovered;
  }

  function updateLayout(viewportAspect: number, visibleWidthAtIsland: number): void {
    const mobileBlend = THREE.MathUtils.clamp((1.05 - viewportAspect) / 0.55, 0, 1);
    const islandRawWidth = 3.15;
    const targetWidth = visibleWidthAtIsland * (mobileBlend > 0.5 ? 0.76 : 0.42);
    currentScale = THREE.MathUtils.clamp(targetWidth / islandRawWidth, 0.65, 1.15);
    // Gently nest slightly left on desktop so the 3D Strawberry Matcha Cup floats harmoniously beside it
    layoutOffsetX = THREE.MathUtils.lerp(-0.55, -0.05, mobileBlend);
  }

  function update(
    time: number,
    dt: number,
    scroll: number,
    pointerX: number,
    pointerY: number,
    reducedMotion: boolean
  ): void {
    const visIn = THREE.MathUtils.smoothstep(scroll, 0.39, 0.48);
    const visOut = 1.0 - THREE.MathUtils.smoothstep(scroll, 0.63, 0.72);
    const vis = visIn * visOut;

    group.visible = vis > 0.005;
    if (!group.visible) return;

    const motion = reducedMotion ? 0.18 : 1.0;
    const damp = 1 - Math.exp(-dt * 8.0);
    hoverBlend = THREE.MathUtils.lerp(hoverBlend, isHovered ? 1 : 0, damp);
    tapBounce = Math.max(0, tapBounce - dt * 2.2);

    if (wiggleTimeLeft > 0) wiggleTimeLeft = Math.max(0, wiggleTimeLeft - dt);
    if (happySquintTimeLeft > 0) happySquintTimeLeft = Math.max(0, happySquintTimeLeft - dt);

    // Periodic cute joyful `^ ^` smile-squint every ~5.5s, OR continuously while eating/bouncing!
    const periodicHappySquint = !reducedMotion && time % 5.5 > 4.45;
    const showSquintEyes = happySquintTimeLeft > 0.02 || periodicHappySquint;
    openEyesGroup.visible = !showSquintEyes;
    happySquintEyesGroup.visible = showSquintEyes;

    // Make rosy cheeks puff slightly brighter when squinting happily!
    const cheekBoost = showSquintEyes ? 1.14 : 1.0;
    for (const c of blushCheeks) {
      c.scale.set(1.12 * cheekBoost, 0.68 * cheekBoost, 0.48);
    }

    const floatY = Math.sin(time * 1.15) * 0.1 * motion;
    const extraHappyHop = Math.abs(Math.sin(tapBounce * Math.PI * 2.0)) * 0.18 * tapBounce;
    group.position.x = THREE.MathUtils.lerp(group.position.x, layoutOffsetX, damp);
    group.position.y = baseY + floatY + extraHappyHop;
    const s = currentScale * (0.82 + 0.18 * vis) * (1.0 + hoverBlend * 0.038);
    group.scale.setScalar(s);

    const targetRotY = -0.16 + pointerX * 0.24 * motion + Math.sin(time * 0.45) * 0.06 * motion;
    const targetRotX = 0.08 - pointerY * 0.12 * motion;
    islandPivot.rotation.y = THREE.MathUtils.lerp(islandPivot.rotation.y, targetRotY, damp);
    islandPivot.rotation.x = THREE.MathUtils.lerp(islandPivot.rotation.x, targetRotX, damp);

    const joyAmp = THREE.MathUtils.clamp(wiggleTimeLeft / 1.2, 0, 1);
    const bounceAmp = Math.sin(tapBounce * Math.PI);

    for (let i = 0; i < segments.length; i++) {
      const seg = segments[i];
      const phase = time * (joyAmp > 0.02 ? 10.2 : 2.3) - i * 0.72;
      const idleBreath = Math.sin(time * 2.1 - i * 0.45) * 0.015 * motion;

      const waveY =
        Math.sin(phase) * (0.018 * motion + joyAmp * 0.11) + bounceAmp * 0.1 * (1 - i * 0.12);
      const waveZ = Math.cos(phase) * (joyAmp * 0.082);

      seg.mesh.position.set(seg.basePos.x, seg.basePos.y + waveY, seg.basePos.z + waveZ);

      const stretch =
        1.0 + idleBreath + Math.sin(phase + 0.6) * joyAmp * 0.15 + bounceAmp * 0.13;
      const squash = 1.0 / Math.sqrt(Math.max(0.72, stretch));
      seg.mesh.scale.set(squash, stretch, squash);
    }

    headGroup.rotation.y = 0.4 + pointerX * 0.22 * motion + Math.sin(time * 7.2) * joyAmp * 0.2;
    headGroup.rotation.z = Math.sin(time * 8.6) * joyAmp * 0.16;
    for (let a = 0; a < antennaePivots.length; a++) {
      const sign = a === 0 ? -1 : 1;
      antennaePivots[a].rotation.z =
        Math.sin(time * (3.2 + joyAmp * 8.0) + a * 1.4) * (0.08 * motion + joyAmp * 0.28) * sign;
    }

    // Animate falling strawberries
    for (let i = activeStrawberries.length - 1; i >= 0; i--) {
      const st = activeStrawberries[i];
      st.age += dt;
      const t = st.age / st.duration;

      if (t < 0.46) {
        const p = t / 0.46;
        const ease = p * p;
        st.group.position.lerpVectors(st.startPos, st.targetPos, ease);
        st.group.position.y += Math.sin(p * Math.PI) * 0.35;
        st.group.rotation.z = p * 0.55;
        st.group.rotation.y = p * 2.4;
      } else if (t < 0.72) {
        if (!st.burstTriggered) {
          st.burstTriggered = true;
          wiggleTimeLeft = Math.max(wiggleTimeLeft, 2.8);
          happySquintTimeLeft = Math.max(happySquintTimeLeft, 2.6);
          tapBounce = 0.85;
          spawnCelebrationBurst(st.targetPos, 24);
        }
        const p = (t - 0.46) / 0.26;
        const hop = Math.abs(Math.sin(p * Math.PI * 2.0)) * 0.18 * (1 - p);
        st.group.position.set(st.targetPos.x, st.targetPos.y + hop, st.targetPos.z);
        st.group.rotation.y += dt * 4.2;
        const wobble = 1.0 + Math.sin(p * Math.PI * 4.0) * 0.12;
        st.group.scale.set(0.98 * wobble, 0.98 / wobble, 0.98 * wobble);
      } else if (t < 1.0) {
        const p = (t - 0.72) / 0.28;
        const sVal = Math.max(0.001, (1 - p * p) * 0.98);
        st.group.scale.setScalar(sVal);
        st.group.position.x = THREE.MathUtils.lerp(st.targetPos.x, 0.58, p);
        st.group.position.y = THREE.MathUtils.lerp(st.targetPos.y, 0.64, p);
      } else {
        islandPivot.remove(st.group);
        activeStrawberries.splice(i, 1);
      }
    }

    // Animate 3D pastel stars, mini strawberries & champagne sparkles
    for (let i = celebrationParticles.length - 1; i >= 0; i--) {
      const cp = celebrationParticles[i];
      cp.life += dt;
      if (cp.life >= cp.maxLife) {
        islandPivot.remove(cp.mesh);
        (cp.mesh.material as THREE.Material).dispose();
        celebrationParticles.splice(i, 1);
        continue;
      }

      const norm = cp.life / cp.maxLife;
      cp.vel.y -= 1.2 * dt;
      cp.vel.multiplyScalar(1 - dt * 0.88);
      cp.mesh.position.addScaledVector(cp.vel, dt);
      cp.mesh.rotation.x += cp.rotVel.x * dt;
      cp.mesh.rotation.y += cp.rotVel.y * dt;
      cp.mesh.rotation.z += cp.rotVel.z * dt;

      const fade = norm < 0.2 ? norm / 0.2 : 1.0 - (norm - 0.2) / 0.8;
      cp.mesh.scale.setScalar(Math.max(0.001, cp.baseScale * (0.65 + 0.55 * fade)));
      (cp.mesh.material as THREE.Material & { opacity: number }).opacity = fade;
    }
  }

  function dispose(): void {
    for (const cp of celebrationParticles) {
      islandPivot.remove(cp.mesh);
      (cp.mesh.material as THREE.Material).dispose();
    }
    celebrationParticles.length = 0;

    for (const st of activeStrawberries) {
      islandPivot.remove(st.group);
    }
    activeStrawberries.length = 0;

    for (const g of geometries) g.dispose();
    for (const m of materials) m.dispose();
  }

  return {
    group,
    interactiveMeshes,
    updateLayout,
    setHovered,
    triggerTapBounce,
    feedCaterpillar,
    update,
    dispose,
  };
}
