import React, { useEffect, useState } from 'react';
import { MASCOT_IMAGES } from '../constants/assets';
import type { MascotMood } from '../types';

interface MascotAvatarProps {
  mood?: MascotMood;
  className?: string;
  alt?: string;
}

let preloadedAll = false;

export function MascotAvatar({
  mood = 'neutral',
  className = 'w-12 h-12',
  alt = '3BT1 Maskottchen',
}: MascotAvatarProps) {
  const src = MASCOT_IMAGES[mood] || MASCOT_IMAGES.neutral;
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  useEffect(() => {
    if (preloadedAll || typeof window === 'undefined') return;
    preloadedAll = true;
    Object.values(MASCOT_IMAGES).forEach((url) => {
      const img = new Image();
      img.src = url;
    });
  }, []);

  if (failedSrc === src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`rounded-full bg-emerald-100 border border-emerald-200 flex items-center justify-center text-emerald-800 font-bold text-xs select-none ${className}`}
      >
        3BT1
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      decoding="async"
      onError={() => setFailedSrc(src)}
      className={`object-contain select-none ${className}`}
    />
  );
}
