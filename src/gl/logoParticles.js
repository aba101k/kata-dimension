import * as THREE from 'three';

/*
 * The Kata mark as a particle sculpture.
 * - Sampled from the transparent logo: board pixels sit at z = 0 (dim), letter pixels are raised (bright).
 * - `cut` slices it along the katana: the blade line is measured from the logo itself
 *   (from 1.65%, 88.6% to 98.3%, 50.9% of the cropped mark — about -16°).
 * - `scatter` throws the pieces past the camera into the next scene.
 */

const BLADE = { x1: 0.0165, y1: 0.886, x2: 0.983, y2: 0.509 };

const vertex = /* glsl */ `
  uniform float uTime;
  uniform float uAssemble;
  uniform float uCut;
  uniform float uScatter;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform vec2 uMouse;
  uniform float uMouseForce;
  uniform vec2 uLineP;
  uniform vec2 uLineDir;
  uniform vec2 uLineNormal;
  attribute vec3 aStart;
  attribute vec3 aRand;
  attribute float aLayer;
  attribute float aSide;
  varying float vAlpha;
  varying float vBright;

  void main() {
    vec3 target = position;
    target.z += aLayer * 0.24 + (aRand.z - 0.5) * 0.06;

    float d = clamp(uAssemble * 1.7 - aRand.x * 0.7, 0.0, 1.0);
    float e = 1.0 - pow(1.0 - d, 4.0);
    vec3 p = mix(aStart, target, e);

    p.z += sin(uTime * 0.6 + position.x * 2.1 + position.y * 1.7) * 0.025;

    vec2 toM = p.xy - uMouse;
    float md = length(toM);
    float infl = smoothstep(0.6, 0.0, md) * uMouseForce;
    p.xy += normalize(toM + 1e-5) * infl * 0.16;
    p.z += infl * 0.4;

    float c = uCut;
    p.xy += uLineNormal * aSide * (c * 0.32 + c * c * 0.55);
    p.xy += uLineDir * aSide * c * 0.45;
    p.z += aSide * c * 0.25;

    float s = uScatter;
    p += (aRand - 0.5) * vec3(7.0, 5.0, 3.0) * s * s;
    p.z += s * (1.5 + aRand.y * 7.0);

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float size = uSize * (0.75 + aLayer * 0.35 + aRand.y * 0.35);
    gl_PointSize = size * uPixelRatio / -mv.z;

    // the blade flash: particles on the cut line burn bright as it opens
    float lineDist = abs(dot(position.xy - uLineP, uLineNormal));
    float flash = sin(3.14159 * clamp(c * 2.2, 0.0, 1.0));
    vBright = mix(0.36, 1.0, aLayer) + exp(-lineDist * 40.0) * flash * 1.4;
    vAlpha = (0.55 + aLayer * 0.45) * (1.0 - smoothstep(0.55, 1.0, s)) * smoothstep(0.15, 1.0, -mv.z) * e;
  }
`;

const fragment = /* glsl */ `
  varying float vAlpha;
  varying float vBright;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float r = length(c);
    if (r > 0.5) discard;
    float a = smoothstep(0.5, 0.15, r) * vAlpha;
    gl_FragColor = vec4(vec3(min(vBright, 1.0) * 0.95), a);
  }
`;

const dustVertex = /* glsl */ `
  uniform float uTime;
  uniform float uScatter;
  uniform float uPixelRatio;
  attribute float aRand;
  varying float vAlpha;
  void main() {
    vec3 p = position;
    float span = 16.0;
    p.z = mod(position.z + uTime * 0.12 + uScatter * 10.0 + 12.0, span) - 12.0;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = (6.0 + aRand * 10.0) * uPixelRatio / -mv.z;
    vAlpha = (0.12 + aRand * 0.25) * smoothstep(0.3, 2.0, -mv.z) * smoothstep(16.0, 6.0, -mv.z);
  }
`;

