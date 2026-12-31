import * as THREE from 'three';

/**
 * Painterly GLSL Atmospheric Sky Dome
 * Joyful, sunlit, rosy progression with a brief gentle pastel-indigo rainy breath:
 *   0.00 - 0.56 : Radiant sunlit warm cream-peach, champagne & rosy-linen glow (#FAF1E4 -> #F4DEC9)
 *   0.58 - 0.68 : Brief, gentle pastel-indigo rainy mist breath (#263248 -> #3A4660)
 *   0.68 - 1.00 : Warm candlelit velvet-indigo midnight sky (#14192C -> #1E1D34) with twinkling stars
 */
export function createPainterlySkyDome(): {
  mesh: THREE.Mesh;
  uniforms: {
    uScroll: { value: number };
    uTime: { value: number };
    uReducedMotion: { value: number };
  };
  dispose: () => void;
} {
  const uniforms = {
    uScroll: { value: 0 },
    uTime: { value: 0 },
    uReducedMotion: { value: 0 },
  };

  const vertexShader = /* glsl */ `
    varying vec3 vLocalPos;
    void main() {
      vLocalPos = normalize(position);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `;

  const fragmentShader = /* glsl */ `
    precision highp float;

    uniform float uScroll;
    uniform float uTime;
    uniform float uReducedMotion;

    varying vec3 vLocalPos;

    float hash21(vec2 p) {
      p = fract(p * vec2(123.34, 456.21));
      p += dot(p, p + 45.32);
      return fract(p.x * p.y);
    }

    float noise2D(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      float a = hash21(i);
      float b = hash21(i + vec2(1.0, 0.0));
      float c = hash21(i + vec2(0.0, 1.0));
      float d = hash21(i + vec2(1.0, 1.0));
      return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
    }

    float fbm(vec2 p) {
      float v = 0.0;
      float amp = 0.5;
      mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
      for (int i = 0; i < 4; i++) {
        v += amp * noise2D(p);
        p = rot * p * 2.03 + vec2(13.1, 7.7);
        amp *= 0.5;
      }
      return v;
    }

    void main() {
      vec3 dir = normalize(vLocalPos);
      float h = clamp(dir.y * 0.72 + 0.5, 0.0, 1.0);
      float motion = mix(1.0, 0.12, uReducedMotion);
      float t = uTime * 0.032 * motion;

      // Painterly watercolor wash coordinates
      vec2 cloudUv = vec2(dir.x * 1.85 + t * 0.65, dir.y * 2.2 - t * 0.22);
      float wash1 = fbm(cloudUv * 1.45 + vec2(0.0, uScroll * 1.3));
      float wash2 = fbm(cloudUv * 2.8 - vec2(t * 0.4, wash1 * 0.65));
      float painterly = smoothstep(0.2, 0.85, mix(wash1, wash2, 0.45));

      // Palette 0: Radiant sunlit cream-peach & rosy champagne (#FAF1E4 -> #F4DEC9)
      vec3 openTop = vec3(0.988, 0.953, 0.902);     // luminous sunlit cream
      vec3 openBot = vec3(0.965, 0.875, 0.796);     // warm peach-champagne
      vec3 openAccent = vec3(0.992, 0.902, 0.878);  // joyful blush-rose bloom
      vec3 colOpening = mix(openBot, openTop, smoothstep(0.12, 0.88, h));
      colOpening = mix(colOpening, openAccent, painterly * 0.40);

      // Palette 1: Sunlit gallery linen-blush & matcha-cream mist
      vec3 galTop = vec3(0.965, 0.932, 0.884);
      vec3 galBot = vec3(0.932, 0.862, 0.808);
      vec3 galMist = vec3(0.928, 0.945, 0.892);     // soft matcha-cream sunlight
      vec3 colGallery = mix(galBot, galTop, smoothstep(0.1, 0.9, h));
      colGallery = mix(colGallery, galMist, painterly * 0.36 * smoothstep(0.38, 0.56, uScroll));

      // Palette 2: Gentle warm twilight lavender-breeze transition (soft, uplifting, zero gloom!)
      vec3 rainTop = vec3(0.245, 0.242, 0.378);     // soft dusk lavender-indigo
      vec3 rainBot = vec3(0.365, 0.328, 0.458);     // warm wisteria twilight mist
      vec3 rainCloud = vec3(0.515, 0.458, 0.565);   // gentle rosy-lavender cloud glow
      vec3 colRain = mix(rainBot, rainTop, smoothstep(0.15, 0.92, h));
      colRain = mix(colRain, rainCloud, painterly * 0.34);

      // Palette 3: Warm candlelit velvet-indigo midnight sky (#14192C -> #1E1D34)
      vec3 nightTop = vec3(0.078, 0.098, 0.173);    // #14192C
      vec3 nightBot = vec3(0.126, 0.118, 0.212);    // #1E1D34
      vec3 lanternGlow = vec3(0.325, 0.212, 0.235); // warm rosy-amber lantern horizon glow
      vec3 colNight = mix(nightBot, nightTop, smoothstep(0.18, 0.92, h));
      colNight += lanternGlow * pow(1.0 - h, 2.4) * 0.54;
      colNight += vec3(0.18, 0.15, 0.27) * painterly * 0.18;

      // Cross-fade weights: stay bright & sunlit through gallery + caterpillar,
      // brief rainy breath 0.58-0.68, then bloom swiftly into candlelit lanterns!
      float wGallery = smoothstep(0.18, 0.36, uScroll);
      float wRain = smoothstep(0.57, 0.635, uScroll);
      float wNight = smoothstep(0.675, 0.77, uScroll);

      vec3 col = mix(colOpening, colGallery, wGallery);
      col = mix(col, colRain, wRain);
      col = mix(col, colNight, wNight);

      // Radiant golden sun glow in opening & gallery
      float sunSpot = pow(max(0.0, dot(dir, normalize(vec3(0.28, 0.38, -0.88)))), 4.5);
      col += vec3(1.0, 0.96, 0.86) * sunSpot * 0.21 * (1.0 - wRain);

      // Soft twilight crescent-moon glow in midnight chapters
      float moonGlow = pow(max(0.0, dot(dir, normalize(vec3(-0.32, 0.40, -0.86)))), 12.0);
      col += vec3(0.95, 0.86, 0.72) * moonGlow * 0.12 * wNight;

      // Delicate twinkling stars in velvet-indigo midnight sky
      float starVis = smoothstep(0.65, 0.78, uScroll) * smoothstep(0.14, 0.52, h);
      if (starVis > 0.005) {
        vec2 starGrid = vec2(atan(dir.x, -dir.z) * 28.0, asin(clamp(dir.y, -1.0, 1.0)) * 28.0);
        vec2 cell = floor(starGrid);
        vec2 f = fract(starGrid) - 0.5;
        float rnd = hash21(cell);
        if (rnd > 0.91) {
          vec2 jitter = vec2(hash21(cell + 19.3) - 0.5, hash21(cell + 73.1) - 0.5) * 0.52;
          float d = length(f - jitter);
          float twinkle = 0.65 + 0.35 * sin(uTime * (1.5 + rnd * 2.6) * motion + rnd * 40.0);
          float star = smoothstep(0.115, 0.015, d) * twinkle;
          vec3 starCol = mix(vec3(1.0, 0.94, 0.82), vec3(0.92, 0.92, 1.0), fract(rnd * 17.3));
          col += starCol * star * starVis * 0.82;
        }
      }

      // Micro filmic dither to prevent gradient banding
      float dither = (hash21(gl_FragCoord.xy + fract(uTime)) - 0.5) / 255.0;
      col += dither;

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  const geometry = new THREE.SphereGeometry(95, 36, 28);
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    side: THREE.BackSide,
    depthWrite: false,
    toneMapped: false, // Preserve exact curated editorial hex tones
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.renderOrder = -10;
  mesh.frustumCulled = false;

  return {
    mesh,
    uniforms,
    dispose: () => {
      geometry.dispose();
      material.dispose();
    },
  };
}

/**
 * Procedural soft radial bokeh / glow sprite texture
 */
export function createSoftGlowTexture(size = 128): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const cx = size / 2;
    const grad = ctx.createRadialGradient(cx, cx, 0, cx, cx, cx);
    grad.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
    grad.addColorStop(0.22, 'rgba(255, 249, 238, 0.82)');
    grad.addColorStop(0.55, 'rgba(255, 240, 214, 0.25)');
    grad.addColorStop(1.0, 'rgba(255, 240, 214, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Procedural warm cotton-linen museum mat board texture
 */
export function createLinenPaperTexture(size = 256): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#FAF4EA';
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = 'rgba(182, 162, 138, 0.065)';
    ctx.lineWidth = 1;
    for (let i = 0; i < size; i += 3) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(size, i);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, size);
      ctx.stroke();
    }

    for (let i = 0; i < 900; i++) {
      const x = ((i * 73.13) % 1) * size;
      const y = ((i * 37.91) % 1) * size;
      const alpha = 0.02 + ((i * 19.7) % 1) * 0.04;
      ctx.fillStyle =
        i % 2 === 0 ? `rgba(170, 148, 124, ${alpha})` : `rgba(255, 252, 246, ${alpha})`;
      ctx.fillRect(x, y, 1.5, 1.5);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Custom translucent candlelit paper lantern ShaderMaterial
 */
export function createLanternPaperMaterial(options?: {
  phase?: number;
  brightness?: number;
  labelTexture?: THREE.Texture | null;
}): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: true,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uPhase: { value: options?.phase ?? 0 },
      uBrightness: { value: options?.brightness ?? 1.0 },
      uOpacity: { value: 1.0 },
      uReducedMotion: { value: 0 },
      uHasLabel: { value: options?.labelTexture ? 1.0 : 0.0 },
      uLabelMap: { value: options?.labelTexture ?? null },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewDir;

      void main() {
        vUv = uv;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vNormal = normalize(mat3(modelMatrix) * normal);
        vViewDir = normalize(cameraPosition - worldPos.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;

      uniform float uTime;
      uniform float uPhase;
      uniform float uBrightness;
      uniform float uOpacity;
      uniform float uReducedMotion;
      uniform float uHasLabel;
      uniform sampler2D uLabelMap;

      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewDir;

      void main() {
        float motion = mix(1.0, 0.15, uReducedMotion);
        float flicker = 0.93
          + 0.045 * sin(uTime * 5.2 * motion + uPhase)
          + 0.025 * sin(uTime * 11.7 * motion + uPhase * 2.1);

        float coreHeight = 1.0 - smoothstep(0.06, 0.92, vUv.y);
        float lowerWarmth = exp(-pow((vUv.y - 0.24) * 2.8, 2.0));

        vec3 topCol = vec3(0.76, 0.37, 0.23);
        vec3 midCol = vec3(0.97, 0.68, 0.34);
        vec3 coreCol = vec3(1.0, 0.95, 0.78);

        vec3 paper = mix(topCol, midCol, smoothstep(0.08, 0.78, coreHeight));
        paper = mix(paper, coreCol, lowerWarmth * 0.78);

        float ribWave = abs(sin(vUv.x * 3.14159265 * 8.0));
        float ribDarken = smoothstep(0.0, 0.09, ribWave);
        paper *= mix(0.74, 1.0, ribDarken);

        float rimBand = smoothstep(0.0, 0.06, vUv.y) * smoothstep(1.0, 0.93, vUv.y);
        paper *= mix(0.84, 1.0, rimBand);

        float ndv = abs(dot(normalize(vNormal), normalize(vViewDir)));
        float fresnel = pow(1.0 - clamp(ndv, 0.0, 1.0), 2.2);
        paper += vec3(0.98, 0.68, 0.36) * fresnel * 0.28;

        if (uHasLabel > 0.5) {
          vec4 labelSample = texture2D(uLabelMap, vUv);
          paper = mix(paper, vec3(0.36, 0.16, 0.10), labelSample.a * 0.62);
        }

        paper *= flicker * uBrightness;
        gl_FragColor = vec4(paper, uOpacity * 0.95);
      }
    `,
  });
}

