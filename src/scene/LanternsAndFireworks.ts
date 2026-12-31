import * as THREE from 'three';
import type { FireworkStyle } from './types';
import {
  createHangingWishTagTexture,
  createLanternPaperMaterial,
  createSoftGlowTexture,
  createWishLabelTexture,
} from './shaders';

type ConcreteShellShape = 'flower' | 'willow' | 'doublePop' | 'ring' | 'chrysanthemum';

const AUTO_SHELL_CYCLE: ReadonlyArray<ConcreteShellShape> = [
  'flower',
  'willow',
  'ring',
  'doublePop',
  'chrysanthemum',
];

interface AmbientLantern {
  group: THREE.Group;
  paperMat: THREE.ShaderMaterial;
  haloMat: THREE.SpriteMaterial;
  x: number;
  y: number;
  z: number;
  speedY: number;
  swayAmp: number;
  swaySpeed: number;
  phase: number;
  scale: number;
}

interface HeroWishLantern {
  group: THREE.Group;
  paperMat: THREE.ShaderMaterial;
  haloMat: THREE.SpriteMaterial;
  labelTex: THREE.Texture | null;
  tagPivot: THREE.Group | null;
  tagGeo: THREE.BufferGeometry | null;
  tagMat: THREE.MeshBasicMaterial | null;
  tagTex: THREE.Texture | null;
  age: number;
  maxAge: number;
  baseX: number;
  speedY: number;
  phase: number;
}

interface FireworkRocket {
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  targetY: number;
  age: number;
  delay: number;
  color: THREE.Color;
  secondaryColor: THREE.Color;
  shape: ConcreteShellShape;
  scaleBoost: number;
  trailTimer: number;
  instantBurst: boolean;
}

interface SecondaryBurstEvent {
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  timer: number;
  color: THREE.Color;
  secondaryColor: THREE.Color;
  drag: number;
  gravity: number;
}

interface ShockwaveHalo {
  sprite: THREE.Sprite;
  mat: THREE.SpriteMaterial;
  active: boolean;
  age: number;
  maxAge: number;
  maxScale: number;
}

interface FireworkSpark {
  active: boolean;
  pos: THREE.Vector3;
  prevPos: THREE.Vector3;
  vel: THREE.Vector3;
  color: THREE.Color;
  age: number;
  maxAge: number;
  size: number;
  drag: number;
  gravity: number;
  trailLength: number;
  twinklePhase: number;
}

export interface LanternsAndFireworksSystem {
  group: THREE.Group;
  spawnWishLantern: (label: string | undefined, cameraPos: THREE.Vector3) => void;
  triggerFireworks: (
    burstCount: number,
    cameraPos: THREE.Vector3,
    reducedMotion: boolean,
    style?: FireworkStyle
  ) => void;
  triggerGrandShow: (cameraPos: THREE.Vector3, reducedMotion: boolean) => void;
  setSkyTapStyle: (style: FireworkStyle) => void;
  triggerFireworkAtNdc: (
    ndcX: number,
    ndcY: number,
    camera: THREE.PerspectiveCamera,
    reducedMotion: boolean
  ) => void;
  update: (time: number, dt: number, scroll: number, reducedMotion: boolean) => void;
  dispose: () => void;
}

/**
 * Midnight Velvet-Indigo Chapter (0.65 - 1.00):
 * - Real 3D Glowing Floating Paper Sky Lanterns + Hero Wish Lanterns with hanging Vietnamese paper tags
 * - Show-stopping 4,200-spark 3D Volumetric Pyrotechnics with luminous streaking LineSegments trails,
 *   5 distinct 3D shell shapes (flower, willow, doublePop, ring, chrysanthemum), dynamic sky-flash PointLight,
 *   expanding shockwave halos, tap-anywhere sky fireworks, and a choreographed ~9-second Grand Finale Show.
 */
