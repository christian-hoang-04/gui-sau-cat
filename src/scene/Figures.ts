import * as THREE from 'three';
import { createSoftGlowTexture } from './shaders';

export type SculptedFigureKind = 'matchaCup' | 'sunCharm' | 'moonCharm' | 'envelopeCharm';

interface BurstMote {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  rotVel: THREE.Vector3;
  age: number;
  maxAge: number;
  baseScale: number;
}

interface MidnightCharm {
  mesh: THREE.Mesh;
  baseX: number;
  baseY: number;
  baseZ: number;
  phase: number;
  scale: number;
  spinSpeed: number;
}

export interface SculptedFiguresSystem {
  group: THREE.Group;
  interactiveMeshes: THREE.Object3D[];
  updateLayout: (viewportAspect: number, visibleWidth: number) => void;
  setHoveredFigure: (kind: SculptedFigureKind | null) => void;
  triggerFigureTap: (kind: SculptedFigureKind) => void;
  cheerMatchaCup: () => void;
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
 * Adorable Sculpted 3D Keepsake Figures across the scroll journey:
 * 1. Smiling Golden 3D Sun Charm (Opening & sunlit gallery 0.00 - 0.44)
 * 2. Sculpted 3D Strawberry Matcha Latte Cup (Near caterpillar & late gallery 0.40 - 0.65, interactive!)
 * 3. Floating Blush Keepsake Envelope with Glossy 3D Rose Wax Seal (Letter chapter 0.66 - 0.86)
 * 4. Glowing Smiling 3D Crescent Moon + Plump Pastel Clay Stars & Hearts (Midnight sky 0.68 - 1.00)
 */
export function createSculptedFigures(): SculptedFiguresSystem {
  const group = new THREE.Group();
  const interactiveMeshes: THREE.Object3D[] = [];
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const glowTex = createSoftGlowTexture(128);
  textures.push(glowTex);

  // --- Shared Clay & Glass Materials ---
  const darkEyeMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#231A22'),
    roughness: 0.06,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
  });
  const whiteCatchMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#FFFFFF') });
  const rosyBlushMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#F598A8'),
    emissive: new THREE.Color('#ED7B90'),
    emissiveIntensity: 0.18,
    roughness: 0.3,
    clearcoat: 0.55,
  });
  const smileCocoaMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#473032'),
    roughness: 0.34,
  });

  // Heart & Star shared geometries for bursts and midnight charms
  const heartShape = new THREE.Shape();
  heartShape.moveTo(0, -0.1);
  heartShape.bezierCurveTo(0.1, -0.01, 0.145, 0.08, 0.072, 0.125);
  heartShape.bezierCurveTo(0.028, 0.145, 0.0, 0.1, 0, 0.072);
  heartShape.bezierCurveTo(0, 0.1, -0.028, 0.145, -0.072, 0.125);
  heartShape.bezierCurveTo(-0.145, 0.08, -0.1, -0.01, 0, -0.1);
  const heartGeo = new THREE.ExtrudeGeometry(heartShape, {
    depth: 0.05,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.02,
    bevelThickness: 0.02,
  });
  heartGeo.center();

  const starShape = new THREE.Shape();
  const starPts = 5;
  for (let i = 0; i < starPts * 2; i++) {
    const r = i % 2 === 0 ? 0.15 : 0.072;
    const ang = (i / (starPts * 2)) * Math.PI * 2 - Math.PI * 0.5;
    const x = Math.cos(ang) * r;
    const y = Math.sin(ang) * r;
    if (i === 0) starShape.moveTo(x, y);
    else starShape.lineTo(x, y);
  }
  starShape.closePath();
  const clayStarGeo = new THREE.ExtrudeGeometry(starShape, {
    depth: 0.045,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.024,
    bevelThickness: 0.024,
  });
  clayStarGeo.center();

  const sparkleGeo = new THREE.OctahedronGeometry(0.055, 0);
  const eyeSphereGeo = new THREE.SphereGeometry(0.042, 16, 12);
  const catchDotGeo = new THREE.SphereGeometry(0.014, 10, 8);
  geometries.push(heartGeo, clayStarGeo, sparkleGeo, eyeSphereGeo, catchDotGeo);

  materials.push(darkEyeMat, whiteCatchMat, rosyBlushMat, smileCocoaMat);

  // ============================================================================
  // 1. SMILING GOLDEN 3D SUN CHARM (Opening & sunlit gallery: 0.00 - 0.44)
  // ============================================================================
  const sunGroup = new THREE.Group();
  const sunBaseY = 12.65;
  sunGroup.position.set(1.85, sunBaseY, -1.2);
  group.add(sunGroup);

  const sunPivot = new THREE.Group();
  sunGroup.add(sunPivot);

  const sunGoldMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#FAD277'),
    emissive: new THREE.Color('#F3B84E'),
    emissiveIntensity: 0.34,
    roughness: 0.25,
    clearcoat: 0.72,
    clearcoatRoughness: 0.2,
  });
  const sunRayMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#FCE09A'),
    emissive: new THREE.Color('#F5C368'),
    emissiveIntensity: 0.26,
    roughness: 0.28,
    clearcoat: 0.65,
  });
  const sunHaloMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: new THREE.Color('#FFE5A8'),
    transparent: true,
    opacity: 0.55,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  materials.push(sunGoldMat, sunRayMat, sunHaloMat);

  const sunCoreGeo = new THREE.SphereGeometry(0.46, 32, 24);
  const sunRayGeo = new THREE.CapsuleGeometry(0.075, 0.12, 8, 12);
  geometries.push(sunCoreGeo, sunRayGeo);

  const sunCore = new THREE.Mesh(sunCoreGeo, sunGoldMat);
  sunCore.scale.set(1.0, 1.0, 0.62);
  sunPivot.add(sunCore);

  const raysRing = new THREE.Group();
  sunPivot.add(raysRing);
  const rayCount = 10;
  for (let i = 0; i < rayCount; i++) {
    const ang = (i / rayCount) * Math.PI * 2;
    const ray = new THREE.Mesh(sunRayGeo, sunRayMat);
    ray.position.set(Math.cos(ang) * 0.62, Math.sin(ang) * 0.62, 0);
    ray.rotation.z = ang - Math.PI * 0.5;
    raysRing.add(ray);
  }

  // Adorable smiling sun face
  for (const side of [-1, 1]) {
    const eyeArcCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(side * 0.145 - 0.048, 0.04, 0.285),
      new THREE.Vector3(side * 0.145, 0.092, 0.305),
      new THREE.Vector3(side * 0.145 + 0.048, 0.04, 0.285)
    );
    const eyeArcGeo = new THREE.TubeGeometry(eyeArcCurve, 12, 0.015, 8, false);
    geometries.push(eyeArcGeo);
    sunPivot.add(new THREE.Mesh(eyeArcGeo, smileCocoaMat));

    const cheek = new THREE.Mesh(eyeSphereGeo, rosyBlushMat);
    cheek.position.set(side * 0.22, -0.025, 0.265);
    cheek.scale.set(1.45, 0.85, 0.45);
    sunPivot.add(cheek);
  }
  const sunSmileCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-0.088, -0.042, 0.288),
    new THREE.Vector3(0.0, -0.118, 0.312),
    new THREE.Vector3(0.088, -0.042, 0.288)
  );
  const sunSmileGeo = new THREE.TubeGeometry(sunSmileCurve, 16, 0.016, 8, false);
  geometries.push(sunSmileGeo);
  sunPivot.add(new THREE.Mesh(sunSmileGeo, smileCocoaMat));

  const sunHalo = new THREE.Sprite(sunHaloMat);
  sunHalo.position.z = -0.15;
  sunHalo.scale.set(2.5, 2.5, 1);
  sunPivot.add(sunHalo);

  const sunHitGeo = new THREE.SphereGeometry(0.85, 14, 12);
  const hitInvisibleMat = new THREE.MeshBasicMaterial({
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  geometries.push(sunHitGeo);
  materials.push(hitInvisibleMat);
  const sunHit = new THREE.Mesh(sunHitGeo, hitInvisibleMat);
  sunHit.userData = { interactiveType: 'figure', figureKind: 'sunCharm' };
  sunPivot.add(sunHit);
  interactiveMeshes.push(sunHit);

  // ============================================================================
  // 2. SCULPTED 3D STRAWBERRY MATCHA LATTE CUP (Caterpillar / Hero stage)
  // ============================================================================
  const cupGroup = new THREE.Group();
  const cupBaseY = -4.95;
  cupGroup.position.set(1.95, cupBaseY, 0.42);
  group.add(cupGroup);

  const cupPivot = new THREE.Group();
  cupGroup.add(cupPivot);

  const cupGlassMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#FFFFFF'),
    roughness: 0.08,
    metalness: 0.0,
    transparent: true,
    opacity: 0.42,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const strawberryPureeMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#EF6E86'),
    emissive: new THREE.Color('#D94E6A'),
    emissiveIntensity: 0.14,
    roughness: 0.28,
    clearcoat: 0.65,
  });
  const milkLayerMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#FCF5EA'),
    roughness: 0.34,
    clearcoat: 0.48,
  });
  const matchaLayerMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#7FAA6D'),
    emissive: new THREE.Color('#5C874D'),
    emissiveIntensity: 0.1,
    roughness: 0.3,
    clearcoat: 0.52,
  });
  const iceCubeMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#F7FBFF'),
    roughness: 0.08,
    transparent: true,
    opacity: 0.62,
    clearcoat: 1.0,
  });
  const strawMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#F9D6DC'),
    roughness: 0.26,
    clearcoat: 0.65,
  });
  const rimBerryMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#E33B51'),
    roughness: 0.16,
    clearcoat: 0.92,
  });
  const rimLeafMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#599E52'),
    roughness: 0.36,
    clearcoat: 0.42,
  });
  const seedGoldMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#FCE08B'),
    roughness: 0.3,
  });

  materials.push(
    cupGlassMat,
    strawberryPureeMat,
    milkLayerMat,
    matchaLayerMat,
    iceCubeMat,
    strawMat,
    rimBerryMat,
    rimLeafMat,
    seedGoldMat
  );

  // Inner layered drink cylinders (tapered to hug the glossy iced cup)
  const pureeGeo = new THREE.CylinderGeometry(0.325, 0.275, 0.34, 28);
  const milkGeo = new THREE.CylinderGeometry(0.365, 0.325, 0.34, 28);
  const matchaGeo = new THREE.CylinderGeometry(0.398, 0.365, 0.3, 28);
  const foamCapGeo = new THREE.SphereGeometry(0.395, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.5);
  geometries.push(pureeGeo, milkGeo, matchaGeo, foamCapGeo);

  const pureeMesh = new THREE.Mesh(pureeGeo, strawberryPureeMat);
  pureeMesh.position.y = -0.35;
  cupPivot.add(pureeMesh);

  const milkMesh = new THREE.Mesh(milkGeo, milkLayerMat);
  milkMesh.position.y = -0.01;
  cupPivot.add(milkMesh);

  const matchaMesh = new THREE.Mesh(matchaGeo, matchaLayerMat);
  matchaMesh.position.y = 0.31;
  cupPivot.add(matchaMesh);

  const foamCap = new THREE.Mesh(foamCapGeo, matchaLayerMat);
  foamCap.position.y = 0.455;
  foamCap.scale.set(1.0, 0.2, 1.0);
  cupPivot.add(foamCap);

  // Glossy translucent ice cubes floating in top matcha layer
  const iceGeo = new THREE.BoxGeometry(0.16, 0.16, 0.16);
  geometries.push(iceGeo);
  const iceSpecs: Array<{ pos: [number, number, number]; rot: [number, number, number] }> = [
    { pos: [-0.14, 0.44, 0.08], rot: [0.35, 0.5, 0.25] },
    { pos: [0.13, 0.46, -0.05], rot: [-0.28, 0.9, 0.4] },
    { pos: [0.02, 0.43, 0.16], rot: [0.5, 0.2, -0.3] },
  ];
  for (const ic of iceSpecs) {
    const cube = new THREE.Mesh(iceGeo, iceCubeMat);
    cube.position.set(...ic.pos);
    cube.rotation.set(...ic.rot);
    cupPivot.add(cube);
  }

  // Outer glossy translucent iced cup + rolled rim
  const cupProfile = [
    new THREE.Vector2(0.001, -0.56),
    new THREE.Vector2(0.28, -0.56),
    new THREE.Vector2(0.305, -0.52),
    new THREE.Vector2(0.435, 0.54),
    new THREE.Vector2(0.465, 0.57),
    new THREE.Vector2(0.425, 0.585),
  ];
  const cupWallGeo = new THREE.LatheGeometry(cupProfile, 32);
  const cupRimTorusGeo = new THREE.TorusGeometry(0.445, 0.022, 10, 32);
  cupRimTorusGeo.rotateX(Math.PI * 0.5);
  geometries.push(cupWallGeo, cupRimTorusGeo);

  const cupWall = new THREE.Mesh(cupWallGeo, cupGlassMat);
  cupWall.renderOrder = 3;
  cupPivot.add(cupWall);

  const cupRim = new THREE.Mesh(cupRimTorusGeo, cupGlassMat);
  cupRim.position.y = 0.56;
  cupPivot.add(cupRim);

  // Cute curved pastel straw
  const strawCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.06, -0.25, 0.02),
    new THREE.Vector3(-0.02, 0.62, 0.03),
    new THREE.Vector3(0.04, 0.88, 0.04),
    new THREE.Vector3(0.24, 1.02, 0.06),
  ]);
  const strawGeo = new THREE.TubeGeometry(strawCurve, 22, 0.036, 12, false);
  geometries.push(strawGeo);
  cupPivot.add(new THREE.Mesh(strawGeo, strawMat));

  // Tiny glossy 3D red strawberry perched on the rim!
  const miniBerryGroup = new THREE.Group();
  miniBerryGroup.position.set(0.38, 0.58, 0.16);
  miniBerryGroup.rotation.z = -0.35;
  const miniBerryProfile = [
    new THREE.Vector2(0.001, -0.14),
    new THREE.Vector2(0.065, -0.1),
    new THREE.Vector2(0.118, 0.02),
    new THREE.Vector2(0.105, 0.11),
    new THREE.Vector2(0.001, 0.14),
  ];
  const miniBerryGeo = new THREE.LatheGeometry(miniBerryProfile, 18);
  const miniSeedGeo = new THREE.SphereGeometry(0.01, 6, 6);
  const miniCalyxGeo = new THREE.ConeGeometry(0.085, 0.06, 6);
  geometries.push(miniBerryGeo, miniSeedGeo, miniCalyxGeo);

  miniBerryGroup.add(new THREE.Mesh(miniBerryGeo, rimBerryMat));
  const miniCalyx = new THREE.Mesh(miniCalyxGeo, rimLeafMat);
  miniCalyx.position.y = 0.14;
  miniCalyx.rotation.x = Math.PI;
  miniBerryGroup.add(miniCalyx);

  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    const sd = new THREE.Mesh(miniSeedGeo, seedGoldMat);
    sd.position.set(Math.cos(a) * 0.11, (k % 2) * 0.05 - 0.02, Math.sin(a) * 0.11);
    miniBerryGroup.add(sd);
  }
  cupPivot.add(miniBerryGroup);

  // Cute tiny smiling kawaii face on the creamy milk center band!
  for (const side of [-1, 1]) {
    const cupEye = new THREE.Mesh(eyeSphereGeo, darkEyeMat);
    cupEye.position.set(side * 0.115, 0.02, 0.375);
    cupEye.scale.set(0.68, 0.78, 0.55);
    cupPivot.add(cupEye);

    const cupCatch = new THREE.Mesh(catchDotGeo, whiteCatchMat);
    cupCatch.position.set(side * 0.115 + 0.01, 0.032, 0.398);
    cupPivot.add(cupCatch);

    const cupBlush = new THREE.Mesh(eyeSphereGeo, rosyBlushMat);
    cupBlush.position.set(side * 0.18, -0.025, 0.355);
    cupBlush.scale.set(0.95, 0.52, 0.35);
    cupPivot.add(cupBlush);
  }
  const cupSmileCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-0.052, -0.022, 0.378),
    new THREE.Vector3(0, -0.068, 0.392),
    new THREE.Vector3(0.052, -0.022, 0.378)
  );
  const cupSmileGeo = new THREE.TubeGeometry(cupSmileCurve, 12, 0.011, 8, false);
  geometries.push(cupSmileGeo);
  cupPivot.add(new THREE.Mesh(cupSmileGeo, smileCocoaMat));

  const cupHitGeo = new THREE.CylinderGeometry(0.6, 0.5, 1.65, 14);
  geometries.push(cupHitGeo);
  const cupHit = new THREE.Mesh(cupHitGeo, hitInvisibleMat);
  cupHit.position.y = 0.15;
  cupHit.userData = { interactiveType: 'figure', figureKind: 'matchaCup' };
  cupPivot.add(cupHit);
  interactiveMeshes.push(cupHit);

  // ============================================================================
  // 3. FLOATING BLUSH KEEPSAKE ENVELOPE + 3D ROSE WAX SEAL (Letter 0.66 - 0.86)
  // ============================================================================
  const envGroup = new THREE.Group();
  const envBaseY = -13.15;
  envGroup.position.set(1.85, envBaseY, -0.5);
  group.add(envGroup);

  const envPivot = new THREE.Group();
  envGroup.add(envPivot);

  const envPaperMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#FAF0E6'),
    emissive: new THREE.Color('#6B4C48'),
    emissiveIntensity: 0.22,
    roughness: 0.62,
    clearcoat: 0.2,
  });
  const envFlapMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#F3DFD6'),
    emissive: new THREE.Color('#70484C'),
    emissiveIntensity: 0.22,
    roughness: 0.58,
    clearcoat: 0.24,
  });
  const envTrimMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#E3BA9F'),
    roughness: 0.26,
    metalness: 0.72,
  });
  const waxSealMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#DA5970'),
    emissive: new THREE.Color('#9E2D45'),
    emissiveIntensity: 0.28,
    roughness: 0.22,
    clearcoat: 0.88,
    clearcoatRoughness: 0.14,
  });
  materials.push(envPaperMat, envFlapMat, envTrimMat, waxSealMat);

  // Sculpted rounded envelope body
  const envBodyGeo = new THREE.BoxGeometry(1.16, 0.76, 0.085);
  geometries.push(envBodyGeo);
  envPivot.add(new THREE.Mesh(envBodyGeo, envPaperMat));

  // Delicate rose-gold border frame accent on envelope edge
  const envTrimGeo = new THREE.BoxGeometry(1.2, 0.8, 0.045);
  geometries.push(envTrimGeo);
  const envTrim = new THREE.Mesh(envTrimGeo, envTrimMat);
  envTrim.position.z = -0.01;
  envPivot.add(envTrim);

  // Triangular folded top flap
  const flapShape = new THREE.Shape();
  flapShape.moveTo(-0.56, 0.37);
  flapShape.lineTo(0.56, 0.37);
  flapShape.lineTo(0.0, -0.06);
  flapShape.closePath();
  const flapGeo = new THREE.ExtrudeGeometry(flapShape, {
    depth: 0.024,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.012,
    bevelThickness: 0.012,
  });
  geometries.push(flapGeo);
  const flapMesh = new THREE.Mesh(flapGeo, envFlapMat);
  flapMesh.position.z = 0.042;
  envPivot.add(flapMesh);

  // Glossy 3D rose wax seal with embossed mini heart
  const waxGeo = new THREE.CylinderGeometry(0.155, 0.168, 0.045, 24);
  waxGeo.rotateX(Math.PI * 0.5);
  geometries.push(waxGeo);
  const waxMesh = new THREE.Mesh(waxGeo, waxSealMat);
  waxMesh.position.set(0, -0.03, 0.078);
  envPivot.add(waxMesh);

  const waxHeart = new THREE.Mesh(heartGeo, envTrimMat);
  waxHeart.position.set(0, -0.028, 0.105);
  waxHeart.scale.set(0.6, 0.6, 0.32);
  envPivot.add(waxHeart);

  const envHitGeo = new THREE.BoxGeometry(1.45, 1.05, 0.45);
  geometries.push(envHitGeo);
  const envHit = new THREE.Mesh(envHitGeo, hitInvisibleMat);
  envHit.userData = { interactiveType: 'figure', figureKind: 'envelopeCharm' };
  envPivot.add(envHit);
  interactiveMeshes.push(envHit);

  // ============================================================================
  // 4. GLOWING SMILING 3D CRESCENT MOON + PLUMP PASTEL CLAY STARS & HEARTS
  // ============================================================================
  const midnightGroup = new THREE.Group();
  group.add(midnightGroup);

  const moonGroup = new THREE.Group();
  const moonBaseY = -17.35;
  moonGroup.position.set(-2.05, moonBaseY, -1.6);
  midnightGroup.add(moonGroup);

  const moonPivot = new THREE.Group();
  moonGroup.add(moonPivot);

  const moonGoldMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#FCE4A6'),
    emissive: new THREE.Color('#E8B85C'),
    emissiveIntensity: 0.45,
    roughness: 0.24,
    clearcoat: 0.72,
    clearcoatRoughness: 0.18,
  });
  const moonHaloMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: new THREE.Color('#FFE4A8'),
    transparent: true,
    opacity: 0.48,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  materials.push(moonGoldMat, moonHaloMat);

  // Sculpted plump crescent silhouette via two smooth Bezier arcs
  const crescentShape = new THREE.Shape();
  crescentShape.moveTo(0.28, 0.56);
  crescentShape.bezierCurveTo(-0.34, 0.52, -0.58, 0.16, -0.54, -0.14);
  crescentShape.bezierCurveTo(-0.5, -0.48, -0.12, -0.68, 0.34, -0.52);
  crescentShape.bezierCurveTo(-0.02, -0.42, -0.16, -0.18, -0.14, 0.06);
  crescentShape.bezierCurveTo(-0.12, 0.28, 0.04, 0.46, 0.28, 0.56);

  const crescentGeo = new THREE.ExtrudeGeometry(crescentShape, {
    depth: 0.16,
    bevelEnabled: true,
    bevelSegments: 5,
    steps: 1,
    bevelSize: 0.085,
    bevelThickness: 0.085,
  });
  crescentGeo.center();
  geometries.push(crescentGeo);

  const crescentMesh = new THREE.Mesh(crescentGeo, moonGoldMat);
  moonPivot.add(crescentMesh);

  // Peaceful smiling face nestled on the crescent curve
  const moonEyeCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-0.26, 0.04, 0.165),
    new THREE.Vector3(-0.20, 0.09, 0.18),
    new THREE.Vector3(-0.14, 0.04, 0.165)
  );
  const moonEyeGeo = new THREE.TubeGeometry(moonEyeCurve, 10, 0.013, 8, false);
  const moonSmileCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-0.23, -0.055, 0.165),
    new THREE.Vector3(-0.16, -0.098, 0.18),
    new THREE.Vector3(-0.1, -0.048, 0.165)
  );
  const moonSmileGeo = new THREE.TubeGeometry(moonSmileCurve, 10, 0.012, 8, false);
  geometries.push(moonEyeGeo, moonSmileGeo);
  moonPivot.add(new THREE.Mesh(moonEyeGeo, smileCocoaMat));
  moonPivot.add(new THREE.Mesh(moonSmileGeo, smileCocoaMat));

  const moonBlush = new THREE.Mesh(eyeSphereGeo, rosyBlushMat);
  moonBlush.position.set(-0.26, -0.032, 0.158);
  moonBlush.scale.set(1.15, 0.68, 0.42);
  moonPivot.add(moonBlush);

  const moonHalo = new THREE.Sprite(moonHaloMat);
  moonHalo.position.z = -0.18;
  moonHalo.scale.set(2.6, 2.6, 1);
  moonPivot.add(moonHalo);

  const moonHitGeo = new THREE.SphereGeometry(0.85, 14, 12);
  geometries.push(moonHitGeo);
  const moonHit = new THREE.Mesh(moonHitGeo, hitInvisibleMat);
  moonHit.userData = { interactiveType: 'figure', figureKind: 'moonCharm' };
  moonPivot.add(moonHit);
  interactiveMeshes.push(moonHit);

  // Plump Pastel Clay Stars & Hearts drifting around the midnight sky
  const starGoldMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#FCE6AE'),
    emissive: new THREE.Color('#E8B860'),
    emissiveIntensity: 0.42,
    roughness: 0.25,
    clearcoat: 0.7,
    transparent: true,
    opacity: 1,
  });
  const starLavMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#D9D0F5'),
    emissive: new THREE.Color('#9A8ED4'),
    emissiveIntensity: 0.32,
    roughness: 0.26,
    clearcoat: 0.68,
    transparent: true,
    opacity: 1,
  });
  const midnightHeartMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#F5A2B6'),
    emissive: new THREE.Color('#DF6E8A'),
    emissiveIntensity: 0.36,
    roughness: 0.26,
    clearcoat: 0.72,
    transparent: true,
    opacity: 1,
  });
  materials.push(starGoldMat, starLavMat, midnightHeartMat);

  const midnightCharms: MidnightCharm[] = [];
  const charmCoords: Array<{ x: number; y: number; z: number; isHeart: boolean; alt: boolean; scale: number }> = [
    { x: -3.2, y: -16.2, z: -2.4, isHeart: false, alt: false, scale: 1.05 },
    { x: 2.7, y: -16.6, z: -2.0, isHeart: true, alt: false, scale: 1.15 },
    { x: 3.4, y: -18.0, z: -2.8, isHeart: false, alt: true, scale: 0.95 },
    { x: -2.8, y: -19.1, z: -2.1, isHeart: true, alt: false, scale: 1.05 },
    { x: 1.8, y: -19.7, z: -1.8, isHeart: false, alt: false, scale: 1.1 },
    { x: -1.2, y: -15.6, z: -2.9, isHeart: false, alt: true, scale: 0.85 },
    { x: 2.2, y: -15.4, z: -3.2, isHeart: true, alt: false, scale: 0.92 },
    { x: -3.4, y: -17.9, z: -3.1, isHeart: false, alt: false, scale: 0.9 },
    { x: 0.6, y: -20.5, z: -2.5, isHeart: true, alt: false, scale: 1.0 },
    { x: -1.6, y: -20.3, z: -2.6, isHeart: false, alt: true, scale: 0.96 },
  ];

  for (let i = 0; i < charmCoords.length; i++) {
    const c = charmCoords[i];
    const mesh = new THREE.Mesh(
      c.isHeart ? heartGeo : clayStarGeo,
      c.isHeart ? midnightHeartMat : c.alt ? starLavMat : starGoldMat
    );
    mesh.position.set(c.x, c.y, c.z);
    mesh.scale.setScalar(c.scale);
    midnightGroup.add(mesh);
    midnightCharms.push({
      mesh,
      baseX: c.x,
      baseY: c.y,
      baseZ: c.z,
      phase: i * 1.37,
      scale: c.scale,
      spinSpeed: (i % 2 === 0 ? 1 : -1) * (0.45 + (i % 3) * 0.18),
    });
  }

  // --- Shared Tap Sparkle / Heart Burst System for All Figures ---
  const burstMotes: BurstMote[] = [];
  const burstHeartBaseMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#F598AC'),
    emissive: new THREE.Color('#EB6E88'),
    emissiveIntensity: 0.4,
    roughness: 0.24,
    clearcoat: 0.7,
    transparent: true,
    opacity: 1,
  });
  const burstGoldBaseMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#FCE8B2'),
    transparent: true,
    opacity: 1,
  });
  materials.push(burstHeartBaseMat, burstGoldBaseMat);

  function spawnTapBurst(worldOrigin: THREE.Vector3, count = 14): void {
    for (let i = 0; i < count; i++) {
      const isHeart = i % 2 === 0;
      const mat = isHeart ? burstHeartBaseMat.clone() : burstGoldBaseMat.clone();
      const mesh = new THREE.Mesh(isHeart ? heartGeo : sparkleGeo, mat);
      mesh.position.copy(worldOrigin);
      const ang = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      const speed = 0.75 + Math.random() * 0.9;
      const baseScale = isHeart ? 0.52 + Math.random() * 0.32 : 0.6 + Math.random() * 0.45;
      mesh.scale.setScalar(baseScale);
      group.add(mesh);

      burstMotes.push({
        mesh,
        vel: new THREE.Vector3(Math.cos(ang) * speed, 0.9 + Math.random() * 0.9, Math.sin(ang) * speed * 0.5),
        rotVel: new THREE.Vector3(
          (Math.random() - 0.5) * 4.5,
          (Math.random() - 0.5) * 5.0,
          (Math.random() - 0.5) * 4.5
        ),
        age: 0,
        maxAge: 1.15 + Math.random() * 0.45,
        baseScale,
      });
    }
  }

  // Interactive bounce & hover state per figure
  const bounceMap: Record<SculptedFigureKind, number> = {
    matchaCup: 0,
    sunCharm: 0,
    moonCharm: 0,
    envelopeCharm: 0,
  };
  let hoveredKind: SculptedFigureKind | null = null;
  let mobileBlend = 0;
  let visibleHalfW = 4.0;

  function updateLayout(viewportAspect: number, visibleWidth: number): void {
    mobileBlend = THREE.MathUtils.clamp((1.05 - viewportAspect) / 0.55, 0, 1);
    visibleHalfW = visibleWidth * 0.5;
  }

  function setHoveredFigure(kind: SculptedFigureKind | null): void {
    hoveredKind = kind;
  }

  function triggerFigureTap(kind: SculptedFigureKind): void {
    bounceMap[kind] = 1.0;
    const target =
      kind === 'matchaCup'
        ? cupGroup.position
        : kind === 'sunCharm'
          ? sunGroup.position
          : kind === 'moonCharm'
            ? moonGroup.position
            : envGroup.position;
    spawnTapBurst(target.clone().add(new THREE.Vector3(0, 0.25, 0.25)), 16);
  }

  function cheerMatchaCup(): void {
    bounceMap.matchaCup = Math.max(bounceMap.matchaCup, 0.82);
  }

  function update(
    time: number,
    dt: number,
    scroll: number,
    pointerX: number,
    pointerY: number,
    reducedMotion: boolean
  ): void {
    const motion = reducedMotion ? 0.16 : 1.0;
    const damp = 1 - Math.exp(-dt * 7.5);

    for (const k of ['matchaCup', 'sunCharm', 'moonCharm', 'envelopeCharm'] as const) {
      if (bounceMap[k] > 0) bounceMap[k] = Math.max(0, bounceMap[k] - dt * 1.9);
    }

    // --- 1. Update Smiling Golden Sun (0.00 - 0.44) ---
    const sunVis = 1.0 - THREE.MathUtils.smoothstep(scroll, 0.34, 0.46);
    sunGroup.visible = sunVis > 0.005;
    if (sunGroup.visible) {
      const sunX = Math.min(THREE.MathUtils.lerp(2.15, 0.88, mobileBlend), Math.max(0.65, visibleHalfW - 0.85));
      const sunScale = THREE.MathUtils.lerp(0.98, 0.72, mobileBlend) * (0.85 + 0.15 * sunVis) *
        (hoveredKind === 'sunCharm' ? 1.07 : 1.0) * (1 + Math.sin(bounceMap.sunCharm * Math.PI) * 0.12);
      sunGroup.position.set(sunX, sunBaseY + Math.sin(time * 1.05 * motion) * 0.14, -1.2);
      sunGroup.scale.setScalar(sunScale);
      raysRing.rotation.z = time * 0.32 * motion + bounceMap.sunCharm * Math.PI * 1.2;
      sunPivot.rotation.y = THREE.MathUtils.lerp(sunPivot.rotation.y, -0.18 + pointerX * 0.25 * motion, damp);
      sunPivot.rotation.x = THREE.MathUtils.lerp(sunPivot.rotation.x, -pointerY * 0.14 * motion, damp);
      sunHaloMat.opacity = 0.54 * sunVis;
    }

    // --- 2. Update Sculpted 3D Strawberry Matcha Latte Cup (0.38 - 0.66) ---
    const cupVisIn = THREE.MathUtils.smoothstep(scroll, 0.37, 0.47);
    const cupVisOut = 1.0 - THREE.MathUtils.smoothstep(scroll, 0.62, 0.70);
    const cupVis = cupVisIn * cupVisOut;
    cupGroup.visible = cupVis > 0.005;
    if (cupGroup.visible) {
      // On desktop float harmoniously to the right of the caterpillar island;
      // on mobile float gracefully above-right so zero overlap with caterpillar!
      const cupX = Math.min(THREE.MathUtils.lerp(2.15, 0.96, mobileBlend), Math.max(0.62, visibleHalfW - 0.62));
      const cupYOffset = THREE.MathUtils.lerp(0.05, 1.38, mobileBlend);
      const cupScale = THREE.MathUtils.lerp(0.96, 0.68, mobileBlend) * (0.8 + 0.2 * cupVis) *
        (hoveredKind === 'matchaCup' ? 1.08 : 1.0);
      const hop = Math.sin(bounceMap.matchaCup * Math.PI) * 0.24;

      cupGroup.position.set(
        cupX,
        cupBaseY + cupYOffset + Math.sin(time * 1.35 * motion + 1.1) * 0.11 + hop,
        0.38
      );
      cupGroup.scale.setScalar(cupScale);
      cupPivot.rotation.z = -0.12 + Math.sin(time * 1.1 * motion) * 0.055 + Math.sin(bounceMap.matchaCup * Math.PI * 2) * 0.16;
      cupPivot.rotation.y = THREE.MathUtils.lerp(
        cupPivot.rotation.y,
        -0.28 + pointerX * 0.3 * motion + bounceMap.matchaCup * Math.PI * 1.6,
        damp
      );
      cupPivot.rotation.x = THREE.MathUtils.lerp(cupPivot.rotation.x, 0.06 - pointerY * 0.14 * motion, damp);
    }

    // --- 3. Update Floating Blush Keepsake Envelope / Wax-Seal Charm (0.64 - 0.88) ---
    const envVisIn = THREE.MathUtils.smoothstep(scroll, 0.64, 0.71);
    const envVisOut = 1.0 - THREE.MathUtils.smoothstep(scroll, 0.82, 0.90);
    const envVis = envVisIn * envVisOut;
    envGroup.visible = envVis > 0.005;
    if (envGroup.visible) {
      const envX = Math.min(THREE.MathUtils.lerp(2.25, 0.95, mobileBlend), Math.max(0.65, visibleHalfW - 0.78));
      const envYOffset = THREE.MathUtils.lerp(0.0, 1.35, mobileBlend);
      const envScale = THREE.MathUtils.lerp(1.0, 0.68, mobileBlend) * (0.8 + 0.2 * envVis) *
        (hoveredKind === 'envelopeCharm' ? 1.08 : 1.0);
      const flutter = Math.sin(bounceMap.envelopeCharm * Math.PI * 2) * 0.18;

      envGroup.position.set(
        envX,
        envBaseY + envYOffset + Math.sin(time * 1.1 * motion + 0.5) * 0.13 + Math.sin(bounceMap.envelopeCharm * Math.PI) * 0.18,
        -0.45
      );
      envGroup.scale.setScalar(envScale);
      envPivot.rotation.y = THREE.MathUtils.lerp(
        envPivot.rotation.y,
        -0.24 + pointerX * 0.28 * motion + Math.sin(time * 0.75 * motion) * 0.09,
        damp
      );
      envPivot.rotation.x = THREE.MathUtils.lerp(envPivot.rotation.x, 0.08 - pointerY * 0.14 * motion + flutter, damp);
      envPivot.rotation.z = -0.09 + Math.cos(time * 0.85 * motion) * 0.05;
    }

    // --- 4. Update Smiling 3D Crescent Moon + Plump Pastel Clay Stars & Hearts (0.68 - 1.00) ---
    const nightVis = THREE.MathUtils.smoothstep(scroll, 0.68, 0.78);
    midnightGroup.visible = nightVis > 0.005;
    if (midnightGroup.visible) {
      const moonX = -Math.min(THREE.MathUtils.lerp(2.35, 0.95, mobileBlend), Math.max(0.65, visibleHalfW - 0.82));
      const moonScale = THREE.MathUtils.lerp(1.05, 0.72, mobileBlend) * (0.82 + 0.18 * nightVis) *
        (hoveredKind === 'moonCharm' ? 1.08 : 1.0);

      moonGroup.position.set(
        moonX,
        moonBaseY + Math.sin(time * 0.9 * motion) * 0.15 + Math.sin(bounceMap.moonCharm * Math.PI) * 0.2,
        -1.5
      );
      moonGroup.scale.setScalar(moonScale);
      moonPivot.rotation.z = Math.sin(time * 0.75 * motion) * 0.08 + Math.sin(bounceMap.moonCharm * Math.PI * 2) * 0.22;
      moonPivot.rotation.y = THREE.MathUtils.lerp(moonPivot.rotation.y, 0.22 + pointerX * 0.22 * motion, damp);
      moonHaloMat.opacity = 0.48 * nightVis;

      starGoldMat.opacity = 0.94 * nightVis;
      starLavMat.opacity = 0.9 * nightVis;
      midnightHeartMat.opacity = 0.92 * nightVis;

      const xNarrow = THREE.MathUtils.lerp(1.0, 0.48, mobileBlend);
      for (const ch of midnightCharms) {
        ch.mesh.position.set(
          ch.baseX * xNarrow + Math.sin(time * 0.55 * motion + ch.phase) * 0.14,
          ch.baseY + Math.cos(time * 0.72 * motion + ch.phase) * 0.16,
          ch.baseZ
        );
        ch.mesh.rotation.y = time * ch.spinSpeed * motion + ch.phase;
        ch.mesh.rotation.z = Math.sin(time * 0.8 * motion + ch.phase) * 0.18;
        const pulse = 0.88 + 0.12 * Math.sin(time * 1.9 * motion + ch.phase);
        ch.mesh.scale.setScalar(ch.scale * pulse * (0.75 + 0.25 * nightVis));
      }
    }

    // --- 5. Update Tap Burst Motes ---
    for (let i = burstMotes.length - 1; i >= 0; i--) {
      const m = burstMotes[i];
      m.age += dt;
      if (m.age >= m.maxAge) {
        group.remove(m.mesh);
        (m.mesh.material as THREE.Material).dispose();
        burstMotes.splice(i, 1);
        continue;
      }
      const norm = m.age / m.maxAge;
      m.vel.y -= 1.35 * dt;
      m.vel.multiplyScalar(1 - dt * 0.9);
      m.mesh.position.addScaledVector(m.vel, dt);
      m.mesh.rotation.x += m.rotVel.x * dt;
      m.mesh.rotation.y += m.rotVel.y * dt;
      m.mesh.rotation.z += m.rotVel.z * dt;

      const fade = norm < 0.2 ? norm / 0.2 : 1.0 - (norm - 0.2) / 0.8;
      m.mesh.scale.setScalar(Math.max(0.001, m.baseScale * (0.65 + 0.5 * fade)));
      (m.mesh.material as THREE.Material & { opacity: number }).opacity = fade;
    }
  }

  function dispose(): void {
    for (const m of burstMotes) {
      group.remove(m.mesh);
      (m.mesh.material as THREE.Material).dispose();
    }
    burstMotes.length = 0;

    for (const g of geometries) g.dispose();
    for (const m of materials) m.dispose();
    for (const t of textures) t.dispose();
  }

  return {
    group,
    interactiveMeshes,
    updateLayout,
    setHoveredFigure,
    triggerFigureTap,
    cheerMatchaCup,
    update,
    dispose,
  };
}