/**
 * Creates a soft calligraphic inscription texture for spawned hero wish lanterns.
 */
export function createWishLabelTexture(label: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const trimmed = label.trim().slice(0, 26);
    if (trimmed.length > 0) {
      ctx.fillStyle = '#522416';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = 'italic 600 26px "Lora", Georgia, "Times New Roman", serif';
      ctx.fillText(trimmed, canvas.width * 0.5, canvas.height * 0.54);
      ctx.font = '20px Georgia, serif';
      ctx.fillText('✦', canvas.width * 0.5, canvas.height * 0.36);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Procedural Warm Pastel-Gold Studio Equirectangular Environment via PMREMGenerator.
 * Gives brushed rose-gold frames, clearcoat clay `sâu cát`, iced glass matcha cup,
 * lacquered red strawberries, smiling sun/moon, and wax seal boutique-studio specular sheen.
 * Disposes source texture and PMREMGenerator immediately after baking; caller disposes returned RT.
 */
export function createWarmStudioEnvironment(
  renderer: THREE.WebGLRenderer
): THREE.WebGLRenderTarget {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Base vertical studio gradient: warm sunlit ceiling -> peach horizon -> soft linen floor bounce
    const bg = ctx.createLinearGradient(0, 0, 0, 256);
    bg.addColorStop(0.0, '#FFFDF7');
    bg.addColorStop(0.32, '#FCECD6');
    bg.addColorStop(0.54, '#F7DAC4');
    bg.addColorStop(0.75, '#E4CCB8');
    bg.addColorStop(1.0, '#BDA492');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 256);

    // Overhead crisp warm-white studio softbox for ceramic & clearcoat catchlights
    const topSoftbox = ctx.createRadialGradient(256, 36, 8, 256, 36, 130);
    topSoftbox.addColorStop(0.0, 'rgba(255, 255, 252, 0.98)');
    topSoftbox.addColorStop(0.45, 'rgba(255, 248, 232, 0.65)');
    topSoftbox.addColorStop(1.0, 'rgba(255, 245, 224, 0.0)');
    ctx.fillStyle = topSoftbox;
    ctx.fillRect(0, 0, 512, 256);

    // Key warm champagne-gold fill panel (right-front)
    const keyPanel = ctx.createRadialGradient(365, 96, 10, 365, 96, 110);
    keyPanel.addColorStop(0.0, 'rgba(255, 242, 214, 0.92)');
    keyPanel.addColorStop(0.55, 'rgba(252, 224, 182, 0.42)');
    keyPanel.addColorStop(1.0, 'rgba(252, 224, 182, 0.0)');
    ctx.fillStyle = keyPanel;
    ctx.fillRect(0, 0, 512, 256);

    // Delicate blush-rose rim softbox panel (left)
    const blushPanel = ctx.createRadialGradient(128, 108, 10, 128, 108, 105);
    blushPanel.addColorStop(0.0, 'rgba(255, 224, 232, 0.85)');
    blushPanel.addColorStop(0.55, 'rgba(248, 198, 212, 0.36)');
    blushPanel.addColorStop(1.0, 'rgba(248, 198, 212, 0.0)');
    ctx.fillStyle = blushPanel;
    ctx.fillRect(0, 0, 512, 256);

    // Subtle specular pearl ribbon along horizon for brushed rose-gold bevel sheen
    const ribbon = ctx.createLinearGradient(0, 112, 0, 148);
    ribbon.addColorStop(0.0, 'rgba(255, 252, 245, 0.0)');
    ribbon.addColorStop(0.5, 'rgba(255, 250, 240, 0.45)');
    ribbon.addColorStop(1.0, 'rgba(255, 252, 245, 0.0)');
    ctx.fillStyle = ribbon;
    ctx.fillRect(0, 112, 512, 36);
  }

  const equirectTex = new THREE.CanvasTexture(canvas);
  equirectTex.mapping = THREE.EquirectangularReflectionMapping;
  equirectTex.colorSpace = THREE.SRGBColorSpace;
  equirectTex.needsUpdate = true;

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envRT = pmrem.fromEquirectangular(equirectTex);

  // Immediately dispose temporary source texture and generator
  equirectTex.dispose();
  pmrem.dispose();

  return envRT;
}

