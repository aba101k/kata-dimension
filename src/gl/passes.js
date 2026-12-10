import * as THREE from 'three';

/*
 * Eight passes over one frame. Index order matches PASSES in data/content.js:
 * 0 depth, 1 x-ray, 2 threshold, 3 ascii, 4 tracking, 5 cctv, 6 halftone, 7 dot matrix.
 * Two passes are computed per pixel and mixed, so scrolling cross-fades between them.
 */

const GLYPHS = ' .:-=+*#%@';

const vertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const fragment = /* glsl */ `
  precision highp float;
  uniform sampler2D uImg;
  uniform sampler2D uGlyphs;
  uniform sampler2D uDepth;
  uniform vec2 uRes;
  uniform float uTime;
  uniform int uA;
  uniform int uB;
  uniform float uMix;
  uniform float uPr;
  varying vec2 vUv;

  const float GLYPH_COUNT = ${GLYPHS.length.toFixed(1)};

  float luma(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }
  vec3 img(vec2 uv) { return texture2D(uImg, clamp(uv, 0.001, 0.999)).rgb; }
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

  float sobel(vec2 uv, float r) {
    vec2 px = r / uRes;
    float tl = luma(img(uv + vec2(-px.x, px.y)));
    float t  = luma(img(uv + vec2(0.0, px.y)));
    float tr = luma(img(uv + vec2(px.x, px.y)));
    float l  = luma(img(uv + vec2(-px.x, 0.0)));
    float rr = luma(img(uv + vec2(px.x, 0.0)));
    float bl = luma(img(uv + vec2(-px.x, -px.y)));
    float b  = luma(img(uv + vec2(0.0, -px.y)));
    float br = luma(img(uv + vec2(px.x, -px.y)));
    float gx = -tl - 2.0 * l - bl + tr + 2.0 * rr + br;
    float gy = -tl - 2.0 * t - tr + bl + 2.0 * b + br;
    return length(vec2(gx, gy));
  }

  vec3 blur(vec2 uv, float r) {
    vec2 px = r / uRes;
    vec3 s = vec3(0.0);
    for (int x = -2; x <= 2; x++)
      for (int y = -2; y <= 2; y++)
        s += img(uv + vec2(float(x), float(y)) * px);
    return s / 25.0;
  }

  // 0 — depth: a soft z-buffer estimated once on the CPU (figure vs ground), plus fine relief from the plate
  vec3 depthPass(vec2 uv) {
    float d = smoothstep(0.18, 0.95, texture2D(uDepth, uv).r);
    float relief = luma(img(uv)) - luma(blur(uv, 3.0));
    d = clamp(d + relief * 0.18, 0.0, 1.0);
    // a focus plane sweeping through depth
    float focus = 0.5 + 0.4 * sin(uTime * 0.5);
    float band = 1.0 - smoothstep(0.0, 0.02, abs(d - focus));
    float iso = 1.0 - smoothstep(0.0, 0.08, abs(fract(d * 10.0) - 0.5) - 0.42);
    return vec3(pow(d, 1.2)) * 0.94 + iso * 0.06 + band * 0.5;
  }

  // 1 — x-ray: inverted density with glowing edges
  vec3 xrayPass(vec2 uv) {
    float l = luma(blur(uv, 1.2));
    float e = sobel(uv, 1.5);
    float body = pow(1.0 - l, 1.6) * 0.75;
    vec3 film = vec3(0.55, 0.82, 1.0);
    return film * body + vec3(0.85, 0.96, 1.0) * smoothstep(0.08, 0.6, e) * 0.9 + vec3(0.01, 0.03, 0.06);
  }

  // 2 — threshold
  vec3 thresholdPass(vec2 uv) {
    float t = 0.46 + 0.06 * sin(uTime * 0.9);
    return vec3(step(t, luma(img(uv)))) * 0.95;
  }

  // 3 — ascii
  vec3 asciiPass(vec2 uv) {
    float cell = 11.0 * uPr;
    vec2 frag = uv * uRes;
    vec2 cellId = floor(frag / cell);
    vec2 centre = (cellId + 0.5) * cell / uRes;
    vec3 c = img(centre);
    float l = pow(luma(c), 0.7);
    float idx = floor(clamp(l * 1.1, 0.0, 0.999) * GLYPH_COUNT);
    vec2 inCell = fract(frag / cell);
    inCell = mix(vec2(0.04), vec2(0.96), inCell);
    vec2 g = vec2((idx + inCell.x) / GLYPH_COUNT, inCell.y);
    float a = texture2D(uGlyphs, g).r;
    return mix(c * 1.4, vec3(0.95), 0.35) * a;
  }

  // 4 — tracking: the plate, pulled down so the markers read on top
  vec3 trackingPass(vec2 uv) {
    vec3 c = img(uv);
    float l = luma(c);
    vec3 plate = mix(vec3(l), c, 0.35) * 0.62;
    vec2 g = abs(fract(uv * vec2(12.0, 16.0)) - 0.5);
    float grid = 1.0 - smoothstep(0.0, 0.012, min(g.x, g.y) - 0.0);
    return plate + grid * 0.06;
  }

  // 5 — cctv
  vec3 cctvPass(vec2 uv) {
    vec2 cc = uv - 0.5;
    vec2 duv = 0.5 + cc * (1.0 + 0.12 * dot(cc, cc));
    float n = hash(floor(uv * uRes / (2.0 * uPr)) + floor(uTime * 24.0));
    float l = luma(img(duv + vec2(0.0025, 0.0))) * 0.7 + luma(img(duv)) * 0.3;
    float scan = 0.82 + 0.18 * sin(uv.y * uRes.y * 1.6);
    float roll = 1.0 - smoothstep(0.0, 0.05, abs(fract(uv.y * 0.6 - uTime * 0.08) - 0.5)) * 0.15;
    float vig = smoothstep(0.85, 0.25, length(cc));
    float v = (l * 1.15 + (n - 0.5) * 0.14) * scan * roll * vig;
    if (duv.x < 0.0 || duv.x > 1.0 || duv.y < 0.0 || duv.y > 1.0) v = 0.0;
    return vec3(0.62, 1.0, 0.7) * v;
  }

  // 6 — halftone: black dots on a white sheet, grid at 45°
  vec3 halftonePass(vec2 uv) {
    float cell = 7.0 * uPr;
    vec2 frag = uv * uRes;
    mat2 rot = mat2(0.7071, -0.7071, 0.7071, 0.7071);
    vec2 r = rot * frag;
    vec2 id = floor(r / cell);
    vec2 centreR = (id + 0.5) * cell;
    mat2 irot = mat2(0.7071, 0.7071, -0.7071, 0.7071);
    vec2 centre = irot * centreR / uRes;
    float l = luma(img(centre));
    float radius = sqrt(1.0 - l) * 0.62 * cell;
    float d = length(r - centreR);
    float dot_ = 1.0 - smoothstep(radius - 0.8, radius + 0.8, d);
    return mix(vec3(0.95), vec3(0.02), dot_);
  }

  // 7 — dot matrix: an LED wall
  vec3 dotmatrixPass(vec2 uv) {
    float cell = 10.0 * uPr;
    vec2 frag = uv * uRes;
    vec2 id = floor(frag / cell);
    vec3 c = img((id + 0.5) * cell / uRes);
    c = floor(c * 6.0 + 0.5) / 6.0;
    float d = length(fract(frag / cell) - 0.5);
    float led = 1.0 - smoothstep(0.3, 0.38, d);
    float glow = (1.0 - smoothstep(0.0, 0.7, d)) * 0.22;
    return c * 1.35 * led + c * glow;
  }

  vec3 pass(int i, vec2 uv) {
    if (i == 0) return depthPass(uv);
    if (i == 1) return xrayPass(uv);
    if (i == 2) return thresholdPass(uv);
    if (i == 3) return asciiPass(uv);
    if (i == 4) return trackingPass(uv);
    if (i == 5) return cctvPass(uv);
    if (i == 6) return halftonePass(uv);
    return dotmatrixPass(uv);
  }

  void main() {
    vec3 a = pass(uA, vUv);
    vec3 col = a;
    if (uMix > 0.001) {
      vec3 b = pass(uB, vUv);
      // the change between passes is a wipe whose front lies on the blade (-16°), in pixel space
      vec2 P = vUv * uRes;
      vec2 n = vec2(-0.2756, 0.9613);
      float lo = -0.2756 * uRes.x;
      float hi = 0.9613 * uRes.y;
      float edge = (dot(P, n) - lo) / (hi - lo);
      float th = uMix * 1.04 - 0.02;
      float m = smoothstep(th, th + 0.004, edge);
      col = mix(b, a, m);
      float seam = 1.0 - smoothstep(0.0, 0.0035, abs(edge - th));
      col += seam * 0.9;
    }
    gl_FragColor = vec4(col, 1.0);
  }
`;

