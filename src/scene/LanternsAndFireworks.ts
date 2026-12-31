import * as THREE from 'three';
import {
  createHangingWishTagTexture,
  createLanternPaperMaterial,
  createSoftGlowTexture,
  createWishLabelTexture,
} from './shaders';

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
  trailTimer: number;
}

interface FireworkSpark {
  active: boolean;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  color: THREE.Color;
  age: number;
  maxAge: number;
  size: number;
  drag: number;
  gravity: number;
  twinklePhase: number;
}

export interface LanternsAndFireworksSystem {
  group: THREE.Group;
  spawnWishLantern: (label: string | undefined, cameraPos: THREE.Vector3) => void;
  triggerFireworks: (burstCount: number, cameraPos: THREE.Vector3, reducedMotion: boolean) => void;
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
 * Midnight Velvet-Indigo Chapter (0.76 - 1.00):
 * - Real 3D Glowing Floating Paper Sky Lanterns with warm flickering inner candlelight
 * - spawnWishLantern(label?) launching a bright hero 3D wish lantern from lower viewport
 * - triggerFireworks(burstCount?) launching 3D volumetric champagne, strawberry blush, and ivory fireworks
 */
export function createLanternsAndFireworks(): LanternsAndFireworksSystem {
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const glowTex = createSoftGlowTexture(128);
  textures.push(glowTex);

  // --- Shared 3D Paper Sky Lantern Geometry (authentic rounded-tapered silhouette) ---
  const lanternProfile = [
    new THREE.Vector2(0.18, -0.34), // Open bottom wire rim
    new THREE.Vector2(0.24, -0.18),
    new THREE.Vector2(0.32, 0.04),
    new THREE.Vector2(0.34, 0.22),
    new THREE.Vector2(0.28, 0.36),
    new THREE.Vector2(0.16, 0.43),
    new THREE.Vector2(0.001, 0.45), // Soft domed paper crown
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
    const labelTex = options.label && options.label.trim().length > 0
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

  // --- 1. Ambient Floating Paper Sky Lanterns (layered across midnight depth) ---
  const ambientLanternsGroup = new THREE.Group();
  group.add(ambientLanternsGroup);

  const ambientLanterns: AmbientLantern[] = [];
  const lanternMinY = -24.5;
  const lanternMaxY = -10.5;
  const ambientCount = 28;

  for (let i = 0; i < ambientCount; i++) {
    // Distribute depth from foreground warmth to far distant golden embers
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
    // Cap active hero wish lanterns cleanly so repeated clicks stay silky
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

    // Suspend a delicate translucent warm-cream hanging paper wish tag below the lantern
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

    // Release a delicate warm ember sparkle puff right beneath the launched lantern
    emitSparkCluster(
      new THREE.Vector3(spawnX, spawnY + 0.2, spawnZ),
      18,
      new THREE.Color('#F5DCA4'),
      new THREE.Color('#FFF8E8'),
      1.1,
      1.2
    );
  }

  // --- 3. 3D Volumetric Particle Fireworks Pool ---
  const MAX_SPARKS = 1400;
  const sparkPool: FireworkSpark[] = [];
  for (let i = 0; i < MAX_SPARKS; i++) {
    sparkPool.push({
      active: false,
      pos: new THREE.Vector3(),
      vel: new THREE.Vector3(),
      color: new THREE.Color('#F5DCA4'),
      age: 0,
      maxAge: 1,
      size: 16,
      drag: 1.6,
      gravity: 1.35,
      twinklePhase: Math.random() * Math.PI * 2,
    });
  }
  let nextSparkCursor = 0;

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
        gl_PointSize = clamp(aSize * uPixelRatio * (7.2 / max(1.6, -mvPos.z)), 0.0, 68.0);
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
        float core = smoothstep(0.24, 0.0, d);
        float halo = pow(smoothstep(0.5, 0.02, d), 2.1);
        vec3 col = mix(vColor, vec3(1.0, 0.99, 0.95), core * 0.72);
        gl_FragColor = vec4(col, (halo * 0.85 + core * 0.45) * vAlpha);
      }
    `,
  });
  materials.push(fwMat);

  const fwPoints = new THREE.Points(fwGeo, fwMat);
  fwPoints.frustumCulled = false;
  fwPoints.renderOrder = 6;
  group.add(fwPoints);

  const rockets: FireworkRocket[] = [];

  // Curated editorial celebration palette: champagne, strawberry blush, ivory
  const fwPalette = [
    new THREE.Color('#F5DCA4'), // champagne gold
    new THREE.Color('#F299A8'), // strawberry blush
    new THREE.Color('#FFF8E8'), // luminous ivory
  ];

  function allocateSpark(): FireworkSpark {
    const s = sparkPool[nextSparkCursor];
    nextSparkCursor = (nextSparkCursor + 1) % MAX_SPARKS;
    return s;
  }

  function emitSparkCluster(
    center: THREE.Vector3,
    count: number,
    primaryCol: THREE.Color,
    secondaryCol: THREE.Color,
    speedScale: number,
    lifeScale: number
  ): void {
    for (let i = 0; i < count; i++) {
      const s = allocateSpark();
      // Uniform spherical 3D distribution (Fibonacci-like + slight organic jitter)
      const u = Math.random();
      const v = Math.random();
      const theta = u * 2.0 * Math.PI;
      const phi = Math.acos(2.0 * v - 1.0);
      const dirX = Math.sin(phi) * Math.cos(theta);
      const dirY = Math.cos(phi);
      const dirZ = Math.sin(phi) * Math.sin(theta);

      // Double-shell volumetric burst (outer chrysanthemum + inner golden heart)
      const shell = i % 4 === 0 ? 0.54 : 0.88 + Math.random() * 0.28;
      const speed = (2.1 + Math.random() * 1.15) * shell * speedScale;

      s.active = true;
      s.pos.copy(center);
      s.vel.set(dirX * speed, dirY * speed, dirZ * speed * 0.72);
      s.color.copy(i % 4 === 0 ? secondaryCol : primaryCol);
      s.age = 0;
      s.maxAge = (1.15 + Math.random() * 0.85) * lifeScale;
      s.size = (i % 4 === 0 ? 18 : 24) + Math.random() * 14;
      s.drag = 1.45 + Math.random() * 0.5;
      s.gravity = 1.05 * speedScale;
      s.twinklePhase = Math.random() * Math.PI * 2;
    }

    // Soft central radial flash spark
    const flash = allocateSpark();
    flash.active = true;
    flash.pos.copy(center);
    flash.vel.set(0, 0, 0);
    flash.color.copy(new THREE.Color('#FFF8E8'));
    flash.age = 0;
    flash.maxAge = 0.28 * lifeScale;
    flash.size = 64;
    flash.drag = 1.0;
    flash.gravity = 0;
    flash.twinklePhase = 0;
  }

  function triggerFireworks(
    burstCount: number,
    cameraPos: THREE.Vector3,
    reducedMotion: boolean
  ): void {
    const safeCount = THREE.MathUtils.clamp(Math.round(burstCount || 3), 1, 8);

    for (let i = 0; i < safeCount; i++) {
      const primary = fwPalette[i % fwPalette.length];
      const secondary = fwPalette[(i + 2) % fwPalette.length];
      const spreadX = (Math.random() - 0.5) * 4.4;
      const targetY = cameraPos.y + 0.55 + (Math.random() - 0.3) * 1.65;
      const z = cameraPos.z - (5.6 + Math.random() * 2.8);

      if (reducedMotion) {
        // Gentle calm constellation sparkle bloom with minimal motion
        emitSparkCluster(
          new THREE.Vector3(cameraPos.x + spreadX * 0.8, targetY, z),
          64,
          primary,
          secondary,
          0.26,
          1.45
        );
      } else {
        rockets.push({
          pos: new THREE.Vector3(cameraPos.x + spreadX * 0.65, cameraPos.y - 3.6, z),
          vel: new THREE.Vector3(spreadX * 0.18, 6.8 + Math.random() * 1.6, 0),
          targetY,
          age: 0,
          delay: i * 0.22,
          color: primary.clone(),
          secondaryColor: secondary.clone(),
          trailTimer: 0,
        });
      }
    }
  }

  let skyTapBurstIdx = 0;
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

    const primary = fwPalette[skyTapBurstIdx % fwPalette.length];
    const secondary = fwPalette[(skyTapBurstIdx + 1) % fwPalette.length];
    skyTapBurstIdx += 1;

    if (reducedMotion) {
      emitSparkCluster(burstPoint, 68, primary, secondary, 0.28, 1.45);
    } else {
      emitSparkCluster(burstPoint, 118, primary, secondary, 0.96, 1.05);
      // Celebratory gold-tipped sparkler ("đốt pháo") crackling champagne-ivory inner halo
      emitSparkCluster(
        burstPoint,
        36,
        new THREE.Color('#FFF8E8'),
        new THREE.Color('#F5DCA4'),
        0.48,
        0.82
      );
    }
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

    // 2. Active Hero Wish Lanterns (visible at any scroll position when user launches a wish!)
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

      // Occasional trailing golden ember beneath hero lantern
      if (!reducedMotion && Math.random() < dt * 7.5) {
        const ember = allocateSpark();
        ember.active = true;
        ember.pos.set(
          hl.group.position.x + (Math.random() - 0.5) * 0.16,
          hl.group.position.y - 0.38,
          hl.group.position.z + (Math.random() - 0.5) * 0.16
        );
        ember.vel.set((Math.random() - 0.5) * 0.25, -0.35 - Math.random() * 0.25, 0);
        ember.color.set('#F5DCA4');
        ember.age = 0;
        ember.maxAge = 0.85;
        ember.size = 11;
        ember.drag = 1.2;
        ember.gravity = 0.25;
        ember.twinklePhase = Math.random() * Math.PI * 2;
      }
    }

    // 3. Firework Rockets ascending & bursting into 3D spherical volumetric blooms
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      if (r.delay > 0) {
        r.delay -= dt;
        continue;
      }
      r.age += dt;
      r.pos.addScaledVector(r.vel, dt);
      r.vel.y -= 2.4 * dt;

      // Emit glittering champagne rocket trail sparks
      r.trailTimer += dt;
      if (r.trailTimer >= 0.018) {
        r.trailTimer = 0;
        const ts = allocateSpark();
        ts.active = true;
        ts.pos.copy(r.pos);
        ts.vel.set(
          (Math.random() - 0.5) * 0.35,
          -0.8 - Math.random() * 0.5,
          (Math.random() - 0.5) * 0.35
        );
        ts.color.set('#F5DCA4');
        ts.age = 0;
        ts.maxAge = 0.42;
        ts.size = 13;
        ts.drag = 2.0;
        ts.gravity = 0.8;
        ts.twinklePhase = Math.random() * Math.PI * 2;
      }

      if (r.pos.y >= r.targetY || r.vel.y <= 0.35 || r.age > 1.35) {
        emitSparkCluster(r.pos, 112, r.color, r.secondaryColor, 1.0, 1.0);
        rockets.splice(i, 1);
      }
    }

    // 4. Update Firework Spark Pool GPU buffers
    let anyActive = false;
    for (let i = 0; i < MAX_SPARKS; i++) {
      const s = sparkPool[i];
      if (!s.active) {
        fwAlphas[i] = 0;
        fwSizes[i] = 0;
        continue;
      }

      s.age += dt;
      if (s.age >= s.maxAge) {
        s.active = false;
        fwAlphas[i] = 0;
        fwSizes[i] = 0;
        continue;
      }

      anyActive = true;
      const dampFactor = Math.exp(-s.drag * dt);
      s.vel.multiplyScalar(dampFactor);
      s.vel.y -= s.gravity * dt;
      s.pos.addScaledVector(s.vel, dt);

      const norm = s.age / s.maxAge;
      const twinkle = 0.72 + 0.28 * Math.sin(time * 16.0 + s.twinklePhase);
      const fade = norm < 0.08 ? norm / 0.08 : Math.pow(1.0 - (norm - 0.08) / 0.92, 1.45);

      fwPositions[i * 3] = s.pos.x;
      fwPositions[i * 3 + 1] = s.pos.y;
      fwPositions[i * 3 + 2] = s.pos.z;

      fwColors[i * 3] = s.color.r;
      fwColors[i * 3 + 1] = s.color.g;
      fwColors[i * 3 + 2] = s.color.b;

      fwSizes[i] = s.size * (0.42 + 0.58 * (1.0 - norm));
      fwAlphas[i] = fade * twinkle;
    }

    fwPoints.visible = anyActive;
    if (anyActive) {
      posAttr.needsUpdate = true;
      colAttr.needsUpdate = true;
      sizeAttr.needsUpdate = true;
      alphaAttr.needsUpdate = true;
    }
  }

  function dispose(): void {
    for (const hl of heroLanterns) {
      disposeHeroLantern(hl);
    }
    heroLanterns.length = 0;
    rockets.length = 0;

    for (const g of geometries) g.dispose();
    for (const m of materials) m.dispose();
    for (const t of textures) t.dispose();
  }

  return {
    group,
    spawnWishLantern,
    triggerFireworks,
    triggerFireworkAtNdc,
    update,
    dispose,
  };
}
