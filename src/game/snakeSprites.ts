export interface SnakeSpriteAsset {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
  /** Fraction of height that belongs to the canonical square cell (1.0 for straight/corner/tail; <1.0 for head with snout overhang) */
  cellHeightRatio: number;
}

export interface LoadedSnakeSprites {
  headClosed: SnakeSpriteAsset;
  headOpen: SnakeSpriteAsset;
  straight: SnakeSpriteAsset;
  corner: SnakeSpriteAsset;
  tail: SnakeSpriteAsset;
  flask: SnakeSpriteAsset;
}

export const SNAKE_ART_ASSETS = {
  head: '/assets/aistudio/Adjusting_neck_and_cheek_shapes_2945650b_ff259d74.jpg',
  straight: '/assets/aistudio/Create_rectangle_with_snake_section_a01d9fef_1976ea49.jpg',
  corner: '/assets/aistudio/Viereck_mit_Kurve_erstellen_a1bef37f_2K_6213b382.jpg',
  tail: '/assets/aistudio/Selecting_snake_tail_for_design_7c9d8f3d_f2ccab3b.jpg',
  flask: '/assets/aistudio/Schwarze_Striche_entfernen_6d9a59af_88ea823b.jpg',
} as const;

// Canonical tile geometry strictly inside the dark guide lines & JPG ringing edges (1024x1024 sheet)
const NORM_SIZE = 1024;
const BOX_X0 = 324;
const BOX_X1 = 699;
const BOX_Y0 = 276;
const BOX_Y1 = 632;
const BOX_W = BOX_X1 - BOX_X0; // 375
const BOX_H = BOX_Y1 - BOX_Y0; // 356

