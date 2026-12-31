import * as THREE from 'three';
import type { ScenePhotoInput } from './types';
import { createLinenPaperTexture, createSoftGlowTexture } from './shaders';

interface FrameItem {
  group: THREE.Group;
  innerPivot: THREE.Group;
  hitMesh: THREE.Mesh;
  rimGlowMat: THREE.SpriteMaterial;
  photoIndex: number;
  baseY: number;
  desktopX: number;
  mobileX: number;
  baseZ: number;
  baseRotY: number;
  baseRotZ: number;
  floatPhase: number;
  hoverAmount: number;
  pulseAmount: number;
  frameWidth: number;
  crispScale: number;
}

interface GalleryAccent {
  baseX: number;
  baseY: number;
  baseZ: number;
  phase: number;
  scale: number;
  orbitRadius: number;
  speed: number;
}

export interface ArtFramesSystem {
  group: THREE.Group;
  interactiveMeshes: THREE.Object3D[];
  updateLayout: (viewportAspect: number, visibleWidthAtFrame: number) => void;
  setHoveredIndex: (index: number | null) => void;
  pulseFrame: (index: number) => void;
  update: (
    time: number,
    dt: number,
    scroll: number,
    cameraY: number,
    pointerX: number,
    pointerY: number,
    reducedMotion: boolean
  ) => void;
  dispose: () => void;
}

/**
 * Dynamic Multi-Photo 3D Gallery Arc (scroll ~0.12 - 0.54)
 * Gracefully arranges ANY N input photos along a scenic curved 3D spiral/arc so each
 * framed keepsake glides smoothly into center focus as she scrolls, flanked by neighboring
 * frames, subtle floating golden sparkles, and tiny plump pastel clay stars.
 */