/** Glyphs drawn near the size they are shown at, so plain linear filtering stays crisp (mipmaps seam at cell edges). */
function glyphAtlas(size) {
  const c = document.createElement('canvas');
  c.width = size * GLYPHS.length;
  c.height = size;
  const g = c.getContext('2d');
  g.fillStyle = '#000';
  g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = '#fff';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `800 ${size * 0.92}px "Archivo Variable", "Courier New", monospace`;
  [...GLYPHS].forEach((ch, i) => g.fillText(ch, i * size + size / 2, size / 2 + 2));
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  tex.flipY = true;
  tex.minFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  return tex;
}

/**
 * A soft depth map from one painted frame: pixels unlike the border colour read as the figure (near),
 * edge density adds structure, lower rows sit closer (ground plane). Blurred so it reads as a z-buffer.
 */
function depthTexture(image) {
  const w = 96;
  const h = Math.max(1, Math.round((w * image.height) / image.width));
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(image, 0, 0, w, h);
  const px = g.getImageData(0, 0, w, h).data;
  const n = w * h;
  const L = new Float32Array(n);
  for (let i = 0; i < n; i++) L[i] = (0.299 * px[i * 4] + 0.587 * px[i * 4 + 1] + 0.114 * px[i * 4 + 2]) / 255;

  // background colour: median of the border
  const border = [];
  for (let x = 0; x < w; x++) border.push(x, (h - 1) * w + x);
  for (let y = 0; y < h; y++) border.push(y * w, y * w + w - 1);
  const med = (k) => {
    const v = border.map((i) => px[i * 4 + k]).sort((a, b) => a - b);
    return v[v.length >> 1];
  };
  const bg = [med(0), med(1), med(2)];

  const f = new Float32Array(n);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const dr = px[i * 4] - bg[0];
      const dg = px[i * 4 + 1] - bg[1];
      const db = px[i * 4 + 2] - bg[2];
      const figure = Math.min(1, Math.sqrt(dr * dr + dg * dg + db * db) / 140);
      const xm = Math.max(0, x - 1), xp = Math.min(w - 1, x + 1), ym = Math.max(0, y - 1), yp = Math.min(h - 1, y + 1);
      const gx = L[y * w + xp] - L[y * w + xm];
      const gy = L[yp * w + x] - L[ym * w + x];
      const edge = Math.min(1, Math.hypot(gx, gy) * 3);
      f[i] = figure * 0.62 + edge * 0.18 + (y / h) * 0.2;
    }

  // three box-blur passes approximate a gaussian
  const tmp = new Float32Array(n);
  const r = 3;
  for (let pass = 0; pass < 3; pass++) {
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        let s = 0, k = 0;
        for (let d = -r; d <= r; d++) {
          const xx = x + d;
          if (xx >= 0 && xx < w) { s += f[y * w + xx]; k++; }
        }
        tmp[y * w + x] = s / k;
      }
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        let s = 0, k = 0;
        for (let d = -r; d <= r; d++) {
          const yy = y + d;
          if (yy >= 0 && yy < h) { s += tmp[yy * w + x]; k++; }
        }
        f[y * w + x] = s / k;
      }
  }

  let lo = Infinity, hi = -Infinity;
  for (let i = 0; i < n; i++) { lo = Math.min(lo, f[i]); hi = Math.max(hi, f[i]); }
  const out = g.createImageData(w, h);
  for (let i = 0; i < n; i++) {
    const v = Math.round(((f[i] - lo) / Math.max(1e-5, hi - lo)) * 255);
    out.data[i * 4] = out.data[i * 4 + 1] = out.data[i * 4 + 2] = v;
    out.data[i * 4 + 3] = 255;
  }
  g.putImageData(out, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  return tex;
}

