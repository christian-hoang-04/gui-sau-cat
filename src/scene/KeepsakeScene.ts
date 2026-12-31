import * as THREE from 'three';
import type {
  FireworkStyle,
  KeepsakeSceneController,
  KeepsakeSceneOptions,
  SceneCallbacks,
  SceneFigureKind,
  ScenePhotoInput,
} from './types';
import { createPainterlySkyDome, createWarmStudioEnvironment } from './shaders';
import { createArtFrames } from './ArtFrames';
import { createCaterpillarIsland } from './CaterpillarIsland';
import { createSculptedFigures, type SculptedFigureKind } from './Figures';
import { createAtmosphere } from './Atmosphere';
import { createLanternsAndFireworks } from './LanternsAndFireworks';

export type {
  FireworkStyle,
  SceneFigureKind,
  ScenePhotoInput,
  SceneCallbacks,
  KeepsakeSceneOptions,
  KeepsakeSceneController,
};

const NOOP_CONTROLLER: KeepsakeSceneController = {
  setScrollProgress: () => undefined,
  feedCaterpillar: () => undefined,
  triggerFireworks: () => undefined,
  triggerGrandShow: () => undefined,
  setSkyTapStyle: () => undefined,
  spawnWishLantern: () => undefined,
  dispose: () => undefined,
};

// Scroll progress -> camera Y keyframes aligned with sunlit opening, dynamic N-photo 3D arc,
// smiling caterpillar + strawberry matcha cup, brief gentle rainy breath, blush wax-seal letter,
// and festive candlelit midnight sky (crescent moon, pastel clay stars/hearts, lanterns & fireworks).
const CAMERA_Y_KNOTS: ReadonlyArray<readonly [number, number]> = [
  [0.0, 12.1],   // Opening: sunlit cream-peach sky + smiling 3D golden sun
  [0.14, 8.45],  // Start of dynamic curved 3D photo gallery arc
  [0.50, -1.65], // End of dynamic curved 3D photo gallery arc
  [0.57, -5.25], // Expressive smiling 3D `sâu cát` caterpillar + 3D strawberry matcha cup
  [0.65, -9.25], // Brief, gentle pastel-indigo rainy breath
  [0.76, -13.2], // Floating blush keepsake envelope / 3D rose wax seal
  [0.88, -17.3], // Festive midnight sky: smiling crescent moon, pastel stars/hearts & lanterns
  [1.0, -19.8],  // Midnight finale & 3D volumetric fireworks
];

function sampleCameraY(scroll: number): number {
  const s = THREE.MathUtils.clamp(scroll, 0, 1);
  for (let i = 0; i < CAMERA_Y_KNOTS.length - 1; i++) {
    const [s0, y0] = CAMERA_Y_KNOTS[i];
    const [s1, y1] = CAMERA_Y_KNOTS[i + 1];
    if (s <= s1) {
      const t = (s - s0) / Math.max(0.0001, s1 - s0);
      const smoothT = t * 0.74 + t * t * (3 - 2 * t) * 0.26;
      return THREE.MathUtils.lerp(y0, y1, smoothT);
    }
  }
  return CAMERA_Y_KNOTS[CAMERA_Y_KNOTS.length - 1][1];
}

