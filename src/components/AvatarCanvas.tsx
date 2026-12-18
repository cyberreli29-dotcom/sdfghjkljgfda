import React, { useEffect, useState } from 'react';
import {
  ADMIN_PORTRAIT_ID,
  ADMIN_PORTRAIT_IMAGE,
  ANATOMIE_PORTRAIT_ID,
  ANATOMIE_PORTRAIT_IMAGE,
  AVATAR_EYES,
  AVATAR_HAIRS,
  AVATAR_MOUTHS,
  AVATAR_OUTFITS,
  BASE_BUST_IMAGE,
} from '../constants/assets';
import type { AvatarConfig } from '../types';

const CANVAS_SIZE = 256;
const BLANK_FACE_SRC =
  AVATAR_OUTFITS.find((o) => o.id === 'leather_jacket')?.src || BASE_BUST_IMAGE;

const composedCache = new Map<string, string>();
const imagePromiseCache = new Map<string, Promise<HTMLImageElement>>();
let blankReferenceDataPromise: Promise<Uint8ClampedArray> | null = null;

function loadImage(src: string): Promise<HTMLImageElement> {
  const existing = imagePromiseCache.get(src);
  if (existing) return existing;

  const promise = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => {
      imagePromiseCache.delete(src);
      reject(err);
    };
    img.src = src;
  });

  imagePromiseCache.set(src, promise);
  return promise;
}

function getImagePixels(img: HTMLImageElement): Uint8ClampedArray {
  const canvas = document.createElement('canvas');
  canvas.width = CANVAS_SIZE;
  canvas.height = CANVAS_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new Uint8ClampedArray(CANVAS_SIZE * CANVAS_SIZE * 4);
  ctx.drawImage(img, 0, 0, CANVAS_SIZE, CANVAS_SIZE);
  return ctx.getImageData(0, 0, CANVAS_SIZE, CANVAS_SIZE).data;
}

function getBlankReferencePixels(): Promise<Uint8ClampedArray> {
  if (blankReferenceDataPromise) return blankReferenceDataPromise;

  blankReferenceDataPromise = Promise.all([
    loadImage(BLANK_FACE_SRC),
    loadImage(BASE_BUST_IMAGE),
  ])
    .then(([blankFaceImg, baseBodyImg]) => {
      const faceData = getImagePixels(blankFaceImg);
      const bodyData = getImagePixels(baseBodyImg);
      const combined = new Uint8ClampedArray(CANVAS_SIZE * CANVAS_SIZE * 4);
      const splitY = Math.round(CANVAS_SIZE * 0.57);

      for (let y = 0; y < CANVAS_SIZE; y++) {
        const src = y < splitY ? faceData : bodyData;
        const rowStart = y * CANVAS_SIZE * 4;
        const rowEnd = rowStart + CANVAS_SIZE * 4;
        combined.set(src.subarray(rowStart, rowEnd), rowStart);
      }
      return combined;
    })
    .catch((err) => {
      blankReferenceDataPromise = null;
      throw err;
    });

  return blankReferenceDataPromise;
}

function blendBoxFromSource(
  target: Uint8ClampedArray,
  source: Uint8ClampedArray,
  xMinRatio: number,
  xMaxRatio: number,
  yMinRatio: number,
  yMaxRatio: number,
  featherPx: number
) {
  const x0 = Math.round(CANVAS_SIZE * xMinRatio);
  const x1 = Math.round(CANVAS_SIZE * xMaxRatio);
  const y0 = Math.round(CANVAS_SIZE * yMinRatio);
  const y1 = Math.round(CANVAS_SIZE * yMaxRatio);

  for (let y = y0; y <= y1; y++) {
    const wy =
      Math.min(1, (y - y0) / featherPx, (y1 - y) / featherPx);
    for (let x = x0; x <= x1; x++) {
      const wx =
        Math.min(1, (x - x0) / featherPx, (x1 - x) / featherPx);
      const weight = Math.max(0, Math.min(wx, wy));
      if (weight <= 0) continue;

      const idx = (y * CANVAS_SIZE + x) * 4;
      const inv = 1 - weight;
      target[idx] = Math.round(target[idx] * inv + source[idx] * weight);
      target[idx + 1] = Math.round(target[idx + 1] * inv + source[idx + 1] * weight);
      target[idx + 2] = Math.round(target[idx + 2] * inv + source[idx + 2] * weight);
      target[idx + 3] = 255;
    }
  }
}