export function createArtFrames(
  photos: ScenePhotoInput[],
  maxAnisotropy: number
): ArtFramesSystem {
  const group = new THREE.Group();
  const interactiveMeshes: THREE.Object3D[] = [];
  const frames: FrameItem[] = [];

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const linenTexture = createLinenPaperTexture(256);
  const rimGlowTex = createSoftGlowTexture(128);
  textures.push(linenTexture, rimGlowTex);

  const cornerPinGeo = new THREE.SphereGeometry(0.024, 14, 10);
  geometries.push(cornerPinGeo);

  const cornerPinMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#F2D4A7'),
    roughness: 0.18,
    metalness: 0.88,
    clearcoat: 0.65,
    clearcoatRoughness: 0.14,
  });
  materials.push(cornerPinMat);

  const linenMat = new THREE.MeshStandardMaterial({
    map: linenTexture,
    color: new THREE.Color('#FCF6EE'),
    roughness: 0.88,
    metalness: 0.02,
  });
  materials.push(linenMat);

  const roseGoldMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#DDB49B'),
    roughness: 0.25,
    metalness: 0.78,
    clearcoat: 0.38,
    clearcoatRoughness: 0.22,
  });
  materials.push(roseGoldMat);

  const innerBevelMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#E0CEBC'),
    roughness: 0.82,
    metalness: 0.04,
  });
  materials.push(innerBevelMat);

  const backingMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#C8B4A0'),
    roughness: 0.86,
    metalness: 0.05,
  });
  materials.push(backingMat);

  // Soft ambient shadow sprite behind each frame
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 128;
  shadowCanvas.height = 128;
  const sCtx = shadowCanvas.getContext('2d');
  if (sCtx) {
    const g = sCtx.createRadialGradient(64, 64, 14, 64, 64, 62);
    g.addColorStop(0, 'rgba(72, 48, 36, 0.28)');
    g.addColorStop(0.6, 'rgba(72, 48, 36, 0.10)');
    g.addColorStop(1, 'rgba(72, 48, 36, 0.0)');
    sCtx.fillStyle = g;
    sCtx.fillRect(0, 0, 128, 128);
  }
  const shadowTex = new THREE.CanvasTexture(shadowCanvas);
  textures.push(shadowTex);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: 0.82,
    depthWrite: false,
  });
  materials.push(shadowMat);

  const loader = new THREE.TextureLoader();

  const count = photos.length;
  // Scenic curved 3D gallery arc span aligned with scroll ~0.12 - 0.54 (cameraY ~8.8 -> -1.8)
  const topY = 8.45;
  const botY = -1.65;

  // Slightly refine frame base sizing when there are many photos (e.g. 6-8) so neighbors breathe cleanly
  const densityScale = count > 4 ? THREE.MathUtils.clamp(1.0 - (count - 4) * 0.045, 0.78, 0.94) : 1.0;

  for (let i = 0; i < count; i++) {
    const photo = photos[i];
    const safeAspect = Number.isFinite(photo.aspect) && photo.aspect > 0.2 ? photo.aspect : 1.0;

    let photoW: number;
    let photoH: number;
    if (safeAspect >= 1.2) {
      photoW = 2.02 * densityScale;
      photoH = photoW / safeAspect;
    } else if (safeAspect <= 0.88) {
      photoH = 1.98 * densityScale;
      photoW = photoH * safeAspect;
    } else {
      photoW = 1.82 * densityScale;
      photoH = photoW / safeAspect;
    }

    const matSide = 0.16 * densityScale;
    const matTop = 0.16 * densityScale;
    const matBottom = 0.31 * densityScale;

    const totalW = photoW + matSide * 2;
    const totalH = photoH + matTop + matBottom;
    const frameDepth = 0.092;
    const bezelThickness = 0.045;
    const photoOffsetY = (matBottom - matTop) * 0.5;

    const frameGroup = new THREE.Group();
    const innerPivot = new THREE.Group();
    frameGroup.add(innerPivot);

    // 1. Warm linen mat board body
    const matGeo = new THREE.BoxGeometry(totalW, totalH, frameDepth * 0.72);
    geometries.push(matGeo);
    const matMesh = new THREE.Mesh(matGeo, linenMat);
    matMesh.position.z = -frameDepth * 0.1;
    innerPivot.add(matMesh);

    // 2. Sculpted brushed rose-gold outer bevel trim
    const outerW = totalW + bezelThickness * 2;
    const outerH = totalH + bezelThickness * 2;

    const topBarGeo = new THREE.BoxGeometry(outerW, bezelThickness, frameDepth);
    const sideBarGeo = new THREE.BoxGeometry(bezelThickness, totalH, frameDepth);
    geometries.push(topBarGeo, sideBarGeo);

    const topBar = new THREE.Mesh(topBarGeo, roseGoldMat);
    topBar.position.set(0, totalH * 0.5 + bezelThickness * 0.5, 0.006);
    innerPivot.add(topBar);

    const botBar = new THREE.Mesh(topBarGeo, roseGoldMat);
    botBar.position.set(0, -totalH * 0.5 - bezelThickness * 0.5, 0.006);
    innerPivot.add(botBar);

    const leftBar = new THREE.Mesh(sideBarGeo, roseGoldMat);
    leftBar.position.set(-totalW * 0.5 - bezelThickness * 0.5, 0, 0.006);
    innerPivot.add(leftBar);

    const rightBar = new THREE.Mesh(sideBarGeo, roseGoldMat);
    rightBar.position.set(totalW * 0.5 + bezelThickness * 0.5, 0, 0.006);
    innerPivot.add(rightBar);

    // 2b. Delicate tiny brushed-gold corner jewel pins at all 4 frame corners
    const pinX = totalW * 0.5 + bezelThickness * 0.5;
    const pinY = totalH * 0.5 + bezelThickness * 0.5;
    const pinZ = frameDepth * 0.52;
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        const pin = new THREE.Mesh(cornerPinGeo, cornerPinMat);
        pin.position.set(sx * pinX, sy * pinY, pinZ);
        pin.scale.set(1.0, 1.0, 0.58);
        innerPivot.add(pin);
      }
    }

    // 2c. Soft warm translucent rim glow sprite behind frame (blooms when in center spotlight)
    const rimGlowMat = new THREE.SpriteMaterial({
      map: rimGlowTex,
      color: new THREE.Color('#FFE4B8'),
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    materials.push(rimGlowMat);
    const rimGlowSprite = new THREE.Sprite(rimGlowMat);
    rimGlowSprite.position.set(0, 0, -0.18);
    rimGlowSprite.scale.set(outerW * 1.55, outerH * 1.52, 1);
    innerPivot.add(rimGlowSprite);

    // 3. Recessed inner mat lip
    const lipGeo = new THREE.BoxGeometry(photoW + 0.042, photoH + 0.042, 0.02);
    geometries.push(lipGeo);
    const lipMesh = new THREE.Mesh(lipGeo, innerBevelMat);
    lipMesh.position.set(0, photoOffsetY, frameDepth * 0.25);
    innerPivot.add(lipMesh);

    // 4. Back seal board
    const backGeo = new THREE.PlaneGeometry(totalW, totalH);
    geometries.push(backGeo);
    const backMesh = new THREE.Mesh(backGeo, backingMat);
    backMesh.rotation.y = Math.PI;
    backMesh.position.z = -frameDepth * 0.47;
    innerPivot.add(backMesh);

    // 5. Soft drop shadow plane
    const shadowGeo = new THREE.PlaneGeometry(outerW * 1.38, outerH * 1.34);
    geometries.push(shadowGeo);
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.position.set(0.08, -0.12, -0.26);
    innerPivot.add(shadowMesh);

    // 6. Photograph plane with natural luminous SRGBColorSpace skin tones
    const frameItemRef: { item: FrameItem | null } = { item: null };
    const photoTex = loader.load(photo.src, (loadedTex) => {
      const img = loadedTex.image as { naturalWidth?: number; width?: number } | undefined;
      const w = img?.naturalWidth ?? img?.width ?? 1000;
      if (w > 0 && w < 400 && frameItemRef.item) {
        // Keep modest-resolution Messenger crops crisp as charming pocket Polaroids
        frameItemRef.item.crispScale = 0.84;
      }
    });
    photoTex.colorSpace = THREE.SRGBColorSpace;
    photoTex.anisotropy = Math.min(8, maxAnisotropy);
    photoTex.minFilter = THREE.LinearMipmapLinearFilter;
    photoTex.magFilter = THREE.LinearFilter;
    textures.push(photoTex);

    const photoMat = new THREE.MeshPhysicalMaterial({
      map: photoTex,
      emissiveMap: photoTex,
      emissive: new THREE.Color('#FFFFFF'),
      emissiveIntensity: 0.25,
      roughness: 0.52,
      metalness: 0.0,
      clearcoat: 0.22,
      clearcoatRoughness: 0.3,
    });
    materials.push(photoMat);

    const photoGeo = new THREE.PlaneGeometry(photoW, photoH);
    geometries.push(photoGeo);
    const photoMesh = new THREE.Mesh(photoGeo, photoMat);
    photoMesh.position.set(0, photoOffsetY, frameDepth * 0.37);
    innerPivot.add(photoMesh);

    // 7. Unified invisible raycast hit surface
    const hitGeo = new THREE.PlaneGeometry(outerW, outerH);
    geometries.push(hitGeo);
    const hitMat = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    materials.push(hitMat);
    const hitMesh = new THREE.Mesh(hitGeo, hitMat);
    hitMesh.position.z = frameDepth * 0.42;
    hitMesh.userData = {
      interactiveType: 'photo',
      photoIndex: i,
    };
    innerPivot.add(hitMesh);
    interactiveMeshes.push(hitMesh);

    // Scenic curved 3D spiral/arc coordinates for any N photos
    const t = count <= 1 ? 0.5 : i / (count - 1);
    const baseY = THREE.MathUtils.lerp(topY, botY, t);
    const sideSign = i % 2 === 0 ? 1 : -1;
    const wave = Math.sin(t * Math.PI * 1.4 + 0.35);
    const desktopX = sideSign * (1.25 + 0.45 * Math.abs(wave));
    const mobileX = sideSign * 0.16;
    const baseZ = -0.55 + Math.cos(i * 1.35) * 0.35;
    const baseRotY = -sideSign * (0.16 + 0.04 * Math.abs(wave));
    const baseRotZ = -sideSign * 0.026;

    frameGroup.position.set(desktopX, baseY, baseZ);
    group.add(frameGroup);

    const newItem: FrameItem = {
      group: frameGroup,
      innerPivot,
      hitMesh,
      rimGlowMat,
      photoIndex: i,
      baseY,
      desktopX,
      mobileX,
      baseZ,
      baseRotY,
      baseRotZ,
      floatPhase: i * 1.7 + 0.4,
      hoverAmount: 0,
      pulseAmount: 0,
      frameWidth: outerW,
      crispScale: 1.0,
    };
    frameItemRef.item = newItem;
    frames.push(newItem);
  }

  // --- Subtle Floating Pastel Clay Stars & Golden Sparkles flanking the gallery arc ---
  const starShape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 0.13 : 0.062;
    const ang = (i / 10) * Math.PI * 2 - Math.PI * 0.5;
    const x = Math.cos(ang) * r;
    const y = Math.sin(ang) * r;
    if (i === 0) starShape.moveTo(x, y);
    else starShape.lineTo(x, y);
  }
  starShape.closePath();

  const clayStarGeo = new THREE.ExtrudeGeometry(starShape, {
    depth: 0.04,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.018,
    bevelThickness: 0.018,
  });
  clayStarGeo.center();
  const goldSparkleGeo = new THREE.OctahedronGeometry(0.055, 0);
  geometries.push(clayStarGeo, goldSparkleGeo);

  const clayStarMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#FFFFFF'),
    roughness: 0.28,
    clearcoat: 0.65,
    clearcoatRoughness: 0.2,
    transparent: true,
    opacity: 0.92,
  });
  const goldSparkleMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#FCE2A6'),
    emissive: new THREE.Color('#F5C874'),
    emissiveIntensity: 0.45,
    roughness: 0.2,
    metalness: 0.6,
    transparent: true,
    opacity: 0.9,
  });
  materials.push(clayStarMat, goldSparkleMat);

  const starAccentCount = 16;
  const sparkleCount = 24;
  const starInstanced = new THREE.InstancedMesh(clayStarGeo, clayStarMat, starAccentCount);
  const sparkleInstanced = new THREE.InstancedMesh(goldSparkleGeo, goldSparkleMat, sparkleCount);
  starInstanced.frustumCulled = false;
  sparkleInstanced.frustumCulled = false;

  const starPalette = [
    new THREE.Color('#FCE3B2'),
    new THREE.Color('#F9D6CE'),
    new THREE.Color('#DCE9D2'),
    new THREE.Color('#DFD8F4'),
  ];

  const starAccents: GalleryAccent[] = [];
  for (let i = 0; i < starAccentCount; i++) {
    starInstanced.setColorAt(i, starPalette[i % starPalette.length]);
    const t = i / Math.max(1, starAccentCount - 1);
    const side = i % 2 === 0 ? -1 : 1;
    starAccents.push({
      baseX: side * (1.8 + (i % 3) * 0.65),
      baseY: THREE.MathUtils.lerp(topY + 0.7, botY - 0.5, t),
      baseZ: -1.4 + (i % 4) * 0.55,
      phase: i * 1.45,
      scale: 0.68 + (i % 3) * 0.22,
      orbitRadius: 0.18 + (i % 3) * 0.08,
      speed: 0.65 + (i % 4) * 0.15,
    });
  }
  if (starInstanced.instanceColor) starInstanced.instanceColor.needsUpdate = true;

  const sparkleAccents: GalleryAccent[] = [];
  for (let i = 0; i < sparkleCount; i++) {
    const t = i / Math.max(1, sparkleCount - 1);
    const side = i % 2 === 0 ? 1 : -1;
    sparkleAccents.push({
      baseX: side * (0.9 + ((i * 1.37) % 2.4)),
      baseY: THREE.MathUtils.lerp(topY + 1.0, botY - 0.8, t),
      baseZ: -1.8 + ((i * 0.73) % 2.4),
      phase: i * 2.1,
      scale: 0.55 + (i % 4) * 0.22,
      orbitRadius: 0.22,
      speed: 0.9 + (i % 3) * 0.25,
    });
  }

  group.add(starInstanced);
  group.add(sparkleInstanced);

  const dummy = new THREE.Object3D();
  let hoveredIndex: number | null = null;
  let currentScale = 1;
  let layoutMobileBlend = 0;
  let layoutSafeWidth = 6.0;

  function updateLayout(viewportAspect: number, visibleWidthAtFrame: number): void {
    layoutMobileBlend = THREE.MathUtils.clamp((1.05 - viewportAspect) / 0.55, 0, 1);
    layoutSafeWidth = visibleWidthAtFrame;

    let maxW = 2.3;
    for (const f of frames) {
      if (f.frameWidth > maxW) maxW = f.frameWidth;
    }
    const maxAllowedW = visibleWidthAtFrame * (layoutMobileBlend > 0.5 ? 0.68 : 0.39);
    currentScale = THREE.MathUtils.clamp(maxAllowedW / maxW, 0.56, 1.06);
  }

  function setHoveredIndex(index: number | null): void {
    hoveredIndex = index;
  }

  function pulseFrame(index: number): void {
    const target = frames[index];
    if (target) {
      target.pulseAmount = 1.0;
    }
  }

  function update(
    time: number,
    dt: number,
    scroll: number,
    cameraY: number,
    pointerX: number,
    pointerY: number,
    reducedMotion: boolean
  ): void {
    const visIn = THREE.MathUtils.smoothstep(scroll, 0.05, 0.14);
    const visOut = 1.0 - THREE.MathUtils.smoothstep(scroll, 0.52, 0.62);
    const vis = visIn * visOut;

    group.visible = vis > 0.005;
    if (!group.visible) return;

    const motion = reducedMotion ? 0.12 : 1.0;
    const damp = 1 - Math.exp(-dt * 8.0);

    for (const f of frames) {
      const targetHover = hoveredIndex === f.photoIndex ? 1 : 0;
      f.hoverAmount = THREE.MathUtils.lerp(f.hoverAmount, targetHover, damp);
      f.pulseAmount = Math.max(0, f.pulseAmount - dt * 2.8);

      // Smooth center-focus glide as the camera scrolls past each photo on the curved arc
      const distY = Math.abs(cameraY - f.baseY);
      const focus = Math.exp(-distY * distY * 0.28);

      // Soft warm translucent rim glow blooms when frame enters center spotlight (focus > 0.55)
      const spotlightGlow = THREE.MathUtils.smoothstep(focus, 0.55, 0.92);
      const glowTargetOpacity =
        (spotlightGlow * 0.46 + f.hoverAmount * 0.16 + Math.sin(f.pulseAmount * Math.PI) * 0.18) * vis;
      f.rimGlowMat.opacity = THREE.MathUtils.lerp(f.rimGlowMat.opacity, glowTargetOpacity, damp);

      const rawTargetX = THREE.MathUtils.lerp(f.desktopX, f.mobileX, layoutMobileBlend);
      // Gently pull the focused frame slightly toward center stage while neighbors flank gracefully
      const arcX = rawTargetX * (1.0 - focus * (layoutMobileBlend > 0.5 ? 0.55 : 0.28));
      const scaleBoost =
        f.crispScale *
        (0.92 + focus * 0.14) *
        (1.0 + f.hoverAmount * 0.045 + Math.sin(f.pulseAmount * Math.PI) * 0.05);
      const finalScale = currentScale * (0.86 + 0.14 * vis) * scaleBoost;

      const halfSpan = f.frameWidth * finalScale * 0.5;
      const safeLimit = Math.max(0.05, layoutSafeWidth * 0.5 - halfSpan - 0.22);
      const clampedX = THREE.MathUtils.clamp(arcX, -safeLimit, safeLimit);

      const floatY = Math.sin(time * 0.92 + f.floatPhase) * 0.095 * motion;
      const floatX = Math.cos(time * 0.6 + f.floatPhase) * 0.038 * motion;

      f.group.position.x = THREE.MathUtils.lerp(f.group.position.x, clampedX, damp);
      f.group.position.y = f.baseY + floatY;
      f.innerPivot.position.x = floatX;
      f.group.position.z =
        f.baseZ +
        focus * 0.68 +
        f.hoverAmount * 0.26 +
        Math.sin(f.pulseAmount * Math.PI) * 0.18;

      f.group.scale.setScalar(finalScale);

      // Gently straighten yaw as photo glides into center focus
      const focusRotY = f.baseRotY * (1.0 - focus * 0.48);
      const targetRotY =
        focusRotY + pointerX * 0.15 * motion + Math.sin(time * 0.55 + f.floatPhase) * 0.028 * motion;
      const targetRotX =
        -pointerY * 0.1 * motion + Math.cos(time * 0.48 + f.floatPhase) * 0.018 * motion;
      const targetRotZ = f.baseRotZ * (1.0 - focus * 0.45) * (1 - f.hoverAmount * 0.6);

      f.innerPivot.rotation.y = THREE.MathUtils.lerp(f.innerPivot.rotation.y, targetRotY, damp);
      f.innerPivot.rotation.x = THREE.MathUtils.lerp(f.innerPivot.rotation.x, targetRotX, damp);
      f.innerPivot.rotation.z = THREE.MathUtils.lerp(f.innerPivot.rotation.z, targetRotZ, damp);
    }

    // Animate flanking pastel clay stars & golden sparkles
    clayStarMat.opacity = 0.88 * vis;
    goldSparkleMat.opacity = 0.86 * vis;
    const xNarrow = THREE.MathUtils.lerp(1.0, 0.52, layoutMobileBlend);

    for (let i = 0; i < starAccentCount; i++) {
      const a = starAccents[i];
      dummy.position.set(
        a.baseX * xNarrow + Math.cos(time * a.speed * motion + a.phase) * a.orbitRadius,
        a.baseY + Math.sin(time * a.speed * 0.85 * motion + a.phase) * 0.22,
        a.baseZ
      );
      dummy.rotation.set(
        Math.sin(time * 0.7 * motion + a.phase) * 0.22,
        time * 0.55 * motion + a.phase,
        Math.cos(time * 0.6 * motion + a.phase) * 0.18
      );
      dummy.scale.setScalar(a.scale * (0.7 + 0.3 * vis));
      dummy.updateMatrix();
      starInstanced.setMatrixAt(i, dummy.matrix);
    }
    starInstanced.instanceMatrix.needsUpdate = true;

    for (let i = 0; i < sparkleCount; i++) {
      const a = sparkleAccents[i];
      const twinkle = 0.68 + 0.32 * Math.sin(time * 2.4 * motion + a.phase);
      dummy.position.set(
        a.baseX * xNarrow + Math.sin(time * a.speed * motion + a.phase) * a.orbitRadius,
        a.baseY + Math.cos(time * a.speed * motion + a.phase) * 0.18,
        a.baseZ
      );
      dummy.rotation.set(time * 0.9 * motion + a.phase, time * 1.2 * motion, a.phase);
      dummy.scale.setScalar(a.scale * twinkle * vis);
      dummy.updateMatrix();
      sparkleInstanced.setMatrixAt(i, dummy.matrix);
    }
    sparkleInstanced.instanceMatrix.needsUpdate = true;
  }

  function dispose(): void {
    for (const g of geometries) g.dispose();
    for (const m of materials) m.dispose();
    for (const t of textures) t.dispose();
  }

  return {
    group,
    interactiveMeshes,
    updateLayout,
    setHoveredIndex,
    pulseFrame,
    update,
    dispose,
  };
}