export function mountKeepsakeScene(
  container: HTMLElement,
  options: KeepsakeSceneOptions
): KeepsakeSceneController {
  const { photos, reducedMotion, callbacks } = options;

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
  } catch {
    return { ...NOOP_CONTROLLER };
  }

  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const canvas = renderer.domElement;
  canvas.style.display = 'block';
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.touchAction = 'pan-y';
  container.appendChild(canvas);

  const scene = new THREE.Scene();

  // Procedural boutique-studio warm pastel-gold PMREM environment reflections
  const studioEnvRT = createWarmStudioEnvironment(renderer);
  scene.environment = studioEnvRT.texture;
  scene.environmentIntensity = 0.85;

  const camera = new THREE.PerspectiveCamera(44, 1, 0.1, 180);
  camera.position.set(0, CAMERA_Y_KNOTS[0][1], 7.4);

  // --- Cohesive Evolving Gallery Lighting Rig ---
  const hemiLight = new THREE.HemisphereLight('#FFF8EE', '#DFCBB8', 1.38);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight('#FFF3E0', 1.48);
  keyLight.position.set(4.5, 9.0, 7.5);
  scene.add(keyLight);

  const blushRimLight = new THREE.DirectionalLight('#F9CFD7', 0.68);
  blushRimLight.position.set(-5.5, 2.5, 4.0);
  scene.add(blushRimLight);

  const warmBounceLight = new THREE.PointLight('#FFCC86', 0.0, 18, 1.5);
  warmBounceLight.position.set(0, -17.0, 1.5);
  scene.add(warmBounceLight);

  // --- Scene Subsystems ---
  const skyDome = createPainterlySkyDome();
  scene.add(skyDome.mesh);

  const artFrames = createArtFrames(photos, renderer.capabilities.getMaxAnisotropy());
  scene.add(artFrames.group);

  const caterpillarIsland = createCaterpillarIsland();
  scene.add(caterpillarIsland.group);

  const sculptedFigures = createSculptedFigures();
  scene.add(sculptedFigures.group);

  const atmosphere = createAtmosphere();
  scene.add(atmosphere.group);

  const lanternsAndFireworks = createLanternsAndFireworks();
  scene.add(lanternsAndFireworks.group);

  const interactiveMeshes: THREE.Object3D[] = [
    ...artFrames.interactiveMeshes,
    ...caterpillarIsland.interactiveMeshes,
    ...sculptedFigures.interactiveMeshes,
  ];

  // --- Responsive Layout & Camera Framing (tuned for 390x844 mobile & 1440x900 desktop) ---
  let baseCameraZ = 7.4;

  function resize(): void {
    const rect = container.getBoundingClientRect();
    const width = Math.max(1, Math.floor(rect.width || window.innerWidth || 1));
    const height = Math.max(1, Math.floor(rect.height || window.innerHeight || 1));
    const aspect = width / height;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);

    camera.aspect = aspect;
    camera.fov = aspect < 0.72 ? 46 : 44;
    camera.updateProjectionMatrix();

    const mobileBlend = THREE.MathUtils.clamp((1.05 - aspect) / 0.55, 0, 1);
    baseCameraZ = THREE.MathUtils.lerp(7.35, 9.85, mobileBlend);

    const vFovRad = THREE.MathUtils.degToRad(camera.fov);
    const visibleHeight = 2 * Math.tan(vFovRad * 0.5) * baseCameraZ;
    const visibleWidth = visibleHeight * aspect;

    artFrames.updateLayout(aspect, visibleWidth);
    caterpillarIsland.updateLayout(aspect, visibleWidth);
    sculptedFigures.updateLayout(aspect, visibleWidth);
  }

  resize();

  let resizeObserver: ResizeObserver | null = null;
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(() => resize());
    resizeObserver.observe(container);
  }
  window.addEventListener('resize', resize);

  // --- Pointer Parallax & Raycast Interaction ---
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2(99, 99);
  let targetPointerX = 0;
  let targetPointerY = 0;
  let smoothPointerX = 0;
  let smoothPointerY = 0;

  let pointerDownX = 0;
  let pointerDownY = 0;
  let pointerDownActive = false;

  function updateNdcFromClient(clientX: number, clientY: number): boolean {
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return false;
    const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -((clientY - rect.top) / rect.height) * 2 + 1;
    pointerNdc.set(nx, ny);
    return nx >= -1 && nx <= 1 && ny >= -1 && ny <= 1;
  }

  type RaycastHitResult =
    | { type: 'photo'; index: number }
    | { type: 'caterpillar' }
    | { type: 'figure'; kind: SculptedFigureKind }
    | null;

  function performRaycastHit(): RaycastHitResult {
    raycaster.setFromCamera(pointerNdc, camera);
    const hits = raycaster.intersectObjects(interactiveMeshes, false);
    for (const hit of hits) {
      let cur: THREE.Object3D | null = hit.object;
      let isVisible = true;
      while (cur) {
        if (!cur.visible) {
          isVisible = false;
          break;
        }
        cur = cur.parent;
      }
      if (!isVisible) continue;

      const data = hit.object.userData as {
        interactiveType?: string;
        photoIndex?: number;
        figureKind?: SculptedFigureKind;
      };
      if (data.interactiveType === 'photo' && typeof data.photoIndex === 'number') {
        return { type: 'photo', index: data.photoIndex };
      }
      if (data.interactiveType === 'caterpillar') {
        return { type: 'caterpillar' };
      }
      if (data.interactiveType === 'figure' && data.figureKind) {
        return { type: 'figure', kind: data.figureKind };
      }
    }
    return null;
  }

  function onWindowPointerMove(e: PointerEvent): void {
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    targetPointerX = THREE.MathUtils.clamp((e.clientX / w) * 2 - 1, -1, 1);
    targetPointerY = THREE.MathUtils.clamp(-((e.clientY / h) * 2 - 1), -1, 1);
  }

  function onCanvasPointerMove(e: PointerEvent): void {
    if (e.pointerType === 'touch') return;
    if (!updateNdcFromClient(e.clientX, e.clientY)) {
      artFrames.setHoveredIndex(null);
      caterpillarIsland.setHovered(false);
      sculptedFigures.setHoveredFigure(null);
      canvas.style.cursor = 'default';
      return;
    }

    const hit = performRaycastHit();
    if (hit?.type === 'photo') {
      artFrames.setHoveredIndex(hit.index);
      caterpillarIsland.setHovered(false);
      sculptedFigures.setHoveredFigure(null);
      canvas.style.cursor = 'pointer';
    } else if (hit?.type === 'caterpillar') {
      artFrames.setHoveredIndex(null);
      caterpillarIsland.setHovered(true);
      sculptedFigures.setHoveredFigure(null);
      canvas.style.cursor = 'pointer';
    } else if (hit?.type === 'figure') {
      artFrames.setHoveredIndex(null);
      caterpillarIsland.setHovered(false);
      sculptedFigures.setHoveredFigure(hit.kind);
      canvas.style.cursor = 'pointer';
    } else {
      artFrames.setHoveredIndex(null);
      caterpillarIsland.setHovered(false);
      sculptedFigures.setHoveredFigure(null);
      // Show subtle pointer cue over the interactive midnight sky when tap-fireworks are active
      canvas.style.cursor = currentScroll >= 0.78 ? 'pointer' : 'default';
    }
  }

  function onCanvasPointerLeave(): void {
    artFrames.setHoveredIndex(null);
    caterpillarIsland.setHovered(false);
    sculptedFigures.setHoveredFigure(null);
    canvas.style.cursor = 'default';
  }

  function onCanvasPointerDown(e: PointerEvent): void {
    pointerDownActive = true;
    pointerDownX = e.clientX;
    pointerDownY = e.clientY;
  }

  function onCanvasPointerUp(e: PointerEvent): void {
    if (!pointerDownActive) return;
    pointerDownActive = false;

    const travel = Math.hypot(e.clientX - pointerDownX, e.clientY - pointerDownY);
    if (travel > 12) return;

    if (!updateNdcFromClient(e.clientX, e.clientY)) return;
    const hit = performRaycastHit();
    if (hit?.type === 'photo') {
      artFrames.pulseFrame(hit.index);
      callbacks?.onSelectPhoto?.(hit.index);
    } else if (hit?.type === 'caterpillar') {
      caterpillarIsland.triggerTapBounce();
      sculptedFigures.cheerMatchaCup();
      callbacks?.onCaterpillarTap?.();
    } else if (hit?.type === 'figure') {
      sculptedFigures.triggerFigureTap(hit.kind);
      callbacks?.onFigureTap?.(hit.kind);
    } else if (currentScroll >= 0.78) {
      // Tap anywhere in empty midnight sky -> volumetric 3D firework bloom right at tap point!
      lanternsAndFireworks.triggerFireworkAtNdc(
        pointerNdc.x,
        pointerNdc.y,
        camera,
        reducedMotion
      );
      callbacks?.onSkyFireworkTap?.();
    }
  }

  window.addEventListener('pointermove', onWindowPointerMove, { passive: true });
  canvas.addEventListener('pointermove', onCanvasPointerMove, { passive: true });
  canvas.addEventListener('pointerleave', onCanvasPointerLeave);
  canvas.addEventListener('pointerdown', onCanvasPointerDown, { passive: true });
  canvas.addEventListener('pointerup', onCanvasPointerUp);

  // --- Lighting Color Interpolation Scratch Colors ---
  const colDaySky = new THREE.Color('#FFF8EE');
  const colRainSky = new THREE.Color('#9AAED1');
  const colNightSky = new THREE.Color('#667298');

  const colDayGround = new THREE.Color('#DFCBB8');
  const colRainGround = new THREE.Color('#343F5A');
  const colNightGround = new THREE.Color('#322434');

  const colKeyDay = new THREE.Color('#FFF3E0');
  const colKeyRain = new THREE.Color('#C4D3EE');
  const colKeyNight = new THREE.Color('#FFD29C');

  const scratchSky = new THREE.Color();
  const scratchGround = new THREE.Color();
  const scratchKey = new THREE.Color();

  // --- Scroll & Animation Loop State ---
  let targetScroll = 0;
  let currentScroll = 0;
  let elapsedTime = 0;
  let lastTimestamp = performance.now();
  let rafId: number | null = null;
  let isDisposed = false;

  function renderFrame(now: number): void {
    if (isDisposed) return;

    const rawDt = (now - lastTimestamp) / 1000;
    lastTimestamp = now;
    const dt = Math.min(Math.max(rawDt, 0.001), 0.05);
    elapsedTime += dt;

    const scrollDamp = reducedMotion ? 1.0 : 1 - Math.exp(-dt * 9.5);
    currentScroll = THREE.MathUtils.lerp(currentScroll, targetScroll, scrollDamp);

    const ptrDamp = 1 - Math.exp(-dt * 5.5);
    smoothPointerX = THREE.MathUtils.lerp(smoothPointerX, targetPointerX, ptrDamp);
    smoothPointerY = THREE.MathUtils.lerp(smoothPointerY, targetPointerY, ptrDamp);

    const motion = reducedMotion ? 0.14 : 1.0;
    const camY = sampleCameraY(currentScroll);
    const camX =
      smoothPointerX * 0.36 * motion + Math.sin(currentScroll * Math.PI * 2.0) * 0.18 * motion;
    const camZ = baseCameraZ + Math.sin(currentScroll * Math.PI) * 0.32 * motion;

    camera.position.set(camX, camY + smoothPointerY * 0.18 * motion, camZ);
    camera.lookAt(camX * 0.35, camY - 0.12, 0);

    skyDome.mesh.position.copy(camera.position);
    skyDome.uniforms.uScroll.value = currentScroll;
    skyDome.uniforms.uTime.value = elapsedTime;
    skyDome.uniforms.uReducedMotion.value = reducedMotion ? 1 : 0;

    // Evolve lighting cleanly with compressed brief rain & fast candlelit bloom
    const wRain = THREE.MathUtils.smoothstep(currentScroll, 0.57, 0.635);
    const wNight = THREE.MathUtils.smoothstep(currentScroll, 0.675, 0.77);

    scratchSky.copy(colDaySky).lerp(colRainSky, wRain).lerp(colNightSky, wNight);
    scratchGround.copy(colDayGround).lerp(colRainGround, wRain).lerp(colNightGround, wNight);
    scratchKey.copy(colKeyDay).lerp(colKeyRain, wRain).lerp(colKeyNight, wNight);

    hemiLight.color.copy(scratchSky);
    hemiLight.groundColor.copy(scratchGround);
    hemiLight.intensity = THREE.MathUtils.lerp(1.4, 0.76, wRain * 0.65 + wNight * 0.35);

    keyLight.color.copy(scratchKey);
    keyLight.intensity = THREE.MathUtils.lerp(1.46, 0.88, wRain * 0.55 + wNight * 0.45);
    keyLight.position.set(4.5, camY + 5.5, 7.5);

    blushRimLight.intensity = THREE.MathUtils.lerp(0.7, 0.34, wRain);
    blushRimLight.position.set(-5.5, camY + 2.0, 4.0);

    warmBounceLight.position.set(camX, camY - 1.2, 1.5);
    warmBounceLight.intensity = wNight * 1.55;

    // Gently dial studio environment reflections from sunlit sheen (0.85) to candlelit velvet (0.62)
    scene.environmentIntensity = THREE.MathUtils.lerp(0.85, 0.62, wNight);

    // Update all 3D subsystems
    artFrames.update(
      elapsedTime,
      dt,
      currentScroll,
      camY,
      smoothPointerX,
      smoothPointerY,
      reducedMotion
    );
    caterpillarIsland.update(
      elapsedTime,
      dt,
      currentScroll,
      smoothPointerX,
      smoothPointerY,
      reducedMotion
    );
    sculptedFigures.update(
      elapsedTime,
      dt,
      currentScroll,
      smoothPointerX,
      smoothPointerY,
      reducedMotion
    );
    atmosphere.update(elapsedTime, dt, currentScroll, reducedMotion);
    lanternsAndFireworks.update(elapsedTime, dt, currentScroll, reducedMotion);

    renderer.render(scene, camera);
    rafId = window.requestAnimationFrame(renderFrame);
  }

  function startLoop(): void {
    if (isDisposed || rafId !== null || document.hidden) return;
    lastTimestamp = performance.now();
    rafId = window.requestAnimationFrame(renderFrame);
  }

  function stopLoop(): void {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function onVisibilityChange(): void {
    if (document.hidden) {
      stopLoop();
    } else {
      startLoop();
    }
  }

  document.addEventListener('visibilitychange', onVisibilityChange);
  startLoop();

  return {
    setScrollProgress(progress: number): void {
      if (isDisposed) return;
      targetScroll = THREE.MathUtils.clamp(Number.isFinite(progress) ? progress : 0, 0, 1);
      if (reducedMotion) {
        currentScroll = targetScroll;
      }
    },

    feedCaterpillar(): void {
      if (isDisposed) return;
      caterpillarIsland.feedCaterpillar();
      sculptedFigures.cheerMatchaCup();
    },

    triggerFireworks(burstCount = 3, style?: FireworkStyle): void {
      if (isDisposed) return;
      lanternsAndFireworks.triggerFireworks(burstCount, camera.position, reducedMotion, style);
    },

    triggerGrandShow(): void {
      if (isDisposed) return;
      lanternsAndFireworks.triggerGrandShow(camera.position, reducedMotion);
    },

    setSkyTapStyle(style: FireworkStyle): void {
      if (isDisposed) return;
      lanternsAndFireworks.setSkyTapStyle(style);
    },

    spawnWishLantern(label?: string): void {
      if (isDisposed) return;
      lanternsAndFireworks.spawnWishLantern(label, camera.position);
    },

    dispose(): void {
      if (isDisposed) return;
      isDisposed = true;
      stopLoop();

      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onWindowPointerMove);
      canvas.removeEventListener('pointermove', onCanvasPointerMove);
      canvas.removeEventListener('pointerleave', onCanvasPointerLeave);
      canvas.removeEventListener('pointerdown', onCanvasPointerDown);
      canvas.removeEventListener('pointerup', onCanvasPointerUp);

      if (resizeObserver) {
        resizeObserver.disconnect();
        resizeObserver = null;
      }

      skyDome.dispose();
      artFrames.dispose();
      caterpillarIsland.dispose();
      sculptedFigures.dispose();
      atmosphere.dispose();
      lanternsAndFireworks.dispose();

      scene.environment = null;
      studioEnvRT.dispose();
      scene.clear();
      renderer.dispose();

      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    },
  };
}
