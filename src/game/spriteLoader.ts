import { GAME_ART_ASSETS } from './gameTypes';

export interface SpriteAsset {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
}

export interface LoadedSprites {
  playerMascot: SpriteAsset;
  birdWingsUp: SpriteAsset;
  birdWingsDown: SpriteAsset;
  virusCloud: SpriteAsset;
  flatMover: SpriteAsset;
  gasCreature: SpriteAsset;
}

const MAX_PROCESSING_DIM = 420;

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load sprite: ${src}`));
    img.src = src;
  });
}

function isNearWhiteBackground(r: number, g: number, b: number): boolean {
  const minC = Math.min(r, g, b);
  const maxC = Math.max(r, g, b);
  // Pure or near-white neutral studio background (handles mild JPG ringing)
  return minC >= 224 && maxC - minC <= 26;
}

/**
 * Removes only border-connected white background via 4-way BFS flood fill so
 * interior whites (lab coats, eye sclera) remain completely opaque, then trims
 * transparent margins and optionally mirrors horizontally.
 */
function processSpriteToCanvas(
  img: HTMLImageElement,
  options: { mirrorHorizontal?: boolean } = {}
): SpriteAsset {
  const natW = img.naturalWidth || img.width || 256;
  const natH = img.naturalHeight || img.height || 256;
  const scale = Math.min(1, MAX_PROCESSING_DIM / Math.max(natW, natH));
  const w = Math.max(16, Math.round(natW * scale));
  const h = Math.max(16, Math.round(natH * scale));

  const work = document.createElement('canvas');
  work.width = w;
  work.height = h;
  const wCtx = work.getContext('2d', { willReadFrequently: true });
  if (!wCtx) {
    return { canvas: work, width: w, height: h };
  }

  wCtx.drawImage(img, 0, 0, w, h);
  const imgData = wCtx.getImageData(0, 0, w, h);
  const data = imgData.data;

  const total = w * h;
  const isBg = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const tryEnqueue = (idx: number) => {
    if (isBg[idx]) return;
    const p = idx * 4;
    if (isNearWhiteBackground(data[p], data[p + 1], data[p + 2])) {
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

  // Clear flooded background pixels
  for (let i = 0; i < total; i++) {
    if (isBg[i]) {
      data[i * 4 + 3] = 0;
    }
  }

  // Soften bright white fringe pixels adjacent to transparent background
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = y * w + x;
      if (isBg[idx]) continue;
      const touchesBg =
        isBg[idx - 1] || isBg[idx + 1] || isBg[idx - w] || isBg[idx + w];
      if (!touchesBg) continue;

      const p = idx * 4;
      const r = data[p];
      const g = data[p + 1];
      const b = data[p + 2];
      const maxC = Math.max(r, g, b);
      const minC = Math.min(r, g, b);
      const lum = (r + g + b) / 3;
      if (lum > 188 && maxC - minC <= 32) {
        const factor = Math.max(0, Math.min(1, (242 - lum) / 54));
        data[p + 3] = Math.round(data[p + 3] * factor);
      }
    }
  }

  wCtx.putImageData(imgData, 0, 0);

  // Trim transparent bounding box so draw sizes match hitbox bounds accurately
  let minX = w;
  let minY = h;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const alpha = data[(y * w + x) * 4 + 3];
      if (alpha > 18) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) {
    minX = 0;
    minY = 0;
    maxX = w - 1;
    maxY = h - 1;
  }

  const pad = 2;
  const sx = Math.max(0, minX - pad);
  const sy = Math.max(0, minY - pad);
  const sw = Math.min(w - sx, maxX - minX + 1 + pad * 2);
  const sh = Math.min(h - sy, maxY - minY + 1 + pad * 2);

  const out = document.createElement('canvas');
  out.width = sw;
  out.height = sh;
  const oCtx = out.getContext('2d');
  if (oCtx) {
    if (options.mirrorHorizontal) {
      oCtx.translate(sw, 0);
      oCtx.scale(-1, 1);
    }
    oCtx.drawImage(work, sx, sy, sw, sh, 0, 0, sw, sh);
  }

  return { canvas: out, width: sw, height: sh };
}

function createFallbackSprite(color: string, label: string): SpriteAsset {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(64, 64, 48, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0b2545';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 64, 64);
  }
  return { canvas: c, width: 128, height: 128 };
}

export function preloadLoadingBackdrops(): void {
  if (typeof Image === 'undefined') return;
  void loadImageElement(GAME_ART_ASSETS.loadingLandscape).catch(() => {});
  void loadImageElement(GAME_ART_ASSETS.loadingPortrait).catch(() => {});
  void loadImageElement(GAME_ART_ASSETS.iconSquare).catch(() => {});
}

export async function preloadAllGameSprites(
  onProgress: (percent: number) => void
): Promise<LoadedSprites> {
  const entries: {
    key: keyof LoadedSprites;
    src: string;
    mirror?: boolean;
    fallbackColor: string;
    fallbackLabel: string;
  }[] = [
    {
      key: 'playerMascot',
      src: GAME_ART_ASSETS.playerMascot,
      mirror: true, // Flip horizontally so mascot flies right
      fallbackColor: '#10b981',
      fallbackLabel: '3BT1',
    },
    {
      key: 'birdWingsUp',
      src: GAME_ART_ASSETS.birdWingsUp,
      fallbackColor: '#0ea5e9',
      fallbackLabel: 'Vogel',
    },
    {
      key: 'birdWingsDown',
      src: GAME_ART_ASSETS.birdWingsDown,
      fallbackColor: '#0284c7',
      fallbackLabel: 'Vogel',
    },
    {
      key: 'virusCloud',
      src: GAME_ART_ASSETS.virusCloud,
      fallbackColor: '#8b5cf6',
      fallbackLabel: 'Virus',
    },
    {
      key: 'flatMover',
      src: GAME_ART_ASSETS.flatMover,
      fallbackColor: '#0d9488',
      fallbackLabel: 'Bar',
    },
    {
      key: 'gasCreature',
      src: GAME_ART_ASSETS.gasCreature,
      fallbackColor: '#84cc16',
      fallbackLabel: 'Gas',
    },
  ];

  // Also warm up loading backdrops + icons in browser cache silently
  preloadLoadingBackdrops();

  const result: Partial<LoadedSprites> = {};
  let completed = 0;

  await Promise.all(
    entries.map(async (item) => {
      try {
        const img = await loadImageElement(item.src);
        result[item.key] = processSpriteToCanvas(img, {
          mirrorHorizontal: item.mirror,
        });
      } catch {
        result[item.key] = createFallbackSprite(
          item.fallbackColor,
          item.fallbackLabel
        );
      } finally {
        completed += 1;
        onProgress(Math.round((completed / entries.length) * 100));
      }
    })
  );

  return result as LoadedSprites;
}