// Output tile size (square grid cell in canvas pixels)
export const CANONICAL_TILE_PX = 256;
// Head extends forward by 27.5% of tile for the rounded snout & pink tongue (~y=178..276)
const HEAD_OVERHANG_RATIO = 0.275;
// Canonical normalized open-edge tube span [0..1] across every connecting edge
const CANONICAL_TUBE_LEFT = 0.215;
const CANONICAL_TUBE_RIGHT = 0.785;

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load snake sprite: ${src}`));
    img.src = src;
  });
}

function isNearWhiteBackground(r: number, g: number, b: number): boolean {
  const minC = Math.min(r, g, b);
  const maxC = Math.max(r, g, b);
  return minC >= 224 && maxC - minC <= 28;
}

function removeBorderWhiteBackground(
  data: Uint8ClampedArray,
  w: number,
  h: number
): void {
  const total = w * h;
  const isBg = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const tryEnqueue = (idx: number) => {
    if (isBg[idx]) return;
    const p = idx * 4;
    if (data[p + 3] < 20 || isNearWhiteBackground(data[p], data[p + 1], data[p + 2])) {
      isBg[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < w; x++) {
    tryEnqueue(x);
    tryEnqueue((h - 1) * w + x);
  }
  for (let y = 1; y < h - 1; y++) {
    tryEnqueue(y * w);
    tryEnqueue(y * w + (w - 1));
  }

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % w;
    const y = (idx - x) / w;
    if (x > 0) tryEnqueue(idx - 1);
    if (x < w - 1) tryEnqueue(idx + 1);
    if (y > 0) tryEnqueue(idx - w);
    if (y < h - 1) tryEnqueue(idx + w);
  }

  for (let i = 0; i < total; i++) {
    if (isBg[i]) {
      data[i * 4 + 3] = 0;
    }
  }

  // Soft feathering along transparent borders
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = y * w + x;
      if (isBg[idx]) continue;
      if (!(isBg[idx - 1] || isBg[idx + 1] || isBg[idx - w] || isBg[idx + w])) {
        continue;
      }
      const p = idx * 4;
      const r = data[p];
      const g = data[p + 1];
      const b = data[p + 2];
      const lum = (r + g + b) / 3;
      const sat = Math.max(r, g, b) - Math.min(r, g, b);
      if (lum > 188 && sat <= 34) {
        const factor = Math.max(0, Math.min(1, (242 - lum) / 54));
        data[p + 3] = Math.round(data[p + 3] * factor);
      }
    }
  }
}

function sampleBilinear(
  src: Uint8ClampedArray,
  sw: number,
  sh: number,
  sx: number,
  sy: number
): [number, number, number, number] {
  const cx = Math.max(0, Math.min(sw - 1.001, sx));
  const cy = Math.max(0, Math.min(sh - 1.001, sy));
  const x0 = Math.floor(cx);
  const y0 = Math.floor(cy);
  const x1 = Math.min(sw - 1, x0 + 1);
  const y1 = Math.min(sh - 1, y0 + 1);
  const fx = cx - x0;
  const fy = cy - y0;

  const p00 = (y0 * sw + x0) * 4;
  const p10 = (y0 * sw + x1) * 4;
  const p01 = (y1 * sw + x0) * 4;
  const p11 = (y1 * sw + x1) * 4;

  const w00 = (1 - fx) * (1 - fy);
  const w10 = fx * (1 - fy);
  const w01 = (1 - fx) * fy;
  const w11 = fx * fy;

  return [
    Math.round(src[p00] * w00 + src[p10] * w10 + src[p01] * w01 + src[p11] * w11),
    Math.round(src[p00 + 1] * w00 + src[p10 + 1] * w10 + src[p01 + 1] * w01 + src[p11 + 1] * w11),
    Math.round(src[p00 + 2] * w00 + src[p10 + 2] * w10 + src[p01 + 2] * w01 + src[p11 + 2] * w11),
    Math.round(src[p00 + 3] * w00 + src[p10 + 3] * w10 + src[p01 + 3] * w01 + src[p11 + 3] * w11),
  ];
}

function measureOpaqueHorizontalSpan(
  data: Uint8ClampedArray,
  w: number,
  y: number
): [number, number] | null {
  let minX = w;
  let maxX = -1;
  const row = Math.max(0, Math.min(Math.floor(data.length / (w * 4)) - 1, y));
  for (let x = 0; x < w; x++) {
    if (data[(row * w + x) * 4 + 3] > 128) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
    }
  }
  if (maxX <= minX) return null;
  return [minX / w, maxX / w];
}

function measureOpaqueVerticalSpan(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  x: number
): [number, number] | null {
  let minY = h;
  let maxY = -1;
  const col = Math.max(0, Math.min(w - 1, x));
  for (let y = 0; y < h; y++) {
    if (data[(y * w + col) * 4 + 3] > 128) {
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }
  if (maxY <= minY) return null;
  return [minY / h, maxY / h];
}

/**
 * Extracts a crop region from the normalized 1024x1024 sheet, removes border white
 * & optional top guide bar (for head overhang), and returns raw ImageData.
 */
function extractNormalizedRegion(
  img: HTMLImageElement,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  stripHeadGuideBar = false
): { canvas: HTMLCanvasElement; imgData: ImageData } {
  const norm = document.createElement('canvas');
  norm.width = NORM_SIZE;
  norm.height = NORM_SIZE;
  const nCtx = norm.getContext('2d', { willReadFrequently: true })!;
  nCtx.drawImage(img, 0, 0, NORM_SIZE, NORM_SIZE);

  const crop = document.createElement('canvas');
  crop.width = sw;
  crop.height = sh;
  const cCtx = crop.getContext('2d', { willReadFrequently: true })!;
  cCtx.drawImage(norm, sx, sy, sw, sh, 0, 0, sw, sh);

  const imgData = cCtx.getImageData(0, 0, sw, sh);
  const d = imgData.data;

  // Strip the horizontal dark guide bar behind the head/tongue overhang (around y=260..270 in NORM space)
  if (stripHeadGuideBar) {
    const barCenterLocal = 264 - sy;
    for (let y = Math.max(0, barCenterLocal - 8); y <= Math.min(sh - 1, barCenterLocal + 8); y++) {
      for (let x = 0; x < sw; x++) {
        const globalX = sx + x;
        // Preserve only the central tongue stem (~492..532); clear all outer horizontal guide bar pixels
        if (globalX < 492 || globalX > 532) {
          const p = (y * sw + x) * 4;
          const r = d[p];
          const g = d[p + 1];
          const b = d[p + 2];
          // Clear neutral dark slate guide line (while leaving saturated pink/green head intact if lower)
          if (Math.max(r, g, b) < 175 && Math.max(r, g, b) - Math.min(r, g, b) < 48) {
            d[p] = 255;
            d[p + 1] = 255;
            d[p + 2] = 255;
          }
        }
      }
    }
  }

  removeBorderWhiteBackground(d, sw, sh);
  cCtx.putImageData(imgData, 0, 0);
  return { canvas: crop, imgData };
}

function warpHorizontalSpanToCanonical(
  srcData: ImageData,
  outW: number,
  outH: number,
  options: {
    targetLeft: number;
    targetRight: number;
    influenceAtRow: (v: number) => number;
    measureRowY: number;
  }
): HTMLCanvasElement {
  const sw = srcData.width;
  const sh = srcData.height;
  const span = measureOpaqueHorizontalSpan(srcData.data, sw, options.measureRowY) ?? [
    options.targetLeft,
    options.targetRight,
  ];
  const srcL = span[0];
  const srcR = span[1];
  const srcW = Math.max(0.08, srcR - srcL);
  const dstW = options.targetRight - options.targetLeft;

  const out = document.createElement('canvas');
  out.width = outW;
  out.height = outH;
  const oCtx = out.getContext('2d')!;
  const dstData = oCtx.createImageData(outW, outH);
  const dd = dstData.data;

  for (let y = 0; y < outH; y++) {
    const v = y / Math.max(1, outH - 1);
    const weight = options.influenceAtRow(v);
    const sy = v * (sh - 1);

    for (let x = 0; x < outW; x++) {
      const u = x / Math.max(1, outW - 1);
      // Map destination tube coordinate smoothly back to source tube coordinate
      const mappedInTube =
        srcL + ((u - options.targetLeft) / dstW) * srcW;
      const suNorm = u * (1 - weight) + mappedInTube * weight;
      const [r, g, b, a] = sampleBilinear(srcData.data, sw, sh, suNorm * (sw - 1), sy);
      const p = (y * outW + x) * 4;
      dd[p] = r;
      dd[p + 1] = g;
      dd[p + 2] = b;
      dd[p + 3] = a;
    }
  }
  oCtx.putImageData(dstData, 0, 0);
  return out;
}

function buildStraightTile(img: HTMLImageElement): SnakeSpriteAsset {
  const { imgData } = extractNormalizedRegion(img, BOX_X0, BOX_Y0, BOX_W, BOX_H);
  // Snap top and bottom spans uniformly onto canonical tube width so straight-to-straight & straight-to-corner align 1:1
  const midSpan = measureOpaqueHorizontalSpan(
    imgData.data,
    imgData.width,
    Math.floor(imgData.height / 2)
  ) ?? [CANONICAL_TUBE_LEFT, CANONICAL_TUBE_RIGHT];

  const srcL = midSpan[0];
  const srcR = midSpan[1];
  const srcW = Math.max(0.08, srcR - srcL);
  const dstW = CANONICAL_TUBE_RIGHT - CANONICAL_TUBE_LEFT;

  const out = document.createElement('canvas');
  out.width = CANONICAL_TILE_PX;
  out.height = CANONICAL_TILE_PX;
  const oCtx = out.getContext('2d')!;
  const dstData = oCtx.createImageData(CANONICAL_TILE_PX, CANONICAL_TILE_PX);
  const dd = dstData.data;

  for (let y = 0; y < CANONICAL_TILE_PX; y++) {
    const v = y / (CANONICAL_TILE_PX - 1);
    const sy = v * (imgData.height - 1);
    for (let x = 0; x < CANONICAL_TILE_PX; x++) {
      const u = x / (CANONICAL_TILE_PX - 1);
      const su = srcL + ((u - CANONICAL_TUBE_LEFT) / dstW) * srcW;
      const [r, g, b, a] = sampleBilinear(
        imgData.data,
        imgData.width,
        imgData.height,
        su * (imgData.width - 1),
        sy
      );
      const p = (y * CANONICAL_TILE_PX + x) * 4;
      dd[p] = r;
      dd[p + 1] = g;
      dd[p + 2] = b;
      dd[p + 3] = a;
    }
  }
  oCtx.putImageData(dstData, 0, 0);
  return { canvas: out, width: CANONICAL_TILE_PX, height: CANONICAL_TILE_PX, cellHeightRatio: 1 };
}

function buildCornerTile(img: HTMLImageElement): SnakeSpriteAsset {
  const { imgData } = extractNormalizedRegion(img, BOX_X0, BOX_Y0, BOX_W, BOX_H);
  const sw = imgData.width;
  const sh = imgData.height;

  // Measure actual bottom exit (x-span near bottom edge) and right exit (y-span near right edge)
  const botSpan = measureOpaqueHorizontalSpan(imgData.data, sw, sh - 8) ?? [
    CANONICAL_TUBE_LEFT,
    CANONICAL_TUBE_RIGHT,
  ];
  const rightSpan = measureOpaqueVerticalSpan(imgData.data, sw, sh, sw - 8) ?? [
    CANONICAL_TUBE_LEFT,
    CANONICAL_TUBE_RIGHT,
  ];

  const bL = botSpan[0];
  const bW = Math.max(0.08, botSpan[1] - botSpan[0]);
  const rT = rightSpan[0];
  const rH = Math.max(0.08, rightSpan[1] - rightSpan[0]);
  const dstSpan = CANONICAL_TUBE_RIGHT - CANONICAL_TUBE_LEFT;

  const out = document.createElement('canvas');
  out.width = CANONICAL_TILE_PX;
  out.height = CANONICAL_TILE_PX;
  const oCtx = out.getContext('2d')!;
  const dstData = oCtx.createImageData(CANONICAL_TILE_PX, CANONICAL_TILE_PX);
  const dd = dstData.data;

  for (let y = 0; y < CANONICAL_TILE_PX; y++) {
    const v = y / (CANONICAL_TILE_PX - 1);
    const wBot = smoothstep(0.28, 1.0, v);

    for (let x = 0; x < CANONICAL_TILE_PX; x++) {
      const u = x / (CANONICAL_TILE_PX - 1);
      const wRight = smoothstep(0.28, 1.0, u);

      // Smoothly bend X coordinate near bottom edge, and Y coordinate near right edge
      const mappedU = bL + ((u - CANONICAL_TUBE_LEFT) / dstSpan) * bW;
      const mappedV = rT + ((v - CANONICAL_TUBE_LEFT) / dstSpan) * rH;

      const su = u * (1 - wBot) + mappedU * wBot;
      const sv = v * (1 - wRight) + mappedV * wRight;

      const [r, g, b, a] = sampleBilinear(imgData.data, sw, sh, su * (sw - 1), sv * (sh - 1));
      const p = (y * CANONICAL_TILE_PX + x) * 4;
      dd[p] = r;
      dd[p + 1] = g;
      dd[p + 2] = b;
      dd[p + 3] = a;
    }
  }
  oCtx.putImageData(dstData, 0, 0);
  return { canvas: out, width: CANONICAL_TILE_PX, height: CANONICAL_TILE_PX, cellHeightRatio: 1 };
}

function buildTailTile(img: HTMLImageElement): SnakeSpriteAsset {
  const { imgData } = extractNormalizedRegion(img, BOX_X0, BOX_Y0, BOX_W, BOX_H + 8);
  const canvas = warpHorizontalSpanToCanonical(
    imgData,
    CANONICAL_TILE_PX,
    CANONICAL_TILE_PX,
    {
      targetLeft: CANONICAL_TUBE_LEFT,
      targetRight: CANONICAL_TUBE_RIGHT,
      // Smoothly match canonical tube width along the top 35% of the tail
      influenceAtRow: (v) => smoothstep(0.45, 0.0, v),
      measureRowY: 8,
    }
  );
  return { canvas, width: CANONICAL_TILE_PX, height: CANONICAL_TILE_PX, cellHeightRatio: 1 };
}

function buildClosedHeadTile(img: HTMLImageElement): SnakeSpriteAsset {
  const overhangPxNorm = Math.round(BOX_H * HEAD_OVERHANG_RATIO); // ~98px above BOX_Y0
  const sy = BOX_Y0 - overhangPxNorm;
  const sh = BOX_H + overhangPxNorm;
  const outH = Math.round(CANONICAL_TILE_PX * (1 + HEAD_OVERHANG_RATIO));

  const { imgData } = extractNormalizedRegion(img, BOX_X0, sy, BOX_W, sh, true);
  const canvas = warpHorizontalSpanToCanonical(imgData, CANONICAL_TILE_PX, outH, {
    targetLeft: CANONICAL_TUBE_LEFT,
    targetRight: CANONICAL_TUBE_RIGHT,
    // Gently flare only the lower neck (bottom 28% of head canvas) so head shape & cheeks stay authentic
    influenceAtRow: (v) => smoothstep(0.72, 1.0, v),
    measureRowY: imgData.height - 6,
  });

  return {
    canvas,
    width: CANONICAL_TILE_PX,
    height: outH,
    cellHeightRatio: 1 / (1 + HEAD_OVERHANG_RATIO),
  };
}

/**
 * Synthesizes an excited wide-open-mouth variant directly over the loaded Snake head
 * canvas so the artwork, colors, DNA/leaf cheek icons, and dark slate outline match 100%.
 */
function buildOpenMouthHeadTile(closedHead: SnakeSpriteAsset): SnakeSpriteAsset {
  const c = document.createElement('canvas');
  c.width = closedHead.width;
  c.height = closedHead.height;
  const ctx = c.getContext('2d');
  if (!ctx) return closedHead;

  const w = closedHead.width;
  const h = closedHead.height;
  const cx = w * 0.5;
  const cellTopY = h * (1 - closedHead.cellHeightRatio); // ~62px on 317px tall head

  ctx.drawImage(closedHead.canvas, 0, 0);

  // Completely erase the forked closed-mouth tongue & upper tip above the snout
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillRect(0, 0, w, cellTopY + h * 0.045);
  ctx.restore();

  ctx.save();
  const mouthCenterY = cellTopY + h * 0.09;
  const mouthRx = w * 0.215;
  const mouthRy = h * 0.145;

  // Rounded open upper snout rim extending forward with matching #2c4251 outline
  const jawGrad = ctx.createLinearGradient(cx, mouthCenterY - mouthRy * 1.4, cx, mouthCenterY + mouthRy);
  jawGrad.addColorStop(0, '#9be770');
  jawGrad.addColorStop(0.55, '#73d4a8');
  jawGrad.addColorStop(1, '#4db6c7');
  ctx.fillStyle = jawGrad;
  ctx.strokeStyle = '#2c4251';
  ctx.lineWidth = Math.max(3.5, w * 0.022);
  ctx.beginPath();
  ctx.ellipse(cx, mouthCenterY - mouthRy * 0.22, mouthRx * 1.08, mouthRy * 1.15, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Snout nostrils on upper lip
  ctx.fillStyle = '#2c4251';
  ctx.beginPath();
  ctx.ellipse(cx - mouthRx * 0.34, mouthCenterY - mouthRy * 0.96, w * 0.012, h * 0.013, -0.35, 0, Math.PI * 2);
  ctx.ellipse(cx + mouthRx * 0.34, mouthCenterY - mouthRy * 0.96, w * 0.012, h * 0.013, 0.35, 0, Math.PI * 2);
  ctx.fill();

  // Wide-open excited mouth interior (deep berry throat + clean border)
  ctx.fillStyle = '#6d122d';
  ctx.beginPath();
  ctx.ellipse(cx, mouthCenterY + h * 0.01, mouthRx * 0.92, mouthRy * 0.85, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = Math.max(3, w * 0.02);
  ctx.strokeStyle = '#2c4251';
  ctx.stroke();

  // Happy coral-pink tongue inside wide open mouth
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, mouthCenterY + h * 0.01, mouthRx * 0.88, mouthRy * 0.8, 0, 0, Math.PI * 2);
  ctx.clip();

  const tongueGrad = ctx.createLinearGradient(cx, mouthCenterY, cx, mouthCenterY + mouthRy);
  tongueGrad.addColorStop(0, '#fb7185');
  tongueGrad.addColorStop(1, '#e11d48');
  ctx.fillStyle = tongueGrad;
  ctx.beginPath();
  ctx.ellipse(cx, mouthCenterY + mouthRy * 0.56, mouthRx * 0.72, mouthRy * 0.56, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tiny crisp white shine on upper mouth lip
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.beginPath();
  ctx.ellipse(cx - mouthRx * 0.44, mouthCenterY - mouthRy * 0.32, w * 0.02, h * 0.012, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.restore();
  return {
    canvas: c,
    width: closedHead.width,
    height: closedHead.height,
    cellHeightRatio: closedHead.cellHeightRatio,
  };
}

function buildFlaskSprite(img: HTMLImageElement): SnakeSpriteAsset {
  const target = CANONICAL_TILE_PX;
  const work = document.createElement('canvas');
  work.width = 512;
  work.height = 512;
  const wCtx = work.getContext('2d', { willReadFrequently: true })!;
  wCtx.drawImage(img, 0, 0, 512, 512);
  const imgData = wCtx.getImageData(0, 0, 512, 512);
  removeBorderWhiteBackground(imgData.data, 512, 512);
  wCtx.putImageData(imgData, 0, 0);

  // Tightly trim opaque Erlenmeyer bounds and center nicely inside square cell
  let minX = 512;
  let minY = 512;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < 512; y++) {
    for (let x = 0; x < 512; x++) {
      if (imgData.data[(y * 512 + x) * 4 + 3] > 24) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX <= minX || maxY <= minY) {
    minX = 0;
    minY = 0;
    maxX = 511;
    maxY = 511;
  }

  const bw = maxX - minX + 1;
  const bh = maxY - minY + 1;
  const maxDim = Math.max(bw, bh);
  const drawScale = (target * 0.88) / maxDim;
  const dw = bw * drawScale;
  const dh = bh * drawScale;

  const out = document.createElement('canvas');
  out.width = target;
  out.height = target;
  const oCtx = out.getContext('2d')!;
  oCtx.drawImage(
    work,
    minX,
    minY,
    bw,
    bh,
    (target - dw) / 2,
    (target - dh) / 2,
    dw,
    dh
  );
  return { canvas: out, width: target, height: target, cellHeightRatio: 1 };
}

function createFallbackTile(color: string, label: string): SnakeSpriteAsset {
  const c = document.createElement('canvas');
  c.width = CANONICAL_TILE_PX;
  c.height = CANONICAL_TILE_PX;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = color;
    ctx.fillRect(48, 0, CANONICAL_TILE_PX - 96, CANONICAL_TILE_PX);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 28px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, CANONICAL_TILE_PX / 2, CANONICAL_TILE_PX / 2);
  }
  return { canvas: c, width: CANONICAL_TILE_PX, height: CANONICAL_TILE_PX, cellHeightRatio: 1 };
}

let cachedPromise: Promise<LoadedSnakeSprites> | null = null;

export function preloadSnakeSprites(): Promise<LoadedSnakeSprites> {
  if (cachedPromise) return cachedPromise;

  cachedPromise = (async () => {
    const [headImg, straightImg, cornerImg, tailImg, flaskImg] = await Promise.all([
      loadImageElement(SNAKE_ART_ASSETS.head).catch(() => null),
      loadImageElement(SNAKE_ART_ASSETS.straight).catch(() => null),
      loadImageElement(SNAKE_ART_ASSETS.corner).catch(() => null),
      loadImageElement(SNAKE_ART_ASSETS.tail).catch(() => null),
      loadImageElement(SNAKE_ART_ASSETS.flask).catch(() => null),
    ]);

    const headClosed = headImg
      ? buildClosedHeadTile(headImg)
      : createFallbackTile('#4ade80', 'Kopf');
    const headOpen = buildOpenMouthHeadTile(headClosed);
    const straight = straightImg
      ? buildStraightTile(straightImg)
      : createFallbackTile('#2dd4bf', 'Body');
    const corner = cornerImg
      ? buildCornerTile(cornerImg)
      : createFallbackTile('#14b8a6', 'Kurve');
    const tail = tailImg
      ? buildTailTile(tailImg)
      : createFallbackTile('#0d9488', 'Schwanz');
    const flask = flaskImg
      ? buildFlaskSprite(flaskImg)
      : createFallbackTile('#a855f7', 'Kolben');

    return {
      headClosed,
      headOpen,
      straight,
      corner,
      tail,
      flask,
    };
  })();

  return cachedPromise;
}
