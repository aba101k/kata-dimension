/** Canvas 2D treatments for small cards: cheap, static or lightly animated, no extra WebGL contexts. */

const cache = new Map();
export function loadImage(src) {
  if (!cache.has(src)) {
    cache.set(
      src,
      new Promise((resolve, reject) => {
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = src;
      })
    );
  }
  return cache.get(src);
}

function fitCanvas(canvas) {
  const rect = canvas.getBoundingClientRect();
  const pr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.max(1, Math.round(rect.width * pr));
  canvas.height = Math.max(1, Math.round(rect.height * pr));
  return { w: canvas.width, h: canvas.height, pr };
}

/** Sample an image "contain"-fit into a w×h grid; returns rgba per cell. */
/** cellAspect = cell width / cell height, so non-square cells (ASCII) keep the picture's proportions. */
function sample(img, cols, rows, { contain = true, background = [0, 0, 0], cellAspect = 1 } = {}) {
  const c = document.createElement('canvas');
  c.width = cols;
  c.height = rows;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.fillStyle = `rgb(${background.join(',')})`;
  g.fillRect(0, 0, cols, rows);
  const ir = img.width / img.height / cellAspect;
  const cr = cols / rows;
  let w = cols;
  let h = rows;
  if (contain ? ir > cr : ir < cr) h = cols / ir;
  else w = rows * ir;
  g.drawImage(img, (cols - w) / 2, (rows - h) / 2, w, h);
  return g.getImageData(0, 0, cols, rows).data;
}

const lum = (d, i) => (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255;

/** Halftone: chalk dots on black, radius by brightness, grid at 45°. */
export async function drawHalftone(canvas, src, { cell = 7, contain = true } = {}) {
  const img = await loadImage(src);
  const { w, h, pr } = fitCanvas(canvas);
  const g = canvas.getContext('2d');
  g.fillStyle = '#000';
  g.fillRect(0, 0, w, h);
  const step = cell * pr;
  const cols = Math.ceil(w / step);
  const rows = Math.ceil(h / step);
  const d = sample(img, cols, rows, { contain });
  g.fillStyle = '#f2f2f0';
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const v = lum(d, (y * cols + x) * 4);
      if (v < 0.04) continue;
      const r = Math.sqrt(v) * step * 0.56;
      const ox = (y % 2) * step * 0.5;
      g.beginPath();
      g.arc(x * step + step / 2 + ox, y * step + step / 2, r, 0, Math.PI * 2);
      g.fill();
    }
  }
}

/** ASCII: coloured glyphs on black. */
/** gamma < 1 lifts dark subjects so they still read as dense glyphs on black. */
export async function drawAscii(canvas, src, { cell = 8, contain = false, gamma = 1 } = {}) {
  const img = await loadImage(src);
  const { w, h, pr } = fitCanvas(canvas);
  const g = canvas.getContext('2d');
  g.fillStyle = '#000';
  g.fillRect(0, 0, w, h);
  const cw = cell * pr * 0.62;
  const ch = cell * pr;
  const cols = Math.ceil(w / cw);
  const rows = Math.ceil(h / ch);
  const d = sample(img, cols, rows, { contain, cellAspect: 0.62 });
  const glyphs = ' .:-=+*#%@';
  g.font = `700 ${ch}px "Archivo Variable", monospace`;
  g.textBaseline = 'top';
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const i = (y * cols + x) * 4;
      const v = Math.pow(lum(d, i), gamma);
      const k = glyphs[Math.min(glyphs.length - 1, Math.floor(v * glyphs.length))];
      if (k === ' ') continue;
      const lift = gamma < 1 ? 0.35 : 0;
      const ch3 = (c) => Math.min(255, c * 1.25 * (1 - lift) + 242 * lift);
      g.fillStyle = `rgb(${ch3(d[i])},${ch3(d[i + 1])},${ch3(d[i + 2])})`;
      g.fillText(k, x * cw, y * ch);
    }
  }
}

/** Dot matrix sign: a line of text crawling across an LED grid. Returns a frame function. */
export function dotMatrixSign(canvas, text, { cell = 7 } = {}) {
  let size = fitCanvas(canvas);
  const g = canvas.getContext('2d');
  // render the text once into a 1-bit strip, rows = LED rows
  const rows = 15;
  const strip = document.createElement('canvas');
  const sg = strip.getContext('2d', { willReadFrequently: true });
  sg.font = `800 ${rows * 1.05}px "Archivo Variable", sans-serif`;
  const tw = Math.ceil(sg.measureText(text).width) + rows * 4;
  strip.width = tw;
  strip.height = rows;
  sg.fillStyle = '#000';
  sg.fillRect(0, 0, tw, rows);
  sg.fillStyle = '#fff';
  sg.textBaseline = 'middle';
  sg.font = `800 ${rows * 1.05}px "Archivo Variable", sans-serif`;
  sg.fillText(text, 0, rows / 2 + 1);
  const bits = sg.getImageData(0, 0, tw, rows).data;

  return {
    resize() {
      size = fitCanvas(canvas);
    },
    frame(t) {
      const { w, h, pr } = size;
      const step = cell * pr;
      const cols = Math.ceil(w / step);
      const totalRows = Math.ceil(h / step);
      const top = Math.floor((totalRows - rows) / 2);
      const shift = Math.floor(t / 70);
      g.fillStyle = '#000';
      g.fillRect(0, 0, w, h);
      for (let y = 0; y < totalRows; y++) {
        for (let x = 0; x < cols; x++) {
          const sy = y - top;
          let on = false;
          if (sy >= 0 && sy < rows) {
            const sx = (x + shift) % tw;
            on = bits[(sy * tw + sx) * 4] > 110;
          }
          g.fillStyle = on ? '#f2f2f0' : '#141414';
          g.beginPath();
          g.arc(x * step + step / 2, y * step + step / 2, step * 0.36, 0, Math.PI * 2);
          g.fill();
        }
      }
    },
  };
}