export async function createPasses(canvas, { src }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const texture = await new THREE.TextureLoader().loadAsync(src);
  texture.colorSpace = THREE.NoColorSpace;
  texture.minFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;

  const uniforms = {
    uImg: { value: texture },
    uGlyphs: { value: glyphAtlas(Math.round(11 * Math.min(window.devicePixelRatio || 1, 2) * 1.5)) },
    uDepth: { value: depthTexture(texture.image) },
    uRes: { value: new THREE.Vector2(1, 1) },
    uTime: { value: 0 },
    uA: { value: 0 },
    uB: { value: 1 },
    uMix: { value: 0 },
    uPr: { value: 1 },
  };
  const mat = new THREE.ShaderMaterial({ vertexShader: vertex, fragmentShader: fragment, uniforms });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
  scene.add(quad);

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const pr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(pr);
    renderer.setSize(Math.max(1, rect.width), Math.max(1, rect.height), false);
    uniforms.uRes.value.set(Math.max(1, rect.width) * pr, Math.max(1, rect.height) * pr);
    uniforms.uPr.value = pr;
  }
  resize();

  return {
    resize,
    render(t) {
      uniforms.uTime.value = t / 1000;
      renderer.render(scene, camera);
    },
    /** progress 0..1 across all passes; each pass holds, then wipes to the next */
    setProgress(p, count) {
      const f = Math.min(Math.max(p, 0), 0.99999) * count;
      const a = Math.floor(f);
      const b = Math.min(a + 1, count - 1);
      const local = f - a;
      uniforms.uA.value = a;
      uniforms.uB.value = b;
      uniforms.uMix.value = a === b ? 0 : Math.min(Math.max((local - 0.62) / 0.38, 0), 1);
      return a;
    },
    destroy() {
      texture.dispose();
      uniforms.uGlyphs.value.dispose();
      uniforms.uDepth.value.dispose();
      mat.dispose();
      quad.geometry.dispose();
      renderer.dispose();
    },
  };
}