export function createLanternsAndFireworks(): LanternsAndFireworksSystem {
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const glowTex = createSoftGlowTexture(128);
  textures.push(glowTex);

  // --- Shared 3D Paper Sky Lantern Geometry ---
  const lanternProfile = [
    new THREE.Vector2(0.18, -0.34),
    new THREE.Vector2(0.24, -0.18),
    new THREE.Vector2(0.32, 0.04),
    new THREE.Vector2(0.34, 0.22),
    new THREE.Vector2(0.28, 0.36),
    new THREE.Vector2(0.16, 0.43),
    new THREE.Vector2(0.001, 0.45),
  ];
  const lanternBodyGeo = new THREE.LatheGeometry(lanternProfile, 20);
  const rimRingGeo = new THREE.TorusGeometry(0.18, 0.012, 8, 20);
  rimRingGeo.rotateX(Math.PI * 0.5);
  const flameGeo = new THREE.SphereGeometry(0.055, 10, 8);
  const tagStringGeo = new THREE.CylinderGeometry(0.0055, 0.0055, 0.24, 6);
  geometries.push(lanternBodyGeo, rimRingGeo, flameGeo, tagStringGeo);

  const bambooRimMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#3B241A') });
  const flameCoreMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#FFF7D6') });
  const tagStringMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#F2CF94'),
    transparent: true,
    opacity: 0.78,
  });
  materials.push(bambooRimMat, flameCoreMat, tagStringMat);

  function assembleLantern(options: {
    phase: number;
    brightness: number;
    scale: number;
    label?: string;
  }): {
    lanternGroup: THREE.Group;
    paperMat: THREE.ShaderMaterial;
    haloMat: THREE.SpriteMaterial;
    labelTex: THREE.Texture | null;
  } {
    const lanternGroup = new THREE.Group();
    const labelTex =
      options.label && options.label.trim().length > 0
        ? createWishLabelTexture(options.label)
        : null;

    const paperMat = createLanternPaperMaterial({
      phase: options.phase,
      brightness: options.brightness,
      labelTexture: labelTex,
    });

    const bodyMesh = new THREE.Mesh(lanternBodyGeo, paperMat);
    lanternGroup.add(bodyMesh);

    const rim = new THREE.Mesh(rimRingGeo, bambooRimMat);
    rim.position.y = -0.34;
    lanternGroup.add(rim);

    const flame = new THREE.Mesh(flameGeo, flameCoreMat);
    flame.position.y = -0.22;
    flame.scale.set(0.85, 1.35, 0.85);
    lanternGroup.add(flame);

    const haloMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: new THREE.Color('#FFBE6B'),
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const halo = new THREE.Sprite(haloMat);
    halo.position.y = -0.05;
    halo.scale.set(1.65, 1.75, 1);
    lanternGroup.add(halo);

    lanternGroup.scale.setScalar(options.scale);
    return { lanternGroup, paperMat, haloMat, labelTex };
  }

  // --- 1. Ambient Floating Paper Sky Lanterns ---
  const ambientLanternsGroup = new THREE.Group();
  group.add(ambientLanternsGroup);

  const ambientLanterns: AmbientLantern[] = [];
  const lanternMinY = -24.5;
  const lanternMaxY = -10.5;
  const ambientCount = 28;

  for (let i = 0; i < ambientCount; i++) {
    const depthBand = i / ambientCount;
    const z = -15.5 + depthBand * 15.2;
    const xSpread = 5.5 + (1 - depthBand) * 9.5;
    const x = (Math.random() - 0.5) * xSpread;
    const y = lanternMinY + Math.random() * (lanternMaxY - lanternMinY);
    const scale = 0.52 + depthBand * 0.48 + (Math.random() - 0.5) * 0.14;
    const phase = Math.random() * Math.PI * 2;
    const brightness = 0.85 + Math.random() * 0.3;

    const { lanternGroup, paperMat, haloMat } = assembleLantern({
      phase,
      brightness,
      scale,
    });
    materials.push(paperMat, haloMat);

    lanternGroup.position.set(x, y, z);
    ambientLanternsGroup.add(lanternGroup);

    ambientLanterns.push({
      group: lanternGroup,
      paperMat,
      haloMat,
      x,
      y,
      z,
      speedY: 0.24 + Math.random() * 0.26,
      swayAmp: 0.18 + Math.random() * 0.28,
      swaySpeed: 0.45 + Math.random() * 0.4,
      phase,
      scale,
    });
  }

  // --- 2. Spawned Hero Wish Lanterns (with glowing hanging handwritten wish paper tag) ---
  const heroLanterns: HeroWishLantern[] = [];

  function disposeHeroLantern(hl: HeroWishLantern): void {
    group.remove(hl.group);
    hl.paperMat.dispose();
    hl.haloMat.dispose();
    hl.labelTex?.dispose();
    hl.tagGeo?.dispose();
    hl.tagMat?.dispose();
    hl.tagTex?.dispose();
  }

  function spawnWishLantern(label: string | undefined, cameraPos: THREE.Vector3): void {
    if (heroLanterns.length >= 8) {
      const oldest = heroLanterns.shift();
      if (oldest) disposeHeroLantern(oldest);
    }

    const phase = Math.random() * Math.PI * 2;
    const trimmedLabel = label?.trim() ?? '';
    const { lanternGroup, paperMat, haloMat, labelTex } = assembleLantern({
      phase,
      brightness: 1.28,
      scale: 1.12,
      label: trimmedLabel || undefined,
    });

    let tagPivot: THREE.Group | null = null;
    let tagGeo: THREE.BufferGeometry | null = null;
    let tagMat: THREE.MeshBasicMaterial | null = null;
    let tagTex: THREE.Texture | null = null;

    if (trimmedLabel.length > 0) {
      const built = createHangingWishTagTexture(trimmedLabel);
      tagTex = built.texture;
      const tagW = 0.88;
      const tagH = tagW / built.aspect;
      tagGeo = new THREE.PlaneGeometry(tagW, tagH);
      tagMat = new THREE.MeshBasicMaterial({
        map: tagTex,
        transparent: true,
        opacity: 0.96,
        side: THREE.DoubleSide,
        depthWrite: false,
        toneMapped: false,
      });

      tagPivot = new THREE.Group();
      tagPivot.position.set(0, -0.34, 0);

      const stringMesh = new THREE.Mesh(tagStringGeo, tagStringMat);
      stringMesh.position.y = -0.12;
      tagPivot.add(stringMesh);

      const tagMesh = new THREE.Mesh(tagGeo, tagMat);
      tagMesh.position.set(0, -0.22 - tagH * 0.48, 0.01);
      tagMesh.renderOrder = 5;
      tagPivot.add(tagMesh);

      lanternGroup.add(tagPivot);
    }

    const spawnX = cameraPos.x + (Math.random() - 0.5) * 1.4;
    const spawnY = cameraPos.y - 3.6;
    const spawnZ = cameraPos.z - 5.1;

    lanternGroup.position.set(spawnX, spawnY, spawnZ);
    group.add(lanternGroup);

    heroLanterns.push({
      group: lanternGroup,
      paperMat,
      haloMat,
      labelTex,
      tagPivot,
      tagGeo,
      tagMat,
      tagTex,
      age: 0,
      maxAge: 14.0,
      baseX: spawnX,
      speedY: 0.72,
      phase,
    });

    emitSphereSparks(
      new THREE.Vector3(spawnX, spawnY + 0.2, spawnZ),
      22,
      new THREE.Color('#F5DCA4'),
      new THREE.Color('#FFF8E8'),
      0.85,
      0.95,
      1.35,
      0.65,
      0.06
    );
  }

  // --- 3. Dynamic 3D Sky-Flash PointLight + Expanding Shockwave Halos ---
  const flashLight = new THREE.PointLight('#FFE7BC', 0, 36, 1.35);
  flashLight.position.set(0, -18, -3);
  group.add(flashLight);
  let flashIntensity = 0;

  const SHOCKWAVE_POOL_SIZE = 14;
  const shockwaves: ShockwaveHalo[] = [];
  let nextShockwaveIdx = 0;

  for (let i = 0; i < SHOCKWAVE_POOL_SIZE; i++) {
    const mat = new THREE.SpriteMaterial({
      map: glowTex,
      color: new THREE.Color('#FFE8C4'),
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    materials.push(mat);
    const sprite = new THREE.Sprite(mat);
    sprite.visible = false;
    sprite.renderOrder = 5;
    group.add(sprite);
    shockwaves.push({
      sprite,
      mat,
      active: false,
      age: 0,
      maxAge: 0.5,
      maxScale: 4.8,
    });
  }

  function triggerSkyFlashAndHalo(
    origin: THREE.Vector3,
    tint: THREE.Color,
    lightStrength: number,
    haloMaxScale: number,
    reducedMotion: boolean
  ): void {
    // Dynamic 3D sky-flash PointLight illuminating crescent moon, stars & lanterns
    const cappedStrength = reducedMotion ? lightStrength * 0.35 : lightStrength;
    if (cappedStrength >= flashIntensity * 0.65) {
      flashLight.position.copy(origin);
      flashLight.color.copy(tint).lerp(colIvory, 0.38);
    }
    flashIntensity = Math.min(4.2, Math.max(flashIntensity, cappedStrength));

    // Brief expanding additive shockwave halo
    const sw = shockwaves[nextShockwaveIdx];
    nextShockwaveIdx = (nextShockwaveIdx + 1) % SHOCKWAVE_POOL_SIZE;
    sw.active = true;
    sw.age = 0;
    sw.maxAge = reducedMotion ? 0.65 : 0.48;
    sw.maxScale = haloMaxScale;
    sw.sprite.position.copy(origin);
    sw.sprite.scale.setScalar(0.35);
    sw.mat.color.copy(tint).lerp(colIvory, 0.42);
    sw.mat.opacity = reducedMotion ? 0.28 : 0.68;
    sw.sprite.visible = true;
  }

  // --- 4. 4,200-Spark Pool + Luminous Streaking 3D Trails (LineSegments) ---
  const MAX_SPARKS = 4200;
  const sparkPool: FireworkSpark[] = [];
  for (let i = 0; i < MAX_SPARKS; i++) {
    sparkPool.push({
      active: false,
      pos: new THREE.Vector3(),
      prevPos: new THREE.Vector3(),
      vel: new THREE.Vector3(),
      color: new THREE.Color('#F5DCA4'),
      age: 0,
      maxAge: 1,
      size: 16,
      drag: 1.5,
      gravity: 1.2,
      trailLength: 0.08,
      twinklePhase: Math.random() * Math.PI * 2,
    });
  }
  let nextSparkCursor = 0;

  // Points GPU buffers (glowing spark heads)
  const fwPositions = new Float32Array(MAX_SPARKS * 3);
  const fwColors = new Float32Array(MAX_SPARKS * 3);
  const fwSizes = new Float32Array(MAX_SPARKS);
  const fwAlphas = new Float32Array(MAX_SPARKS);

  const fwGeo = new THREE.BufferGeometry();
  const posAttr = new THREE.BufferAttribute(fwPositions, 3);
  const colAttr = new THREE.BufferAttribute(fwColors, 3);
  const sizeAttr = new THREE.BufferAttribute(fwSizes, 1);
  const alphaAttr = new THREE.BufferAttribute(fwAlphas, 1);
  posAttr.setUsage(THREE.DynamicDrawUsage);
  colAttr.setUsage(THREE.DynamicDrawUsage);
  sizeAttr.setUsage(THREE.DynamicDrawUsage);
  alphaAttr.setUsage(THREE.DynamicDrawUsage);

  fwGeo.setAttribute('position', posAttr);
  fwGeo.setAttribute('aColor', colAttr);
  fwGeo.setAttribute('aSize', sizeAttr);
  fwGeo.setAttribute('aAlpha', alphaAttr);
  geometries.push(fwGeo);

  const fwUniforms = {
    uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
  };

  const fwMat = new THREE.ShaderMaterial({
    uniforms: fwUniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      attribute vec3 aColor;
      attribute float aSize;
      attribute float aAlpha;
      uniform float uPixelRatio;

      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        vColor = aColor;
        vAlpha = aAlpha;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPos;
        gl_PointSize = clamp(aSize * uPixelRatio * (7.4 / max(1.6, -mvPos.z)), 0.0, 74.0);
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        if (vAlpha <= 0.004) discard;
        vec2 uv = gl_PointCoord - 0.5;
        float d = length(uv);
        float core = smoothstep(0.25, 0.0, d);
        float halo = pow(smoothstep(0.5, 0.02, d), 2.0);
        vec3 col = mix(vColor, vec3(1.0, 0.99, 0.95), core * 0.78);
        gl_FragColor = vec4(col, (halo * 0.88 + core * 0.52) * vAlpha);
      }
    `,
  });
  materials.push(fwMat);

  const fwPoints = new THREE.Points(fwGeo, fwMat);
  fwPoints.frustumCulled = false;
  fwPoints.renderOrder = 7;
  group.add(fwPoints);

  // LineSegments GPU buffers (tapered additive glowing 3D streak trails)
  const trailPositions = new Float32Array(MAX_SPARKS * 2 * 3);
  const trailColors = new Float32Array(MAX_SPARKS * 2 * 3);
  const trailAlphas = new Float32Array(MAX_SPARKS * 2);

  const trailGeo = new THREE.BufferGeometry();
  const trailPosAttr = new THREE.BufferAttribute(trailPositions, 3);
  const trailColAttr = new THREE.BufferAttribute(trailColors, 3);
  const trailAlphaAttr = new THREE.BufferAttribute(trailAlphas, 1);
  trailPosAttr.setUsage(THREE.DynamicDrawUsage);
  trailColAttr.setUsage(THREE.DynamicDrawUsage);
  trailAlphaAttr.setUsage(THREE.DynamicDrawUsage);

  trailGeo.setAttribute('position', trailPosAttr);
  trailGeo.setAttribute('aColor', trailColAttr);
  trailGeo.setAttribute('aAlpha', trailAlphaAttr);
  geometries.push(trailGeo);

  const trailMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      attribute vec3 aColor;
      attribute float aAlpha;
      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        vColor = aColor;
        vAlpha = aAlpha;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        if (vAlpha <= 0.004) discard;
        gl_FragColor = vec4(vColor, vAlpha);
      }
    `,
  });
  materials.push(trailMat);

  const fwTrails = new THREE.LineSegments(trailGeo, trailMat);
  fwTrails.frustumCulled = false;
  fwTrails.renderOrder = 6;
  group.add(fwTrails);

  const rockets: FireworkRocket[] = [];
  const secondaryBursts: SecondaryBurstEvent[] = [];

  // Curated romantic editorial pyrotechnic palette
  const colChampagne = new THREE.Color('#F5DCA4');
  const colBlush = new THREE.Color('#F299A8');
  const colIvory = new THREE.Color('#FFF8E8');
  const colRoseGold = new THREE.Color('#F4B8A8');
  const colGoldWillow = new THREE.Color('#FAD888');
  const fwPalette = [colChampagne, colBlush, colIvory, colRoseGold];

  let autoShapeCursor = 0;
  let skyTapStyle: FireworkStyle = 'auto';
  let paletteCursor = 0;

  function resolveConcreteShape(style?: FireworkStyle): ConcreteShellShape {
    const requested = style ?? 'auto';
    if (requested === 'auto') {
      const shape = AUTO_SHELL_CYCLE[autoShapeCursor % AUTO_SHELL_CYCLE.length];
      autoShapeCursor += 1;
      return shape;
    }
    return requested;
  }

  function allocateSpark(): FireworkSpark {
    const s = sparkPool[nextSparkCursor];
    nextSparkCursor = (nextSparkCursor + 1) % MAX_SPARKS;
    return s;
  }

  function spawnCoreFlashSpark(center: THREE.Vector3, size: number, maxAge: number): void {
    const flash = allocateSpark();
    flash.active = true;
    flash.pos.copy(center);
    flash.prevPos.copy(center);
    flash.vel.set(0, 0, 0);
    flash.color.copy(colIvory);
    flash.age = 0;
    flash.maxAge = maxAge;
    flash.size = size;
    flash.drag = 1.0;
    flash.gravity = 0;
    flash.trailLength = 0;
    flash.twinklePhase = 0;
  }

  function emitSphereSparks(
    center: THREE.Vector3,
    count: number,
    primaryCol: THREE.Color,
    secondaryCol: THREE.Color,
    speedScale: number,
    lifeScale: number,
    dragBase: number,
    gravityBase: number,
    trailLength: number
  ): void {
    for (let i = 0; i < count; i++) {
      const s = allocateSpark();
      const u = Math.random();
      const v = Math.random();
      const theta = u * 2.0 * Math.PI;
      const phi = Math.acos(2.0 * v - 1.0);
      const dirX = Math.sin(phi) * Math.cos(theta);
      const dirY = Math.cos(phi);
      const dirZ = Math.sin(phi) * Math.sin(theta);

      const shell = i % 4 === 0 ? 0.56 : 0.88 + Math.random() * 0.28;
      const speed = (2.35 + Math.random() * 1.25) * shell * speedScale;

      s.active = true;
      s.pos.copy(center);
      s.prevPos.copy(center);
      s.vel.set(dirX * speed, dirY * speed, dirZ * speed * 0.78);
      s.color.copy(i % 4 === 0 ? secondaryCol : primaryCol);
      s.age = 0;
      s.maxAge = (1.2 + Math.random() * 0.85) * lifeScale;
      s.size = (i % 4 === 0 ? 18 : 25) + Math.random() * 14;
      s.drag = dragBase + Math.random() * 0.45;
      s.gravity = gravityBase;
      s.trailLength = trailLength;
      s.twinklePhase = Math.random() * Math.PI * 2;
    }
  }

  function detonateShell(
    center: THREE.Vector3,
    shape: ConcreteShellShape,
    primaryCol: THREE.Color,
    secondaryCol: THREE.Color,
    scaleBoost: number,
    reducedMotion: boolean
  ): void {
    const speedMult = (reducedMotion ? 0.34 : 1.0) * scaleBoost;
    const lifeMult = reducedMotion ? 1.35 : 1.0;

    if (shape === 'flower') {
      // Joyful 3D 5-petal golden-champagne & soft-blush blooming star-flower starburst
      const yaw = (Math.random() - 0.5) * 0.48;
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);

      const spawnFlowerLayer = (
        count: number,
        layerScale: number,
        colPrimary: THREE.Color,
        colSecondary: THREE.Color,
        sizeBase: number,
        petalDepth: number
      ): void => {
        for (let i = 0; i < count; i++) {
          const t = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.04;
          // 5-petal blooming star-flower rose curve
          const petalWave = 0.58 + 0.42 * Math.cos(5.0 * t);
          const fx = Math.cos(t) * petalWave;
          const fy = Math.sin(t) * petalWave;
          const fz = (Math.sin(5.0 * t) * 0.14 + (Math.random() - 0.5) * 0.18) * petalDepth;

          const rx = fx * cosY + fz * sinY;
          const rz = -fx * sinY + fz * cosY;

          const s = allocateSpark();
          const speed = (2.6 + Math.random() * 0.34) * layerScale * speedMult;
          s.active = true;
          s.pos.copy(center);
          s.prevPos.copy(center);
          s.vel.set(rx * speed, fy * speed, rz * speed);
          s.color.copy(petalWave > 0.78 ? colPrimary : colSecondary);
          s.age = 0;
          s.maxAge = (1.65 + Math.random() * 0.48) * lifeMult;
          s.size = sizeBase + Math.random() * 10;
          s.drag = 2.0 + Math.random() * 0.25;
          s.gravity = reducedMotion ? 0.14 : 0.45;
          s.trailLength = 0.088;
          s.twinklePhase = Math.random() * Math.PI * 2;
        }
      };

      spawnFlowerLayer(125, 1.04, colChampagne, colBlush, 25, 1.0);
      spawnFlowerLayer(72, 0.66, colIvory, colGoldWillow, 20, 0.65);
      emitSphereSparks(
        center,
        30,
        colIvory,
        colChampagne,
        0.46 * speedMult,
        0.92 * lifeMult,
        1.95,
        0.42,
        0.055
      );
      spawnCoreFlashSpark(center, 72, 0.34);
      triggerSkyFlashAndHalo(center, colChampagne, 4.1, 5.6 * scaleBoost, reducedMotion);
      return;
    }

    if (shape === 'willow') {
      // Long weeping golden champagne hanabi trails cascading gracefully down
      const count = reducedMotion ? 95 : 180;
      for (let i = 0; i < count; i++) {
        const s = allocateSpark();
        const u = Math.random();
        const v = Math.random();
        const theta = u * 2.0 * Math.PI;
        const phi = Math.acos(2.0 * v - 1.0);
        const dirX = Math.sin(phi) * Math.cos(theta);
        const dirY = Math.cos(phi) * 0.85 + 0.18; // Slight upward dome before weeping downward
        const dirZ = Math.sin(phi) * Math.sin(theta);

        const speed = (2.15 + Math.random() * 1.1) * speedMult;
        s.active = true;
        s.pos.copy(center);
        s.prevPos.copy(center);
        s.vel.set(dirX * speed, dirY * speed, dirZ * speed * 0.72);
        s.color.copy(i % 3 === 0 ? colIvory : i % 2 === 0 ? colGoldWillow : colChampagne);
        s.age = 0;
        s.maxAge = (2.25 + Math.random() * 0.65) * lifeMult;
        s.size = 20 + Math.random() * 11;
        s.drag = 0.76 + Math.random() * 0.18;
        s.gravity = reducedMotion ? 0.32 : 1.32;
        s.trailLength = 0.145;
        s.twinklePhase = Math.random() * Math.PI * 2;
      }
      spawnCoreFlashSpark(center, 66, 0.32);
      triggerSkyFlashAndHalo(center, colGoldWillow, 3.7, 5.2 * scaleBoost, reducedMotion);
      return;
    }

    if (shape === 'ring') {
      // Tilted 3D Saturn ring of rose-gold sparks orbiting a bright ivory starburst core
      const tiltX = 0.56 + (Math.random() - 0.5) * 0.24;
      const tiltZ = (Math.random() - 0.5) * 0.62;
      const euler = new THREE.Euler(tiltX, 0, tiltZ, 'XYZ');
      const dir = new THREE.Vector3();

      const ringCount = reducedMotion ? 72 : 124;
      for (let i = 0; i < ringCount; i++) {
        const ang = (i / ringCount) * Math.PI * 2;
        dir.set(Math.cos(ang), (Math.random() - 0.5) * 0.06, Math.sin(ang)).applyEuler(euler);
        const speed = (3.05 + Math.random() * 0.28) * speedMult;

        const s = allocateSpark();
        s.active = true;
        s.pos.copy(center);
        s.prevPos.copy(center);
        s.vel.copy(dir).multiplyScalar(speed);
        s.color.copy(i % 2 === 0 ? colRoseGold : colChampagne);
        s.age = 0;
        s.maxAge = (1.5 + Math.random() * 0.45) * lifeMult;
        s.size = 23 + Math.random() * 10;
        s.drag = 1.65 + Math.random() * 0.22;
        s.gravity = reducedMotion ? 0.2 : 0.72;
        s.trailLength = 0.095;
        s.twinklePhase = Math.random() * Math.PI * 2;
      }

      // Bright luminous ivory starburst core inside the tilted Saturn ring
      emitSphereSparks(
        center,
        reducedMotion ? 40 : 76,
        colIvory,
        colChampagne,
        0.54 * speedMult,
        0.95 * lifeMult,
        1.75,
        reducedMotion ? 0.18 : 0.68,
        0.07
      );
      spawnCoreFlashSpark(center, 70, 0.3);
      triggerSkyFlashAndHalo(center, colRoseGold, 3.8, 5.1 * scaleBoost, reducedMotion);
      return;
    }

    if (shape === 'doublePop') {
      // Large primary bloom + 7 secondary crackling gold-tipped `đốt pháo` mini-bursts ~0.55s later!
      emitSphereSparks(
        center,
        reducedMotion ? 75 : 140,
        primaryCol,
        secondaryCol,
        0.98 * speedMult,
        1.0 * lifeMult,
        1.48,
        reducedMotion ? 0.25 : 0.96,
        0.095
      );

      const subCount = reducedMotion ? 5 : 7;
      for (let k = 0; k < subCount; k++) {
        const ang = (k / subCount) * Math.PI * 2 + Math.random() * 0.35;
        const elev = (Math.random() - 0.35) * 0.75;
        const spd = (2.6 + Math.random() * 0.75) * speedMult;
        secondaryBursts.push({
          pos: center.clone(),
          vel: new THREE.Vector3(
            Math.cos(ang) * Math.cos(elev) * spd,
            Math.sin(elev) * spd + 0.55 * speedMult,
            Math.sin(ang) * Math.cos(elev) * spd * 0.65
          ),
          timer: 0.48 + Math.random() * 0.16,
          color: k % 2 === 0 ? colChampagne : colIvory,
          secondaryColor: colBlush,
          drag: 1.35,
          gravity: reducedMotion ? 0.25 : 0.92,
        });
      }

      spawnCoreFlashSpark(center, 68, 0.3);
      triggerSkyFlashAndHalo(center, primaryCol, 3.9, 5.0 * scaleBoost, reducedMotion);
      return;
    }

    // Default: Dense ~215-spark multi-layered Chrysanthemum sphere
    const outerCount = reducedMotion ? 105 : 215;
    emitSphereSparks(
      center,
      outerCount,
      primaryCol,
      secondaryCol,
      1.06 * speedMult,
      1.08 * lifeMult,
      1.42,
      reducedMotion ? 0.26 : 1.0,
      0.105
    );
    emitSphereSparks(
      center,
      reducedMotion ? 24 : 46,
      colIvory,
      colChampagne,
      0.48 * speedMult,
      0.85 * lifeMult,
      1.8,
      reducedMotion ? 0.18 : 0.65,
      0.06
    );
    spawnCoreFlashSpark(center, 74, 0.32);
    triggerSkyFlashAndHalo(center, primaryCol, 4.0, 5.4 * scaleBoost, reducedMotion);
  }

  function queueRocket(params: {
    startPos: THREE.Vector3;
    vel: THREE.Vector3;
    targetY: number;
    delay: number;
    color: THREE.Color;
    secondaryColor: THREE.Color;
    shape: ConcreteShellShape;
    scaleBoost?: number;
    instantBurst?: boolean;
  }): void {
    rockets.push({
      pos: params.startPos,
      vel: params.vel,
      targetY: params.targetY,
      age: 0,
      delay: params.delay,
      color: params.color.clone(),
      secondaryColor: params.secondaryColor.clone(),
      shape: params.shape,
      scaleBoost: params.scaleBoost ?? 1.0,
      trailTimer: 0,
      instantBurst: params.instantBurst ?? false,
    });
  }

  function triggerFireworks(
    burstCount: number,
    cameraPos: THREE.Vector3,
    reducedMotion: boolean,
    style?: FireworkStyle
  ): void {
    const safeCount = THREE.MathUtils.clamp(Math.round(burstCount || 3), 1, 8);

    for (let i = 0; i < safeCount; i++) {
      const shape = resolveConcreteShape(style);
      const primary = fwPalette[paletteCursor % fwPalette.length];
      const secondary = fwPalette[(paletteCursor + 2) % fwPalette.length];
      paletteCursor += 1;

      const spreadX = (Math.random() - 0.5) * 4.6;
      const targetY = cameraPos.y + 0.6 + (Math.random() - 0.3) * 1.65;
      const z = cameraPos.z - (5.6 + Math.random() * 2.6);

      if (reducedMotion) {
        queueRocket({
          startPos: new THREE.Vector3(cameraPos.x + spreadX * 0.75, targetY, z),
          vel: new THREE.Vector3(0, 0, 0),
          targetY,
          delay: i * 0.35,
          color: primary,
          secondaryColor: secondary,
          shape,
          scaleBoost: 1.0,
          instantBurst: true,
        });
      } else {
        queueRocket({
          startPos: new THREE.Vector3(cameraPos.x + spreadX * 0.62, cameraPos.y - 3.7, z),
          vel: new THREE.Vector3(spreadX * 0.24, 7.1 + Math.random() * 1.5, 0),
          targetY,
          delay: i * 0.24,
          color: primary,
          secondaryColor: secondary,
          shape,
          scaleBoost: shape === 'flower' ? 1.16 : 1.0,
        });
      }
    }
  }

  function triggerGrandShow(cameraPos: THREE.Vector3, reducedMotion: boolean): void {
    // If launched right as the page begins smooth-scrolling from the cinema modal at the top,
    // anchor the Grand Show cleanly inside the midnight finale sky (-18.2) rather than the sunlit hero.
    const inMidnightZone = cameraPos.y <= -14.5;
    const cx = inMidnightZone ? cameraPos.x : 0;
    const cy = inMidnightZone ? cameraPos.y : -18.2;
    const cz = cameraPos.z;

    const launchAt = (
      delay: number,
      offsetX: number,
      offsetY: number,
      depthOffset: number,
      shape: ConcreteShellShape,
      primary: THREE.Color,
      secondary: THREE.Color,
      scaleBoost = 1.0
    ): void => {
      const targetY = cy + offsetY;
      const z = cz - depthOffset;
      if (reducedMotion) {
        queueRocket({
          startPos: new THREE.Vector3(cx + offsetX, targetY, z),
          vel: new THREE.Vector3(0, 0, 0),
          targetY,
          delay,
          color: primary,
          secondaryColor: secondary,
          shape,
          scaleBoost,
          instantBurst: true,
        });
      } else {
        const launchX = cx + offsetX * 0.45;
        const flightTime = 0.72;
        const vx = (cx + offsetX - launchX) / flightTime;
        queueRocket({
          startPos: new THREE.Vector3(launchX, cy - 3.8, z),
          vel: new THREE.Vector3(vx, 7.6 + offsetY * 0.65, 0),
          targetY,
          delay,
          color: primary,
          secondaryColor: secondary,
          shape,
          scaleBoost,
        });
      }
    };

    // Wave 1 (0.0s): Twin angled champagne & blush fountains
    launchAt(0.0, -2.15, 0.75, 6.2, 'chrysanthemum', colChampagne, colIvory, 1.02);
    launchAt(0.18, 2.15, 0.85, 6.2, 'chrysanthemum', colBlush, colChampagne, 1.02);

    // Wave 2 (1.6s): Tilted 3D Saturn Ring + Chrysanthemum pair
    launchAt(1.6, -1.65, 1.15, 6.5, 'ring', colRoseGold, colIvory, 1.08);
    launchAt(1.9, 1.75, 0.95, 6.1, 'chrysanthemum', colChampagne, colBlush, 1.05);

    // Wave 3 (3.4s): Giant Center 3D 5-Petal Star-Flower Shell flanked by golden rings
    launchAt(3.4, 0.0, 1.1, 5.8, 'flower', colChampagne, colBlush, 1.32);
    launchAt(3.75, -2.45, 0.55, 6.8, 'ring', colChampagne, colIvory, 0.88);
    launchAt(3.85, 2.45, 0.55, 6.8, 'ring', colChampagne, colIvory, 0.88);

    // Wave 4 (5.3s): Cascading Golden Willow Waterfall across the sky
    launchAt(5.3, -2.0, 1.35, 6.3, 'willow', colGoldWillow, colIvory, 1.08);
    launchAt(5.55, 0.05, 1.65, 6.0, 'willow', colChampagne, colIvory, 1.16);
    launchAt(5.8, 2.05, 1.35, 6.3, 'willow', colGoldWillow, colChampagne, 1.08);

    // Wave 5 (7.2s): Crackling Double-Pop `đốt pháo` crescendo salvo + grand flower burst!
    launchAt(7.2, -1.9, 0.9, 6.2, 'doublePop', colBlush, colChampagne, 1.08);
    launchAt(7.55, 1.9, 1.0, 6.2, 'doublePop', colChampagne, colIvory, 1.08);
    launchAt(7.9, -0.75, 1.35, 5.9, 'doublePop', colRoseGold, colIvory, 1.12);
    launchAt(8.2, 0.85, 1.25, 5.9, 'flower', colChampagne, colBlush, 1.22);
  }

  function setSkyTapStyle(style: FireworkStyle): void {
    skyTapStyle = style;
  }

  const skyTapRaycaster = new THREE.Raycaster();
  const skyTapNdc = new THREE.Vector2();

  function triggerFireworkAtNdc(
    ndcX: number,
    ndcY: number,
    camera: THREE.PerspectiveCamera,
    reducedMotion: boolean
  ): void {
    skyTapNdc.set(THREE.MathUtils.clamp(ndcX, -1, 1), THREE.MathUtils.clamp(ndcY, -1, 1));
    skyTapRaycaster.setFromCamera(skyTapNdc, camera);
    const { origin, direction } = skyTapRaycaster.ray;
    const targetZ = -2.8;
    const denom = Math.abs(direction.z) > 0.001 ? direction.z : -1;
    const dist = THREE.MathUtils.clamp((targetZ - origin.z) / denom, 2.5, 24.0);
    const burstPoint = origin.clone().addScaledVector(direction, dist);

    const shape = resolveConcreteShape(skyTapStyle);
    const primary = fwPalette[paletteCursor % fwPalette.length];
    const secondary = fwPalette[(paletteCursor + 1) % fwPalette.length];
    paletteCursor += 1;

    detonateShell(
      burstPoint,
      shape,
      primary,
      secondary,
      shape === 'flower' ? 1.14 : 1.0,
      reducedMotion
    );
  }

  function update(time: number, dt: number, scroll: number, reducedMotion: boolean): void {
    const motion = reducedMotion ? 0.14 : 1.0;

    // 1. Ambient floating lanterns bloom swiftly after the brief rainy breath (0.65 -> 1.00)
    const nightVis = THREE.MathUtils.smoothstep(scroll, 0.65, 0.76);
    ambientLanternsGroup.visible = nightVis > 0.005;

    if (ambientLanternsGroup.visible) {
      for (const l of ambientLanterns) {
        l.y += l.speedY * dt * motion;
        if (l.y > lanternMaxY) {
          l.y = lanternMinY;
        }
        const swayX = Math.sin(time * l.swaySpeed * motion + l.phase) * l.swayAmp;
        const swayRotZ = Math.cos(time * l.swaySpeed * motion + l.phase) * 0.065;

        l.group.position.set(l.x + swayX, l.y, l.z);
        l.group.rotation.z = swayRotZ;
        l.group.rotation.y = time * 0.14 * motion + l.phase;

        l.paperMat.uniforms.uTime.value = time;
        l.paperMat.uniforms.uOpacity.value = nightVis;
        l.paperMat.uniforms.uReducedMotion.value = reducedMotion ? 1 : 0;
        l.haloMat.opacity = 0.42 * nightVis;
      }
    }

    // 2. Active Hero Wish Lanterns
    for (let i = heroLanterns.length - 1; i >= 0; i--) {
      const hl = heroLanterns[i];
      hl.age += dt;
      if (hl.age >= hl.maxAge) {
        disposeHeroLantern(hl);
        heroLanterns.splice(i, 1);
        continue;
      }

      const norm = hl.age / hl.maxAge;
      const fadeIn = THREE.MathUtils.smoothstep(norm, 0.0, 0.08);
      const fadeOut = 1.0 - THREE.MathUtils.smoothstep(norm, 0.78, 1.0);
      const alpha = fadeIn * fadeOut;

      hl.group.position.y += hl.speedY * dt * (reducedMotion ? 0.3 : 1.0);
      hl.group.position.x = hl.baseX + Math.sin(time * 0.75 * motion + hl.phase) * 0.28;
      hl.group.rotation.z = Math.cos(time * 0.75 * motion + hl.phase) * 0.05;
      hl.group.rotation.y = Math.sin(time * 0.45 * motion + hl.phase) * 0.18;

      hl.paperMat.uniforms.uTime.value = time;
      hl.paperMat.uniforms.uOpacity.value = alpha;
      hl.paperMat.uniforms.uReducedMotion.value = reducedMotion ? 1 : 0;
      hl.haloMat.opacity = 0.56 * alpha;

      if (hl.tagPivot && hl.tagMat) {
        hl.tagPivot.rotation.z = Math.sin(time * 2.1 * motion + hl.phase) * 0.095;
        hl.tagMat.opacity = 0.96 * alpha;
      }

      if (!reducedMotion && Math.random() < dt * 7.5) {
        const ember = allocateSpark();
        ember.active = true;
        ember.pos.set(
          hl.group.position.x + (Math.random() - 0.5) * 0.16,
          hl.group.position.y - 0.38,
          hl.group.position.z + (Math.random() - 0.5) * 0.16
        );
        ember.prevPos.copy(ember.pos);
        ember.vel.set((Math.random() - 0.5) * 0.25, -0.35 - Math.random() * 0.25, 0);
        ember.color.copy(colChampagne);
        ember.age = 0;
        ember.maxAge = 0.85;
        ember.size = 11;
        ember.drag = 1.2;
        ember.gravity = 0.25;
        ember.trailLength = 0.04;
        ember.twinklePhase = Math.random() * Math.PI * 2;
      }
    }

    // 3. Firework Rockets ascending & detonating into 5 distinct 3D shell shapes
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      if (r.delay > 0) {
        r.delay -= dt;
        continue;
      }

      if (r.instantBurst) {
        detonateShell(r.pos, r.shape, r.color, r.secondaryColor, r.scaleBoost, reducedMotion);
        rockets.splice(i, 1);
        continue;
      }

      r.age += dt;
      r.pos.addScaledVector(r.vel, dt);
      r.vel.y -= 2.35 * dt;

      // Glittering rocket ascent trail
      r.trailTimer += dt;
      if (r.trailTimer >= 0.015) {
        r.trailTimer = 0;
        const ts = allocateSpark();
        ts.active = true;
        ts.pos.copy(r.pos);
        ts.prevPos.copy(r.pos);
        ts.vel.set(
          (Math.random() - 0.5) * 0.4,
          -1.1 - Math.random() * 0.6,
          (Math.random() - 0.5) * 0.4
        );
        ts.color.copy(colChampagne);
        ts.age = 0;
        ts.maxAge = 0.44;
        ts.size = 14;
        ts.drag = 2.0;
        ts.gravity = 0.8;
        ts.trailLength = 0.075;
        ts.twinklePhase = Math.random() * Math.PI * 2;
      }

      if (r.pos.y >= r.targetY || r.vel.y <= 0.35 || r.age > 1.35) {
        detonateShell(r.pos, r.shape, r.color, r.secondaryColor, r.scaleBoost, reducedMotion);
        rockets.splice(i, 1);
      }
    }

    // 4. Secondary Crackling Double-Pop (`đốt pháo`) mini-bursts
    for (let i = secondaryBursts.length - 1; i >= 0; i--) {
      const sb = secondaryBursts[i];
      sb.timer -= dt;
      const damp = Math.exp(-sb.drag * dt);
      sb.vel.multiplyScalar(damp);
      sb.vel.y -= sb.gravity * dt;
      sb.pos.addScaledVector(sb.vel, dt);

      if (sb.timer <= 0) {
        emitSphereSparks(
          sb.pos,
          reducedMotion ? 18 : 38,
          sb.color,
          sb.secondaryColor,
          reducedMotion ? 0.24 : 0.56,
          0.72,
          1.95,
          reducedMotion ? 0.2 : 0.78,
          0.068
        );
        spawnCoreFlashSpark(sb.pos, 38, 0.2);
        triggerSkyFlashAndHalo(sb.pos, sb.color, 2.2, 2.6, reducedMotion);
        secondaryBursts.splice(i, 1);
      }
    }

    // 5. Decay Dynamic 3D Sky-Flash PointLight & Expand Shockwave Halos
    if (flashIntensity > 0.005) {
      flashIntensity *= Math.exp(-dt * 5.2);
      flashLight.intensity = flashIntensity;
    } else if (flashLight.intensity !== 0) {
      flashIntensity = 0;
      flashLight.intensity = 0;
    }

    for (const sw of shockwaves) {
      if (!sw.active) continue;
      sw.age += dt;
      if (sw.age >= sw.maxAge) {
        sw.active = false;
        sw.sprite.visible = false;
        sw.mat.opacity = 0;
        continue;
      }
      const norm = sw.age / sw.maxAge;
      const easeOut = 1.0 - Math.pow(1.0 - norm, 3.0);
      sw.sprite.scale.setScalar(0.35 + easeOut * sw.maxScale);
      sw.mat.opacity = (reducedMotion ? 0.28 : 0.68) * Math.pow(1.0 - norm, 1.85);
    }

    // 6. Update 4,200-Spark Heads & Tapered 3D Streaking Trails GPU Buffers
    let anyActive = false;
    for (let i = 0; i < MAX_SPARKS; i++) {
      const s = sparkPool[i];
      const v0 = i * 2;
      const v1 = v0 + 1;

      if (!s.active) {
        fwAlphas[i] = 0;
        fwSizes[i] = 0;
        trailAlphas[v0] = 0;
        trailAlphas[v1] = 0;
        continue;
      }

      s.age += dt;
      if (s.age >= s.maxAge) {
        s.active = false;
        fwAlphas[i] = 0;
        fwSizes[i] = 0;
        trailAlphas[v0] = 0;
        trailAlphas[v1] = 0;
        continue;
      }

      anyActive = true;
      s.prevPos.copy(s.pos);
      const dampFactor = Math.exp(-s.drag * dt);
      s.vel.multiplyScalar(dampFactor);
      s.vel.y -= s.gravity * dt;
      s.pos.addScaledVector(s.vel, dt);

      const norm = s.age / s.maxAge;
      const twinkle = 0.72 + 0.28 * Math.sin(time * 18.0 + s.twinklePhase);
      const fade = norm < 0.06 ? norm / 0.06 : Math.pow(1.0 - (norm - 0.06) / 0.94, 1.4);
      const headAlpha = fade * twinkle;

      // Update spark head Points attribute
      fwPositions[i * 3] = s.pos.x;
      fwPositions[i * 3 + 1] = s.pos.y;
      fwPositions[i * 3 + 2] = s.pos.z;

      fwColors[i * 3] = s.color.r;
      fwColors[i * 3 + 1] = s.color.g;
      fwColors[i * 3 + 2] = s.color.b;

      fwSizes[i] = s.size * (0.42 + 0.58 * (1.0 - norm));
      fwAlphas[i] = headAlpha;

      // Update tapered 3D LineSegments streak (head -> velocity-swept tail)
      const tailFactor = reducedMotion ? s.trailLength * 0.45 : s.trailLength;
      const tailX = s.pos.x - s.vel.x * tailFactor;
      const tailY = s.pos.y - s.vel.y * tailFactor;
      const tailZ = s.pos.z - s.vel.z * tailFactor;

      trailPositions[v0 * 3] = s.pos.x;
      trailPositions[v0 * 3 + 1] = s.pos.y;
      trailPositions[v0 * 3 + 2] = s.pos.z;

      trailPositions[v1 * 3] = tailX;
      trailPositions[v1 * 3 + 1] = tailY;
      trailPositions[v1 * 3 + 2] = tailZ;

      // Slightly brighter hot-white head blending smoothly to rich primary tail
      trailColors[v0 * 3] = Math.min(1, s.color.r * 0.7 + 0.3);
      trailColors[v0 * 3 + 1] = Math.min(1, s.color.g * 0.7 + 0.3);
      trailColors[v0 * 3 + 2] = Math.min(1, s.color.b * 0.7 + 0.28);

      trailColors[v1 * 3] = s.color.r;
      trailColors[v1 * 3 + 1] = s.color.g;
      trailColors[v1 * 3 + 2] = s.color.b;

      trailAlphas[v0] = headAlpha * 0.85;
      trailAlphas[v1] = headAlpha * 0.05;
    }

    fwPoints.visible = anyActive;
    fwTrails.visible = anyActive;
    if (anyActive) {
      posAttr.needsUpdate = true;
      colAttr.needsUpdate = true;
      sizeAttr.needsUpdate = true;
      alphaAttr.needsUpdate = true;

      trailPosAttr.needsUpdate = true;
      trailColAttr.needsUpdate = true;
      trailAlphaAttr.needsUpdate = true;
    }
  }

  function dispose(): void {
    for (const hl of heroLanterns) {
      disposeHeroLantern(hl);
    }
    heroLanterns.length = 0;
    rockets.length = 0;
    secondaryBursts.length = 0;

    for (const sw of shockwaves) {
      sw.active = false;
      sw.sprite.visible = false;
      group.remove(sw.sprite);
    }
    shockwaves.length = 0;

    flashIntensity = 0;
    flashLight.intensity = 0;
    group.remove(flashLight);

    for (const g of geometries) g.dispose();
    for (const m of materials) m.dispose();
    for (const t of textures) t.dispose();
  }

  return {
    group,
    spawnWishLantern,
    triggerFireworks,
    triggerGrandShow,
    setSkyTapStyle,
    triggerFireworkAtNdc,
    update,
    dispose,
  };
}