const dustFragment = /* glsl */ `
  varying float vAlpha;
  void main() {
    float r = length(gl_PointCoord - 0.5);
    if (r > 0.5) discard;
    gl_FragColor = vec4(vec3(0.9), smoothstep(0.5, 0.0, r) * vAlpha);
  }
`;

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export async function createLogoParticles(canvas, { src, mobile }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 60);
  camera.position.set(0, 0, 6);

  // ---- sample the mark ----
  const img = await loadImage(src);
  const S = mobile ? 260 : 440;
  const H = Math.round((S * img.height) / img.width);
  const off = document.createElement('canvas');
  off.width = S;
  off.height = H;
  const ctx = off.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, S, H);
  const px = ctx.getImageData(0, 0, S, H).data;

  const worldW = 3.4;
  const worldH = (worldW * H) / S;
  const p1 = new THREE.Vector2((BLADE.x1 - 0.5) * worldW, -(BLADE.y1 - 0.5) * worldH);
  const p2 = new THREE.Vector2((BLADE.x2 - 0.5) * worldW, -(BLADE.y2 - 0.5) * worldH);
  const dir = p2.clone().sub(p1).normalize();
  const normal = new THREE.Vector2(-dir.y, dir.x);

  const pos = [];
  const start = [];
  const rand = [];
  const layer = [];
  const side = [];
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < S; x++) {
      const i = (y * S + x) * 4;
      if (px[i + 3] < 110) continue;
      const lx = ((x + Math.random()) / S - 0.5) * worldW;
      const ly = -((y + Math.random()) / H - 0.5) * worldH;
      pos.push(lx, ly, 0);
      const isLetter = px[i] > 128 ? 1 : 0;
      layer.push(isLetter);
      const sd = (lx - p1.x) * normal.x + (ly - p1.y) * normal.y;
      side.push(sd >= 0 ? 1 : -1);
      // start scattered on a wide shell behind and around the camera axis
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      const r = 4 + Math.random() * 6;
      start.push(r * Math.sin(ph) * Math.cos(th), r * Math.sin(ph) * Math.sin(th) * 0.7, -Math.abs(r * Math.cos(ph)) - 2);
      rand.push(Math.random(), Math.random(), Math.random());
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('aStart', new THREE.Float32BufferAttribute(start, 3));
  geo.setAttribute('aRand', new THREE.Float32BufferAttribute(rand, 3));
  geo.setAttribute('aLayer', new THREE.Float32BufferAttribute(layer, 1));
  geo.setAttribute('aSide', new THREE.Float32BufferAttribute(side, 1));

  const uniforms = {
    uTime: { value: 0 },
    uAssemble: { value: 0 },
    uCut: { value: 0 },
    uScatter: { value: 0 },
    uSize: { value: 12 },
    uPixelRatio: { value: 1 },
    uMouse: { value: new THREE.Vector2(99, 99) },
    uMouseForce: { value: 0 },
    uLineP: { value: p1 },
    uLineDir: { value: dir },
    uLineNormal: { value: normal },
  };
  const mat = new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms,
    transparent: true,
    depthWrite: false,
    depthTest: false,
  });
  const points = new THREE.Points(geo, mat);
  const group = new THREE.Group();
  group.add(points);
  scene.add(group);

  // ---- depth dust ----
  const dustCount = mobile ? 500 : 1400;
  const dpos = new Float32Array(dustCount * 3);
  const drand = new Float32Array(dustCount);
  for (let i = 0; i < dustCount; i++) {
    dpos[i * 3] = (Math.random() - 0.5) * 16;
    dpos[i * 3 + 1] = (Math.random() - 0.5) * 10;
    dpos[i * 3 + 2] = Math.random() * 16 - 12;
    drand[i] = Math.random();
  }
  const dgeo = new THREE.BufferGeometry();
  dgeo.setAttribute('position', new THREE.BufferAttribute(dpos, 3));
  dgeo.setAttribute('aRand', new THREE.BufferAttribute(drand, 1));
  const dustUniforms = { uTime: uniforms.uTime, uScatter: uniforms.uScatter, uPixelRatio: uniforms.uPixelRatio };
  const dmat = new THREE.ShaderMaterial({
    vertexShader: dustVertex,
    fragmentShader: dustFragment,
    uniforms: dustUniforms,
    transparent: true,
    depthWrite: false,
    depthTest: false,
  });
  scene.add(new THREE.Points(dgeo, dmat));

  // ---- layout ----
  const view = { w: 1, h: 1, visW: 1, visH: 1 };
  let box = null; // where the page wants the mark: { cx, cy, w } in canvas pixels (see setLayout)
  function resize() {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, rect.width);
    const h = Math.max(1, rect.height);
    const pr = Math.min(window.devicePixelRatio || 1, 1.75);
    renderer.setPixelRatio(pr);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    view.w = w;
    view.h = h;
    view.visH = 2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
    view.visW = view.visH * camera.aspect;

    const pxPerWorld = w / view.visW;
    let targetW;
    if (box) {
      // the page measured the free space around the title; fit the mark inside it
      targetW = box.w / pxPerWorld;
      group.position.set((box.cx - w / 2) / pxPerWorld, (h / 2 - box.cy) / pxPerWorld, 0);
    } else {
      const narrow = w < 900;
      targetW = narrow ? view.visW * 0.9 : Math.min(view.visW * 0.47, view.visH * 0.92 * (worldW / worldH));
      group.position.set(narrow ? 0 : view.visW * 0.17, narrow ? view.visH * 0.17 : view.visH * 0.13, 0);
    }
    const scale = targetW / worldW;
    group.scale.setScalar(scale);

    const spacingPx = (worldW / S) * scale * pxPerWorld;
    uniforms.uSize.value = spacingPx * 2.1 * camera.position.z;
    uniforms.uPixelRatio.value = pr;
  }
  resize();

  // ---- pointer ----
  const pointer = { x: 0, y: 0, active: false, tx: 0, ty: 0 };
  function setPointer(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -(((clientY - rect.top) / rect.height) * 2 - 1);
    pointer.active = true;
  }

  const state = { mouseForce: 0, rotX: 0, rotY: 0 };
  function render(t) {
    uniforms.uTime.value = t / 1000;
    // pointer → local logo coordinates on the z = 0 plane
    const wx = (pointer.x * view.visW) / 2;
    const wy = (pointer.y * view.visH) / 2;
    const s = group.scale.x;
    uniforms.uMouse.value.set((wx - group.position.x) / s, (wy - group.position.y) / s);
    state.mouseForce += ((pointer.active ? 1 : 0) - state.mouseForce) * 0.06;
    uniforms.uMouseForce.value = state.mouseForce;
    // tilt toward the pointer to show the depth between board and letters
    state.rotY += (pointer.x * 0.32 - state.rotY) * 0.05;
    state.rotX += (-pointer.y * 0.2 - state.rotX) * 0.05;
    group.rotation.set(state.rotX, state.rotY, 0);
    renderer.render(scene, camera);
  }

  return {
    render,
    resize,
    /** Place the mark: centre (cx, cy) and width w, in canvas pixels. */
    setLayout(next) {
      box = next;
      resize();
    },
    setPointer,
    leavePointer: () => {
      pointer.active = false;
    },
    set(values) {
      if (values.assemble != null) uniforms.uAssemble.value = values.assemble;
      if (values.cut != null) uniforms.uCut.value = values.cut;
      if (values.scatter != null) uniforms.uScatter.value = values.scatter;
    },
    count: pos.length / 3,
    destroy() {
      geo.dispose();
      mat.dispose();
      dgeo.dispose();
      dmat.dispose();
      renderer.dispose();
    },
  };
}
