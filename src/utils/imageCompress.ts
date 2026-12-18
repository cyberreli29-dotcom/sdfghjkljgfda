import { BLUEPRINT_LIMITS } from './validation';

function drawAndCompressCanvas(
  source: HTMLImageElement | HTMLCanvasElement,
  srcWidth: number,
  srcHeight: number,
  maxDim: number,
  maxChars: number
): string {
  let w = Math.max(1, srcWidth);
  let h = Math.max(1, srcHeight);
  if (w > maxDim || h > maxDim) {
    if (w > h) {
      h = Math.max(1, Math.round((h * maxDim) / w));
      w = maxDim;
    } else {
      w = Math.max(1, Math.round((w * maxDim) / h));
      h = maxDim;
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas wird nicht unterstützt.');
  }
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(source, 0, 0, w, h);

  let quality = 0.78;
  let dataUrl = canvas.toDataURL('image/jpeg', quality);
  while (dataUrl.length > maxChars && quality > 0.28) {
    quality -= 0.12;
    dataUrl = canvas.toDataURL('image/jpeg', quality);
  }

  // Fallback scale-down if an ultra-detailed diagram still exceeds Firestore field limit
  if (dataUrl.length > maxChars) {
    const smaller = document.createElement('canvas');
    smaller.width = Math.max(240, Math.round(w * 0.7));
    smaller.height = Math.max(180, Math.round(h * 0.7));
    const sctx = smaller.getContext('2d');
    if (sctx) {
      sctx.fillStyle = '#ffffff';
      sctx.fillRect(0, 0, smaller.width, smaller.height);
      sctx.drawImage(canvas, 0, 0, smaller.width, smaller.height);
      dataUrl = smaller.toDataURL('image/jpeg', 0.65);
    }
  }

  if (dataUrl.length > maxChars) {
    throw new Error('Bild ist auch nach Komprimierung zu groß.');
  }
  return dataUrl;
}

export function compressCanvasToDataUrl(
  canvas: HTMLCanvasElement,
  maxChars: number = BLUEPRINT_LIMITS.NOTE_IMAGE_MAX_CHARS
): string {
  return drawAndCompressCanvas(canvas, canvas.width, canvas.height, 960, maxChars);
}

export function compressImageFile(
  file: File,
  maxChars: number = BLUEPRINT_LIMITS.DONATION_IMAGE_MAX_CHARS
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        try {
          resolve(
            drawAndCompressCanvas(img, img.naturalWidth || img.width, img.naturalHeight || img.height, 960, maxChars)
          );
        } catch (err) {
          reject(err instanceof Error ? err : new Error('Bild ist zu groß.'));
        }
      };
      img.onerror = () => reject(new Error('Bild konnte nicht geladen werden.'));
      img.src = String(ev.target?.result || '');
    };
    reader.onerror = () => reject(new Error('Datei konnte nicht gelesen werden.'));
    reader.readAsDataURL(file);
  });
}

export function compressImageUrlToDataUrl(
  url: string,
  maxChars: number = BLUEPRINT_LIMITS.NOTE_IMAGE_MAX_CHARS
): Promise<{ dataUrl: string; aspectRatio: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const w = Math.max(1, img.naturalWidth || img.width);
        const h = Math.max(1, img.naturalHeight || img.height);
        const dataUrl = drawAndCompressCanvas(img, w, h, 960, maxChars);
        resolve({ dataUrl, aspectRatio: Number((w / h).toFixed(4)) || 1.4 });
      } catch (err) {
        reject(err instanceof Error ? err : new Error('Bild konnte nicht komprimiert werden.'));
      }
    };
    img.onerror = () => reject(new Error('Bild konnte nicht geladen werden.'));
    img.src = url;
  });
}

export function rotateImageDataUrl90(
  dataUrl: string,
  maxChars: number = BLUEPRINT_LIMITS.NOTE_IMAGE_MAX_CHARS
): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      try {
        const w = Math.max(1, img.naturalWidth || img.width);
        const h = Math.max(1, img.naturalHeight || img.height);
        const canvas = document.createElement('canvas');
        canvas.width = h;
        canvas.height = w;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas wird nicht unterstützt.'));
          return;
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate(Math.PI / 2);
        ctx.drawImage(img, -w / 2, -h / 2, w, h);
        resolve(compressCanvasToDataUrl(canvas, maxChars));
      } catch (err) {
        reject(err instanceof Error ? err : new Error('Bild konnte nicht gedreht werden.'));
      }
    };
    img.onerror = () => reject(new Error('Bild konnte nicht gedreht werden.'));
    img.src = dataUrl;
  });
}
