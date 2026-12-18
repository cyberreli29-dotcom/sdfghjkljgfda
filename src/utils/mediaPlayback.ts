export function formatAudioTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const totalSec = Math.floor(sec);
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export function clampSeekTime(targetSec: number, duration: number): number {
  if (!Number.isFinite(targetSec) || targetSec <= 0) return 0;
  if (!Number.isFinite(duration) || duration <= 0) {
    return targetSec;
  }
  const safeMax = duration > 0.25 ? duration - 0.1 : duration;
  return Math.max(0, Math.min(safeMax, targetSec));
}

export function computeSeekTargetAfterSkip(
  currentSec: number,
  deltaSec: number,
  duration: number
): number {
  const safeCurrent = Number.isFinite(currentSec) ? currentSec : 0;
  const safeDelta = Number.isFinite(deltaSec) ? deltaSec : 0;
  return clampSeekTime(safeCurrent + safeDelta, duration);
}

export function shouldAcceptSeekedTime(
  actualSec: number,
  targetSec: number,
  toleranceSec = 1.5
): boolean {
  if (!Number.isFinite(actualSec) || !Number.isFinite(targetSec)) return false;
  return Math.abs(actualSec - targetSec) <= toleranceSec;
}

export function findSlideIndexForTime(
  slides: ReadonlyArray<{ timestampSec?: number }>,
  currentTime: number
): number {
  if (slides.length === 0) return 0;
  const safeTime = Number.isFinite(currentTime) ? currentTime : 0;
  let active = 0;
  for (let i = 0; i < slides.length; i++) {
    const ts = slides[i]?.timestampSec;
    if (typeof ts === 'number' && Number.isFinite(ts) && safeTime + 0.25 >= ts) {
      active = i;
    }
  }
  return active;
}

export function findChapterIndexForTime(
  chapters: ReadonlyArray<{ timeSec: number }>,
  currentTime: number
): number {
  if (chapters.length === 0) return -1;
  const safeTime = Number.isFinite(currentTime) ? currentTime : 0;
  let active = 0;
  for (let i = 0; i < chapters.length; i++) {
    if (safeTime + 0.25 >= chapters[i].timeSec) {
      active = i;
    }
  }
  return active;
}

export function isChapterBeyondAudioDuration(targetSec: number, duration: number): boolean {
  return (
    Number.isFinite(duration) &&
    duration > 1 &&
    Number.isFinite(targetSec) &&
    targetSec > duration + 0.5
  );
}

const YOUTUBE_ID_REGEX = /^[a-zA-Z0-9_-]{6,20}$/;

export function extractYouTubeVideoId(rawUrl?: string | null): string | null {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
    let candidate: string | null = null;

    if (host === 'youtu.be') {
      candidate = parsed.pathname.split('/').filter(Boolean)[0] ?? null;
    } else if (
      host === 'youtube.com' ||
      host === 'm.youtube.com' ||
      host === 'youtube-nocookie.com'
    ) {
      if (parsed.pathname === '/watch') {
        candidate = parsed.searchParams.get('v');
      } else {
        const parts = parsed.pathname.split('/').filter(Boolean);
        if (parts[0] === 'embed' || parts[0] === 'shorts' || parts[0] === 'live') {
          candidate = parts[1] ?? null;
        }
      }
    }

    if (candidate && YOUTUBE_ID_REGEX.test(candidate)) {
      return candidate;
    }
  } catch {
    return null;
  }

  return null;
}

export function getYouTubeEmbedUrl(rawUrl?: string | null): string | null {
  const id = extractYouTubeVideoId(rawUrl);
  if (!id) return null;
  return `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1`;
}