/**
 * Delicate translucent warm-cream hanging paper wish tag texture for rising 3D sky lanterns.
 * Vietnamese-safe font stack, soft rounded glow edge, warm ink & gold hairline trim.
 */
export function createHangingWishTagTexture(label: string): {
  texture: THREE.CanvasTexture;
  aspect: number;
} {
  const width = 512;
  const height = 256;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, width, height);

    const padX = 28;
    const padY = 26;
    const cardW = width - padX * 2;
    const cardH = height - padY * 2;
    const radius = 26;

    const traceRoundedRect = (x: number, y: number, w: number, h: number, r: number): void => {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    };

    // Soft warm candlelight outer glow around the hanging tag
    ctx.save();
    ctx.shadowColor = 'rgba(255, 212, 146, 0.72)';
    ctx.shadowBlur = 22;
    traceRoundedRect(padX, padY, cardW, cardH, radius);
    const paperGrad = ctx.createLinearGradient(0, padY, 0, padY + cardH);
    paperGrad.addColorStop(0.0, 'rgba(255, 250, 238, 0.94)');
    paperGrad.addColorStop(1.0, 'rgba(252, 238, 214, 0.90)');
    ctx.fillStyle = paperGrad;
    ctx.fill();
    ctx.restore();

    // Subtle champagne-gold inner hairline border
    traceRoundedRect(padX + 9, padY + 9, cardW - 18, cardH - 18, radius - 7);
    ctx.strokeStyle = 'rgba(214, 166, 112, 0.58)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Tiny golden ribbon eyelet dot at top center
    ctx.beginPath();
    ctx.arc(width * 0.5, padY + 18, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = '#D9A76E';
    ctx.fill();

    // Wrap Vietnamese wish text gracefully across up to 2 centered lines
    const clean = label.trim().slice(0, 56);
    ctx.fillStyle = '#532F22';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'italic 500 28px "Be Vietnam Pro", "Lora", Georgia, system-ui, sans-serif';

    const maxLineW = cardW - 56;
    const words = clean.split(/\s+/);
    const lines: string[] = [];
    let currentLine = '';

    for (const word of words) {
      const candidate = currentLine ? `${currentLine} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxLineW || !currentLine) {
        currentLine = candidate;
      } else if (lines.length === 0) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        let trimmed = currentLine;
        while (trimmed.length > 1 && ctx.measureText(`${trimmed}…`).width > maxLineW) {
          trimmed = trimmed.slice(0, -1).trimEnd();
        }
        lines.push(`${trimmed}…`);
        currentLine = '';
        break;
      }
    }
    if (currentLine && lines.length < 2) {
      lines.push(currentLine);
    }

    const displayLines = lines.slice(0, 2);
    const lineSpacing = 38;
    const startY = padY + cardH * 0.54 - ((displayLines.length - 1) * lineSpacing) * 0.5;
    for (let i = 0; i < displayLines.length; i++) {
      ctx.fillText(displayLines[i], width * 0.5, startY + i * lineSpacing, maxLineW);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return { texture, aspect: width / height };
}
