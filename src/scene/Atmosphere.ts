import * as THREE from 'three';
import { createSoftGlowTexture } from './shaders';

interface PetalState {
  x: number;
  y: number;
  z: number;
  speedY: number;
  driftX: number;
  phase: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  rotSpeedX: number;
  rotSpeedY: number;
  scale: number;
}

interface RainStreakState {
  x: number;
  y: number;
  z: number;
  speed: number;
  length: number;
  phase: number;
}

export interface AtmosphereSystem {
  group: THREE.Group;
  update: (time: number, dt: number, scroll: number, reducedMotion: boolean) => void;
  dispose: () => void;
}

/**
 * Atmospheric 3D particle & sculptural elements:
 * 1. Opening & Gallery (0.00 - 0.64): Soft floating golden dust motes & pastel rose petals in 3D
 * 2. Gentle Twilight Lavender-Breeze (0.57 - 0.74): Soft drifting golden/lavender bokeh dust (zero gloomy rainstorm!)
 */
export function createAtmosphere(): AtmosphereSystem {
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const glowTex = createSoftGlowTexture(96);
  textures.push(glowTex);

  // --- 1. Floating Golden Dust Motes (Opening & Gallery: Y = -4 .. +16) ---
  const dustCount = 150;
  const dustPositions = new Float32Array(dustCount * 3);
  const dustSizes = new Float32Array(dustCount);
  const dustPhases = new Float32Array(dustCount);
  const dustColors = new Float32Array(dustCount * 3);

  const dustPalette = [
    new THREE.Color('#F8E2B4'), // warm champagne gold
    new THREE.Color('#FFF6E6'), // luminous cream ivory
    new THREE.Color('#F7D2C8'), // soft peach blush
  ];

  for (let i = 0; i < dustCount; i++) {
    dustPositions[i * 3] = (Math.random() - 0.5) * 14.0;
    dustPositions[i * 3 + 1] = -4.5 + Math.random() * 20.5;
    dustPositions[i * 3 + 2] = -6.5 + Math.random() * 10.5;
    dustSizes[i] = 14.0 + Math.random() * 26.0;
    dustPhases[i] = Math.random() * Math.PI * 2;
    const c = dustPalette[i % dustPalette.length];
    dustColors[i * 3] = c.r;
    dustColors[i * 3 + 1] = c.g;
    dustColors[i * 3 + 2] = c.b;
  }

  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
  dustGeo.setAttribute('aSize', new THREE.BufferAttribute(dustSizes, 1));
  dustGeo.setAttribute('aPhase', new THREE.BufferAttribute(dustPhases, 1));
  dustGeo.setAttribute('aColor', new THREE.BufferAttribute(dustColors, 3));
  geometries.push(dustGeo);

  const dustUniforms = {
    uTime: { value: 0 },
    uOpacity: { value: 1 },
    uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
    uReducedMotion: { value: 0 },
  };

  const dustMat = new THREE.ShaderMaterial({
    uniforms: dustUniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      attribute float aSize;
      attribute float aPhase;
      attribute vec3 aColor;

      uniform float uTime;
      uniform float uPixelRatio;
      uniform float uReducedMotion;

      varying vec3 vColor;
      varying float vTwinkle;

      void main() {
        vColor = aColor;
        float motion = mix(1.0, 0.12, uReducedMotion);
        vec3 p = position;
        p.y += sin(uTime * 0.42 * motion + aPhase) * 0.45 * motion;
        p.x += cos(uTime * 0.31 * motion + aPhase * 1.3) * 0.35 * motion;
        vTwinkle = 0.55 + 0.45 * sin(uTime * 1.6 * motion + aPhase * 2.1);

        vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mvPos;
        gl_PointSize = clamp(aSize * uPixelRatio * (5.8 / max(1.5, -mvPos.z)), 2.0, 38.0);
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      uniform float uOpacity;
      varying vec3 vColor;
      varying float vTwinkle;

      void main() {
        vec2 uv = gl_PointCoord - 0.5;
        float d = length(uv);
        float glow = smoothstep(0.5, 0.04, d);
        glow = pow(glow, 1.7);
        gl_FragColor = vec4(vColor, glow * vTwinkle * uOpacity * 0.72);
      }
    `,
  });
  materials.push(dustMat);

  const dustPoints = new THREE.Points(dustGeo, dustMat);
  dustPoints.frustumCulled = false;
  group.add(dustPoints);

  // --- 2. Pastel Rose Petals Floating in 3D (Opening & Gallery: Y = -2 .. +16) ---
  const petalShape = new THREE.Shape();
  petalShape.moveTo(0, -0.14);
  petalShape.bezierCurveTo(0.13, -0.06, 0.15, 0.09, 0.055, 0.15);
  petalShape.bezierCurveTo(0.015, 0.17, 0.0, 0.13, 0, 0.11);
  petalShape.bezierCurveTo(0, 0.13, -0.015, 0.17, -0.055, 0.15);
  petalShape.bezierCurveTo(-0.15, 0.09, -0.13, -0.06, 0, -0.14);

  const petalGeo = new THREE.ShapeGeometry(petalShape, 12);
  // Gently cup each petal in 3D Z so it catches sunlit highlights softly
  const posAttr = petalGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const px = posAttr.getX(i);
    const py = posAttr.getY(i);
    const cup = (px * px * 2.2 - py * py * 0.9);
    posAttr.setZ(i, cup);
  }
  petalGeo.computeVertexNormals();
  geometries.push(petalGeo);

  const petalMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#FFFFFF'),
    roughness: 0.45,
    metalness: 0.0,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.86,
    clearcoat: 0.18,
    clearcoatRoughness: 0.4,
  });
  materials.push(petalMat);

  const petalCount = 42;
  const petalInstanced = new THREE.InstancedMesh(petalGeo, petalMat, petalCount);
  petalInstanced.frustumCulled = false;

  const petalPalette = [
    new THREE.Color('#F5C4CD'), // pastel rose blush
    new THREE.Color('#F9DDD0'), // warm peach cream
    new THREE.Color('#FCECE2'), // champagne ivory
    new THREE.Color('#F1B8C4'), // soft sakura petal
  ];

  const petals: PetalState[] = [];
  for (let i = 0; i < petalCount; i++) {
    petalInstanced.setColorAt(i, petalPalette[i % petalPalette.length]);
    petals.push({
      x: (Math.random() - 0.5) * 10.5,
      y: -1.5 + Math.random() * 17.5,
      z: -4.2 + Math.random() * 7.6,
      speedY: 0.18 + Math.random() * 0.24,
      driftX: 0.25 + Math.random() * 0.45,
      phase: Math.random() * Math.PI * 2,
      rotX: Math.random() * Math.PI,
      rotY: Math.random() * Math.PI,
      rotZ: Math.random() * Math.PI,
      rotSpeedX: (Math.random() - 0.5) * 0.9,
      rotSpeedY: (Math.random() - 0.5) * 1.1,
      scale: 0.62 + Math.random() * 0.72,
    });
  }
  if (petalInstanced.instanceColor) {
    petalInstanced.instanceColor.needsUpdate = true;
  }
  group.add(petalInstanced);

  // --- 3. Gentle Twilight Lavender-Breeze Drifting Golden/Lavender Bokeh Dust ---
  const rainGroup = new THREE.Group();
  group.add(rainGroup);

  const rainStreakGeo = new THREE.PlaneGeometry(0.06, 0.06);
  geometries.push(rainStreakGeo);

  const rainStreakMat = new THREE.MeshBasicMaterial({
    map: glowTex,
    color: new THREE.Color('#FFFFFF'),
    transparent: true,
    opacity: 0.52,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  materials.push(rainStreakMat);

  const rainCount = 92;
  const rainInstanced = new THREE.InstancedMesh(rainStreakGeo, rainStreakMat, rainCount);
  rainInstanced.frustumCulled = false;

  const rainColors = [
    new THREE.Color('#F5DCA4'), // warm golden dust
    new THREE.Color('#E0D4F5'), // soft lavender breeze
    new THREE.Color('#FCEAD0'), // champagne glow
    new THREE.Color('#F3CEDD'), // gentle blush sparkle
  ];

  const rainStates: RainStreakState[] = [];
  const rainMinY = -12.8;
  const rainMaxY = -5.8;
  const rainSpanY = rainMaxY - rainMinY;

  for (let i = 0; i < rainCount; i++) {
    rainInstanced.setColorAt(i, rainColors[i % rainColors.length]);
    rainStates.push({
      x: (Math.random() - 0.5) * 13.5,
      y: rainMinY + Math.random() * rainSpanY,
      z: -7.0 + Math.random() * 9.0,
      speed: 0.42 + Math.random() * 0.45,
      length: 0.85 + Math.random() * 1.35,
      phase: Math.random() * Math.PI * 2,
    });
  }
  if (rainInstanced.instanceColor) {
    rainInstanced.instanceColor.needsUpdate = true;
  }
  rainGroup.add(rainInstanced);

  // Soft golden & lavender bokeh orbs suspended in the gentle twilight breeze
  const bokehCount = 46;
  const bokehPositions = new Float32Array(bokehCount * 3);
  const bokehSizes = new Float32Array(bokehCount);
  const bokehPhases = new Float32Array(bokehCount);
  const bokehColors = new Float32Array(bokehCount * 3);

  const bokehPalette = [
    new THREE.Color('#DFD2F6'), // soft lavender mist
    new THREE.Color('#F6DFB0'), // warm golden twilight glow
    new THREE.Color('#F3CFE0'), // pastel blush reflection
    new THREE.Color('#FFF3D8'), // champagne light
  ];

  for (let i = 0; i < bokehCount; i++) {
    bokehPositions[i * 3] = (Math.random() - 0.5) * 13.0;
    bokehPositions[i * 3 + 1] = rainMinY + 0.5 + Math.random() * (rainSpanY - 1.0);
    bokehPositions[i * 3 + 2] = -8.5 + Math.random() * 8.5;
    bokehSizes[i] = 44.0 + Math.random() * 86.0;
    bokehPhases[i] = Math.random() * Math.PI * 2;
    const c = bokehPalette[i % bokehPalette.length];
    bokehColors[i * 3] = c.r;
    bokehColors[i * 3 + 1] = c.g;
    bokehColors[i * 3 + 2] = c.b;
  }

  const bokehGeo = new THREE.BufferGeometry();
  bokehGeo.setAttribute('position', new THREE.BufferAttribute(bokehPositions, 3));
  bokehGeo.setAttribute('aSize', new THREE.BufferAttribute(bokehSizes, 1));
  bokehGeo.setAttribute('aPhase', new THREE.BufferAttribute(bokehPhases, 1));
  bokehGeo.setAttribute('aColor', new THREE.BufferAttribute(bokehColors, 3));
  geometries.push(bokehGeo);

  const bokehUniforms = {
    uTime: { value: 0 },
    uOpacity: { value: 0 },
    uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
    uReducedMotion: { value: 0 },
  };

  const bokehMat = new THREE.ShaderMaterial({
    uniforms: bokehUniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      attribute float aSize;
      attribute float aPhase;
      attribute vec3 aColor;
      uniform float uTime;
      uniform float uPixelRatio;
      uniform float uReducedMotion;
      varying vec3 vColor;
      varying float vPulse;

      void main() {
        vColor = aColor;
        float motion = mix(1.0, 0.12, uReducedMotion);
        vec3 p = position;
        p.y -= mod(uTime * 0.18 * motion + aPhase, 1.8) * 0.35;
        p.x += sin(uTime * 0.35 * motion + aPhase) * 0.18;
        vPulse = 0.65 + 0.35 * sin(uTime * 1.1 * motion + aPhase * 1.7);
        vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mvPos;
        gl_PointSize = clamp(aSize * uPixelRatio * (6.2 / max(2.0, -mvPos.z)), 8.0, 110.0);
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      uniform float uOpacity;
      varying vec3 vColor;
      varying float vPulse;

      void main() {
        vec2 uv = gl_PointCoord - 0.5;
        float d = length(uv);
        // Creamy cinematic lens bokeh disc with soft luminous rim
        float disc = smoothstep(0.49, 0.34, d);
        float rim = smoothstep(0.22, 0.42, d) * smoothstep(0.5, 0.40, d);
        float alpha = (disc * 0.42 + rim * 0.25) * vPulse * uOpacity;
        gl_FragColor = vec4(vColor, alpha);
      }
    `,
  });
  materials.push(bokehMat);

  const bokehPoints = new THREE.Points(bokehGeo, bokehMat);
  bokehPoints.frustumCulled = false;
  rainGroup.add(bokehPoints);

  const dummy = new THREE.Object3D();

  function update(time: number, dt: number, scroll: number, reducedMotion: boolean): void {
    const motion = reducedMotion ? 0.14 : 1.0;

    // 1. Golden Dust visibility (0.00 -> 0.64: radiant sunlit opening, gallery & caterpillar)
    const dustVis = 1.0 - THREE.MathUtils.smoothstep(scroll, 0.56, 0.66);
    dustPoints.visible = dustVis > 0.005;
    dustUniforms.uTime.value = time;
    dustUniforms.uOpacity.value = dustVis;
    dustUniforms.uReducedMotion.value = reducedMotion ? 1 : 0;

    // 2. Pastel Rose Petals visibility (0.00 -> 0.60)
    const petalVis = 1.0 - THREE.MathUtils.smoothstep(scroll, 0.50, 0.61);
    petalInstanced.visible = petalVis > 0.005;
    if (petalInstanced.visible) {
      petalMat.opacity = 0.88 * petalVis;
      for (let i = 0; i < petalCount; i++) {
        const p = petals[i];
        p.y -= p.speedY * dt * motion;
        if (p.y < -6.5) {
          p.y = 16.0;
          p.x = (Math.random() - 0.5) * 10.5;
        }
        const swayX = Math.sin(time * 0.72 * motion + p.phase) * p.driftX;
        dummy.position.set(p.x + swayX, p.y, p.z);
        dummy.rotation.set(
          p.rotX + time * p.rotSpeedX * motion,
          p.rotY + time * p.rotSpeedY * motion,
          p.rotZ + Math.sin(time * 0.9 * motion + p.phase) * 0.35
        );
        dummy.scale.setScalar(p.scale);
        dummy.updateMatrix();
        petalInstanced.setMatrixAt(i, dummy.matrix);
      }
      petalInstanced.instanceMatrix.needsUpdate = true;
    }

    // 3. Gentle twilight lavender-breeze golden/lavender bokeh dust (0.57 -> 0.74)
    const rainIn = THREE.MathUtils.smoothstep(scroll, 0.57, 0.63);
    const rainOut = 1.0 - THREE.MathUtils.smoothstep(scroll, 0.67, 0.74);
    const rainVis = rainIn * rainOut;

    rainGroup.visible = rainVis > 0.005;
    if (rainGroup.visible) {
      rainStreakMat.opacity = 0.62 * rainVis;
      bokehUniforms.uTime.value = time;
      bokehUniforms.uOpacity.value = rainVis * 0.74;
      bokehUniforms.uReducedMotion.value = reducedMotion ? 1 : 0;

      for (let i = 0; i < rainCount; i++) {
        const r = rainStates[i];
        const drift = r.speed * dt * (reducedMotion ? 0.16 : 1.0);
        r.y += Math.sin(time * 0.55 + r.phase) * drift * 0.5;
        r.x += drift * 0.65;

        if (r.x > 7.2) {
          r.x = -7.2;
          r.y = rainMinY + Math.random() * rainSpanY;
        }

        const shimmer = 0.72 + 0.28 * Math.sin(time * 2.1 + r.phase);
        dummy.position.set(r.x, r.y, r.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(r.length * (0.85 + shimmer * 0.4));
        dummy.updateMatrix();
        rainInstanced.setMatrixAt(i, dummy.matrix);
      }
      rainInstanced.instanceMatrix.needsUpdate = true;
    }
  }

  function dispose(): void {
    for (const g of geometries) g.dispose();
    for (const m of materials) m.dispose();
    for (const t of textures) t.dispose();
  }

  return {
    group,
    update,
    dispose,
  };
}