async function composeAvatarDataUrl(avatar: AvatarConfig): Promise<string> {
  const cacheKey = `${avatar.avatarOutfit}|${avatar.avatarHair}|${avatar.avatarEyes}|${avatar.avatarMouth}`;
  const cached = composedCache.get(cacheKey);
  if (cached) return cached;

  const outfitOpt =
    AVATAR_OUTFITS.find((o) => o.id === avatar.avatarOutfit) || AVATAR_OUTFITS[0];
  const eyesOpt =
    AVATAR_EYES.find((e) => e.id === avatar.avatarEyes) || AVATAR_EYES[0];
  const mouthOpt =
    AVATAR_MOUTHS.find((m) => m.id === avatar.avatarMouth) || AVATAR_MOUTHS[0];
  const hairOpt =
    AVATAR_HAIRS.find((h) => h.id === avatar.avatarHair) || AVATAR_HAIRS[0];

  const hasHair = hairOpt.id !== 'none';

  const [outfitImg, eyesImg, mouthImg, hairImg, blankRef] = await Promise.all([
    loadImage(outfitOpt.src),
    loadImage(eyesOpt.src),
    loadImage(mouthOpt.src),
    hasHair ? loadImage(hairOpt.src) : Promise.resolve(null),
    hasHair ? getBlankReferencePixels() : Promise.resolve(null),
  ]);

  const canvas = document.createElement('canvas');
  canvas.width = CANVAS_SIZE;
  canvas.height = CANVAS_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return outfitOpt.src;

  ctx.drawImage(outfitImg, 0, 0, CANVAS_SIZE, CANVAS_SIZE);
  const targetImageData = ctx.getImageData(0, 0, CANVAS_SIZE, CANVAS_SIZE);
  const target = targetImageData.data;

  // Merge eyes + eyebrows region (sits cleanly above nose & mouth)
  const eyesData = getImagePixels(eyesImg);
  blendBoxFromSource(target, eyesData, 0.29, 0.71, 0.22, 0.435, 6);

  // Merge mouth region (sits cleanly below nose dot, above chin border)
  const mouthData = getImagePixels(mouthImg);
  blendBoxFromSource(target, mouthData, 0.35, 0.65, 0.44, 0.575, 5);

  // Merge hair pixels by diffing against blank head + bare body reference
  if (hairImg && blankRef) {
    const hairData = getImagePixels(hairImg);
    const cx = CANVAS_SIZE * 0.5;
    const cy = CANVAS_SIZE * 0.43;
    const rx = CANVAS_SIZE * 0.1;
    const ry = CANVAS_SIZE * 0.1;

    for (let y = 0; y < CANVAS_SIZE; y++) {
      const dy = (y - cy) / ry;
      for (let x = 0; x < CANVAS_SIZE; x++) {
        const dx = (x - cx) / rx;
        if (dx * dx + dy * dy <= 1) {
          continue;
        }
        const idx = (y * CANVAS_SIZE + x) * 4;
        const diff =
          Math.abs(hairData[idx] - blankRef[idx]) +
          Math.abs(hairData[idx + 1] - blankRef[idx + 1]) +
          Math.abs(hairData[idx + 2] - blankRef[idx + 2]);

        if (diff > 34) {
          const weight = Math.min(1, (diff - 34) / 34);
          const inv = 1 - weight;
          target[idx] = Math.round(target[idx] * inv + hairData[idx] * weight);
          target[idx + 1] = Math.round(target[idx + 1] * inv + hairData[idx + 1] * weight);
          target[idx + 2] = Math.round(target[idx + 2] * inv + hairData[idx + 2] * weight);
          target[idx + 3] = 255;
        }
      }
    }
  }

  ctx.putImageData(targetImageData, 0, 0);
  const dataUrl = canvas.toDataURL('image/png');
  composedCache.set(cacheKey, dataUrl);
  return dataUrl;
}

interface AvatarCanvasProps {
  avatar: AvatarConfig;
  square?: boolean;
  className?: string;
}

export function AvatarCanvas({
  avatar,
  square = false,
  className = 'w-10 h-10',
}: AvatarCanvasProps) {
  const shapeClass = square ? 'rounded-2xl' : 'rounded-full';
  const isAdminPortrait =
    avatar.avatarMode === 'portrait' &&
    avatar.avatarPortraitId === ADMIN_PORTRAIT_ID;
  const isAnatomiePortrait =
    avatar.avatarPortraitId === ANATOMIE_PORTRAIT_ID;
  const isStaticPortrait = isAdminPortrait || isAnatomiePortrait;
  const cacheKey = `${avatar.avatarOutfit}|${avatar.avatarHair}|${avatar.avatarEyes}|${avatar.avatarMouth}`;
  const fallbackSrc =
    AVATAR_OUTFITS.find((o) => o.id === avatar.avatarOutfit)?.src || BASE_BUST_IMAGE;

  const [composedUrl, setComposedUrl] = useState<string>(
    () => composedCache.get(cacheKey) || fallbackSrc
  );

  useEffect(() => {
    if (isStaticPortrait) return;

    const cached = composedCache.get(cacheKey);
    if (cached) {
      setComposedUrl(cached);
      return;
    }

    let cancelled = false;
    composeAvatarDataUrl(avatar)
      .then((url) => {
        if (!cancelled) {
          setComposedUrl(url);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setComposedUrl(fallbackSrc);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [
    isStaticPortrait,
    avatar,
    avatar.avatarOutfit,
    avatar.avatarHair,
    avatar.avatarEyes,
    avatar.avatarMouth,
    cacheKey,
    fallbackSrc,
  ]);

  const imgSrc = isAnatomiePortrait
    ? ANATOMIE_PORTRAIT_IMAGE
    : isAdminPortrait
    ? ADMIN_PORTRAIT_IMAGE
    : composedUrl;
  const imgAlt = isAnatomiePortrait
    ? 'Anatomie Charakter-Avatar'
    : isAdminPortrait
    ? 'Admin Charakter-Avatar'
    : 'Dein Charakter-Avatar';

  return (
    <div
      className={`relative aspect-square bg-white overflow-hidden border border-slate-200 shrink-0 ${shapeClass} ${className}`}
    >
      <img
        src={imgSrc}
        alt={imgAlt}
        referrerPolicy="no-referrer"
        className={`w-full h-full object-cover block ${
          isStaticPortrait ? 'object-top' : ''
        }`}
      />
    </div>
  );
}
