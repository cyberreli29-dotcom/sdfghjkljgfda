import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Film,
  Headphones,
  Loader2,
  Lock,
  Maximize2,
  Pause,
  Play,
  Presentation,
  RotateCcw,
  RotateCw,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { AudioChapter, SlideItem } from '../../types';
import {
  deleteUnitAudio,
  loadUnitAudio,
  saveUnitAudio,
  type StoredAdminAudio,
} from '../../utils/adminAudioStore';
import {
  clampSeekTime,
  computeSeekTargetAfterSkip,
  findChapterIndexForTime,
  findSlideIndexForTime,
  formatAudioTime,
  getYouTubeEmbedUrl,
  isChapterBeyondAudioDuration,
  shouldAcceptSeekedTime,
} from '../../utils/mediaPlayback';

interface MediaAndSlidesModuleProps {
  unitId: string;
  isAdmin?: boolean;
  audioUrl: string;
  audioTitle: string;
  audioDurationLabel: string;
  audioChapters: AudioChapter[];
  slides: SlideItem[];
  videoUrl?: string;
  videoTitle?: string;
  videoNote: string;
  mediaExternalUrl?: string;
  mediaExternalLabel?: string;
}

interface PendingSeek {
  targetSec: number;
  autoPlay: boolean;
  attempts: number;
}

interface SlideGalleryGridProps {
  slides: SlideItem[];
  activeSlideIdx: number;
  syncedSlideIdx: number;
  manualSlideIdx: number | null;
  mediaMode: 'synced' | 'audio' | 'video';
  isPlaying: boolean;
  hasAudioSource: boolean;
  onZoomSlide: (idx: number) => void;
  onPlayOrToggleSlide: (idx: number) => void;
  onShowSlideOnStage: (idx: number) => void;
}

const SlideGalleryGrid = memo(function SlideGalleryGrid({
  slides,
  activeSlideIdx,
  syncedSlideIdx,
  manualSlideIdx,
  mediaMode,
  isPlaying,
  hasAudioSource,
  onZoomSlide,
  onPlayOrToggleSlide,
  onShowSlideOnStage,
}: SlideGalleryGridProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <p className="text-xs font-semibold text-slate-500">
            1:1 Originalmaterial aus deinem Unterricht
          </p>
          <h4 className="font-display text-lg font-bold text-[#0b2545]">
            Alle {slides.length} PowerPoint-Folien zum Durchblättern &amp; Vergrößern
          </h4>
        </div>
        <span className="text-xs text-slate-500">
          Klicke auf eine Folie zum Vergrößern oder Synchronisieren
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {slides.map((slide, idx) => {
          const isActive = idx === activeSlideIdx && mediaMode === 'synced';
          const isPlayingThisSlide =
            isPlaying && manualSlideIdx === null && syncedSlideIdx === idx;
          const hasSlideAudio =
            hasAudioSource && typeof slide.audioStartSec === 'number';
          return (
            <article
              key={slide.id}
              className={`bg-white rounded-2xl border overflow-hidden transition-colors flex flex-col ${
                isActive
                  ? 'border-[#0d9488] ring-2 ring-[#0d9488]/20'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <button
                type="button"
                onClick={() => onZoomSlide(idx)}
                aria-label={`${slide.title} vergrößern`}
                className="relative aspect-video bg-[#efede8] overflow-hidden group cursor-pointer text-left touch-manipulation"
              >
                <img
                  src={slide.imageUrl}
                  alt={slide.title}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                />
                <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-[#0b2545]/85 text-white font-mono text-[11px] font-semibold tabular-nums">
                  {String(slide.slideNumber).padStart(2, '0')}
                </span>
                <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#0b2545]/80 text-white text-[11px] font-semibold">
                  <Maximize2 className="w-3 h-3" />
                  <span>Vergrößern</span>
                </span>
              </button>

              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <h5 className="font-display font-bold text-sm text-[#0b2545]">
                    {slide.title}
                  </h5>
                  <ul className="mt-2 space-y-1">
                    {slide.takeaways.map((t, tIdx) => (
                      <li
                        key={tIdx}
                        className="text-xs text-slate-600 leading-relaxed"
                      >
                        • {t}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap">
                  {hasSlideAudio ? (
                    <button
                      type="button"
                      onClick={() => onPlayOrToggleSlide(idx)}
                      aria-label={
                        isPlayingThisSlide
                          ? `${slide.title} pausieren`
                          : `${slide.title} ab ${formatAudioTime(slide.audioStartSec ?? 0)} abspielen`
                      }
                      className={`inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-xl text-xs font-bold tabular-nums cursor-pointer transition-colors touch-manipulation ${
                        isPlayingThisSlide
                          ? 'bg-[#0d9488] text-white shadow-xs'
                          : 'bg-emerald-50 hover:bg-emerald-100 text-[#0f5c4d] border border-emerald-200'
                      }`}
                    >
                      {isPlayingThisSlide ? (
                        <Pause className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <Play className="w-3.5 h-3.5 fill-current shrink-0" />
                      )}
                      <span>
                        {isPlayingThisSlide ? 'Pause' : 'Abspielen'} ·{' '}
                        {formatAudioTime(slide.audioStartSec ?? 0)}
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onShowSlideOnStage(idx)}
                      className="min-h-[44px] px-3 rounded-xl bg-emerald-50 text-xs font-semibold text-[#0d9488] hover:bg-emerald-100 cursor-pointer touch-manipulation"
                    >
                      Auf Bühne zeigen
                    </button>
                  )}

                  <div className="flex items-center gap-1">
                    {hasSlideAudio && (
                      <button
                        type="button"
                        onClick={() => onShowSlideOnStage(idx)}
                        className="min-h-[44px] px-2.5 text-xs font-semibold text-slate-600 hover:text-[#0b2545] cursor-pointer touch-manipulation"
                      >
                        Bühne
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onZoomSlide(idx)}
                      className="min-h-[44px] px-2.5 text-xs font-semibold text-[#0b2545] hover:text-[#0d9488] cursor-pointer touch-manipulation"
                    >
                      Öffnen
                    </button>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
});

export function MediaAndSlidesModule({
  unitId,
  isAdmin = false,
  audioUrl: initialAudioUrl,
  audioTitle,
  audioDurationLabel,
  audioChapters,
  slides,
  videoUrl: initialVideoUrl,
  videoTitle,
  videoNote,
  mediaExternalUrl,
  mediaExternalLabel,
}: MediaAndSlidesModuleProps) {
  const [mediaMode, setMediaMode] = useState<'synced' | 'audio' | 'video'>('synced');
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const pendingSeekRef = useRef<PendingSeek | null>(null);
  const isScrubbingRef = useRef(false);
  const lastTimeCommitMsRef = useRef(0);
  const lastCommittedTimeRef = useRef(0);
  const touchStartXRef = useRef<number | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [scrubTime, setScrubTime] = useState<number | null>(null);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [chapterNotice, setChapterNotice] = useState<string | null>(null);
  const [manualSlideIdx, setManualSlideIdx] = useState<number | null>(null);
  const [zoomedSlideIdx, setZoomedSlideIdx] = useState<number | null>(null);
  const [miniPlayerDismissed, setMiniPlayerDismissed] = useState(false);

  const [customAudio, setCustomAudio] = useState<StoredAdminAudio | null>(null);
  const [audioUploading, setAudioUploading] = useState(false);
  const [audioUploadPct, setAudioUploadPct] = useState(0);
  const [audioUploadMsg, setAudioUploadMsg] = useState<string | null>(null);
  const [audioUploadErr, setAudioUploadErr] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let active = true;
    setCustomAudio(null);
    void loadUnitAudio(unitId).then((loaded) => {
      if (active && loaded) {
        setCustomAudio(loaded);
      }
    });
    return () => {
      active = false;
    };
  }, [unitId]);

  const effectiveAudioUrl = customAudio?.url || initialAudioUrl || '';
  const hasAudioSource = Boolean(effectiveAudioUrl);
  const hasVideoSource = Boolean(initialVideoUrl);
  const youtubeEmbedUrl = useMemo(
    () => getYouTubeEmbedUrl(initialVideoUrl),
    [initialVideoUrl]
  );

  // Fallback max range before audio metadata duration loads so sliders never get stuck at max=100
  const sliderMaxDuration = useMemo(() => {
    if (duration > 0) return duration;
    const maxChapterSec = audioChapters.reduce(
      (max, c) => Math.max(max, c.timeSec),
      0
    );
    const maxSlideSec = slides.reduce(
      (max, s) => Math.max(max, s.audioStartSec ?? 0),
      0
    );
    return Math.max(100, maxChapterSec + 45, maxSlideSec + 45);
  }, [audioChapters, duration, slides]);

  const displayedTime = scrubTime !== null ? scrubTime : currentTime;

  const zoomedSlide =
    zoomedSlideIdx !== null ? slides[zoomedSlideIdx] ?? null : null;

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    el.playbackRate = playbackRate;
  }, [playbackRate, effectiveAudioUrl]);

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    el.muted = isMuted;
  }, [isMuted, effectiveAudioUrl]);

  useEffect(() => {
    pendingSeekRef.current = null;
    isScrubbingRef.current = false;
    lastTimeCommitMsRef.current = 0;
    lastCommittedTimeRef.current = 0;
    setCurrentTime(0);
    setScrubTime(null);
    setDuration(0);
    setIsPlaying(false);
    setAudioError(null);
    setChapterNotice(null);
    setManualSlideIdx(null);
    setZoomedSlideIdx(null);
    setMiniPlayerDismissed(false);
  }, [effectiveAudioUrl]);

  const handleAdminAudioSelected = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setAudioUploading(true);
    setAudioUploadPct(0);
    setAudioUploadMsg(null);
    setAudioUploadErr(null);
    try {
      const saved = await saveUnitAudio(unitId, file, (pct) =>
        setAudioUploadPct(pct)
      );
      setCustomAudio(saved);
      setAudioUploadMsg(
        saved.storageScope === 'server'
          ? `„${saved.fileName}“ wurde auf dem Server gespeichert und ist jetzt für alle verfügbar.`
          : `„${saved.fileName}“ wurde lokal im Browser gespeichert.`
      );
    } catch (err) {
      setAudioUploadErr(
        err instanceof Error
          ? err.message
          : 'Audiodatei konnte nicht hochgeladen werden.'
      );
    } finally {
      setAudioUploading(false);
    }
  };

  const handleAdminAudioDelete = async () => {
    setAudioUploadMsg(null);
    setAudioUploadErr(null);
    try {
      await deleteUnitAudio(unitId);
      setCustomAudio(null);
      setAudioUploadMsg(
        initialAudioUrl
          ? 'Benutzerdefinierte MP3 entfernt – Standard-Audio wieder aktiv.'
          : 'Benutzerdefinierte Audiodatei entfernt.'
      );
    } catch (err) {
      setAudioUploadErr(
        err instanceof Error ? err.message : 'Audiodatei konnte nicht gelöscht werden.'
      );
    }
  };

  useEffect(() => {
    if (zoomedSlideIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setZoomedSlideIdx(null);
      } else if (e.key === 'ArrowRight') {
        setZoomedSlideIdx((prev) =>
          prev === null ? null : (prev + 1) % slides.length
        );
      } else if (e.key === 'ArrowLeft') {
        setZoomedSlideIdx((prev) =>
          prev === null ? null : (prev - 1 + slides.length) % slides.length
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoomedSlideIdx, slides.length]);

  const slideTimestamps = useMemo(
    () => slides.map((s) => ({ timestampSec: s.audioStartSec ?? 0 })),
    [slides]
  );

  const syncedSlideIdx = useMemo(
    () => findSlideIndexForTime(slideTimestamps, displayedTime),
    [slideTimestamps, displayedTime]
  );

  const activeSlideIdx = manualSlideIdx !== null ? manualSlideIdx : syncedSlideIdx;
  const activeSlide = slides[activeSlideIdx] || slides[0];

  const activeChapterIdx = useMemo(() => {
    const referenceTime =
      (!hasAudioSource || chapterNotice !== null) && manualSlideIdx !== null
        ? activeSlide?.audioStartSec ?? displayedTime
        : displayedTime;
    return findChapterIndexForTime(audioChapters, referenceTime);
  }, [
    audioChapters,
    displayedTime,
    hasAudioSource,
    chapterNotice,
    manualSlideIdx,
    activeSlide,
  ]);

  const applyPendingSeek = useCallback((el: HTMLAudioElement) => {
    const pending = pendingSeekRef.current;
    if (!pending) return;

    const effectiveDur =
      Number.isFinite(el.duration) && el.duration > 0 ? el.duration : 0;
    const clamped = clampSeekTime(pending.targetSec, effectiveDur);

    if (el.readyState < 1) {
      return;
    }

    try {
      if (!shouldAcceptSeekedTime(el.currentTime, clamped, 0.9)) {
        el.currentTime = clamped;
      }
      lastCommittedTimeRef.current = clamped;
      setCurrentTime(clamped);

      if (shouldAcceptSeekedTime(el.currentTime, clamped, 1.5)) {
        pendingSeekRef.current = null;
      } else {
        pending.attempts += 1;
        if (pending.attempts >= 12) {
          pendingSeekRef.current = null;
        }
      }
    } catch {
      pending.attempts += 1;
      if (pending.attempts >= 12) {
        pendingSeekRef.current = null;
      }
    }
  }, []);

  const seekTo = useCallback(
    (timeSec: number, autoPlay = true, preserveManualSlide = false) => {
      const el = audioRef.current;
      const knownDur =
        el && Number.isFinite(el.duration) && el.duration > 0
          ? el.duration
          : duration;
      const target = clampSeekTime(timeSec, knownDur);
      const matchingIdx = findSlideIndexForTime(slideTimestamps, target);

      setAudioError(null);
      setChapterNotice(null);

      if (!el || !hasAudioSource) {
        setCurrentTime(target);
        setScrubTime(null);
        setManualSlideIdx(matchingIdx);
        return;
      }

      if (!preserveManualSlide && isChapterBeyondAudioDuration(timeSec, knownDur)) {
        const directSlide = findSlideIndexForTime(slideTimestamps, timeSec);
        setManualSlideIdx(directSlide);
        setChapterNotice(
          `Themenmarker (${formatAudioTime(timeSec)}) liegt hinter der aktuellen MP3-Länge (${formatAudioTime(knownDur)}) — Folie ${slides[directSlide]?.slideNumber ?? directSlide + 1} wird direkt angezeigt.`
        );
        return;
      }

      if (!preserveManualSlide) {
        setManualSlideIdx(null);
      }
      setMiniPlayerDismissed(false);
      setScrubTime(null);
      pendingSeekRef.current = {
        targetSec: target,
        autoPlay,
        attempts: 0,
      };
      lastCommittedTimeRef.current = target;
      lastTimeCommitMsRef.current = performance.now();
      setCurrentTime(target);

      if (el.readyState === 0) {
        try {
          el.load();
        } catch {
          // ignore load error
        }
      } else {
        try {
          el.currentTime = target;
        } catch {
          // retry cleanly in loadedmetadata / canplay / play()
        }
      }

      if (autoPlay) {
        try {
          const playPromise = el.play();
          if (playPromise && typeof playPromise.then === 'function') {
            playPromise
              .then(() => {
                applyPendingSeek(el);
              })
              .catch(() => {
                setIsPlaying(false);
              });
          }
        } catch {
          setIsPlaying(false);
        }
      }
    },
    [applyPendingSeek, duration, hasAudioSource, slideTimestamps, slides]
  );

  const togglePlay = useCallback(() => {
    const el = audioRef.current;
    if (!el || !hasAudioSource) return;
    setAudioError(null);
    setChapterNotice(null);
    setMiniPlayerDismissed(false);

    if (el.paused) {
      // If user manually inspected a slide (e.g. Folie 2) and hits Play without having moved audio there yet,
      // sync audio cleanly to that slide's timestamp!
      if (manualSlideIdx !== null) {
        const targetSlide = slides[manualSlideIdx];
        if (
          targetSlide &&
          typeof targetSlide.audioStartSec === 'number' &&
          Math.abs((el.currentTime || 0) - targetSlide.audioStartSec) > 2
        ) {
          seekTo(targetSlide.audioStartSec, true);
          return;
        }
      }
      setManualSlideIdx(null);

      try {
        if (el.readyState === 0) {
          el.load();
        }
        const playPromise = el.play();
        if (playPromise && typeof playPromise.then === 'function') {
          playPromise
            .then(() => {
              applyPendingSeek(el);
            })
            .catch(() => {
              setIsPlaying(false);
            });
        }
      } catch {
        setIsPlaying(false);
      }
    } else {
      el.pause();
    }
  }, [applyPendingSeek, hasAudioSource, manualSlideIdx, seekTo, slides]);

  const skipBy = useCallback(
    (deltaSec: number) => {
      const el = audioRef.current;
      const baseTime =
        manualSlideIdx !== null &&
        typeof slides[manualSlideIdx]?.audioStartSec === 'number' &&
        !isPlaying &&
        Math.abs(currentTime - (slides[manualSlideIdx]?.audioStartSec ?? 0)) > 2
          ? (slides[manualSlideIdx]?.audioStartSec ?? currentTime)
          : scrubTime ?? (el ? el.currentTime || currentTime : currentTime);
      const effectiveDur =
        el && Number.isFinite(el.duration) && el.duration > 0
          ? el.duration
          : sliderMaxDuration;
      const nextTime = computeSeekTargetAfterSkip(baseTime, deltaSec, effectiveDur);
      seekTo(nextTime, isPlaying);
    },
    [currentTime, isPlaying, manualSlideIdx, scrubTime, seekTo, sliderMaxDuration, slides]
  );

  const playOrToggleSlide = useCallback(
    (idx: number) => {
      const targetSlide = slides[idx];
      if (!targetSlide) return;
      const isCurrentlyPlayingThisSlide =
        isPlaying && manualSlideIdx === null && syncedSlideIdx === idx;
      if (isCurrentlyPlayingThisSlide) {
        audioRef.current?.pause();
        return;
      }
      setMediaMode('synced');
      if (hasAudioSource && typeof targetSlide.audioStartSec === 'number') {
        seekTo(targetSlide.audioStartSec, true);
      } else {
        setManualSlideIdx(idx);
      }
    },
    [hasAudioSource, isPlaying, manualSlideIdx, seekTo, slides, syncedSlideIdx]
  );

  const showSlideOnStage = useCallback(
    (idx: number) => {
      const targetSlide = slides[idx];
      if (!targetSlide) return;
      setManualSlideIdx(idx);
      setMediaMode('synced');
      if (typeof targetSlide.audioStartSec === 'number') {
        if (hasAudioSource) {
          seekTo(targetSlide.audioStartSec, isPlaying, true);
        } else {
          setCurrentTime(targetSlide.audioStartSec);
        }
      }
      stageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    },
    [hasAudioSource, isPlaying, seekTo, slides]
  );

  const stepStageSlide = useCallback(
    (delta: 1 | -1) => {
      const nextIdx = (activeSlideIdx + delta + slides.length) % slides.length;
      const nextSlide = slides[nextIdx];
      setManualSlideIdx(nextIdx);
      if (nextSlide && typeof nextSlide.audioStartSec === 'number') {
        if (hasAudioSource && !isPlaying) {
          seekTo(nextSlide.audioStartSec, false, true);
        } else if (!hasAudioSource) {
          setCurrentTime(nextSlide.audioStartSec);
        }
      }
    },
    [activeSlideIdx, hasAudioSource, isPlaying, seekTo, slides]
  );

  const scrollToStage = useCallback(() => {
    setMediaMode('synced');
    stageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, []);

  const handleScrubStart = () => {
    isScrubbingRef.current = true;
  };

  const handleScrubChange = (val: number) => {
    if (isScrubbingRef.current) {
      setScrubTime(val);
    } else {
      seekTo(val, false);
    }
  };

  const handleScrubCommit = (val: number) => {
    if (!isScrubbingRef.current && scrubTime === null) return;
    isScrubbingRef.current = false;
    setScrubTime(null);
    seekTo(val, isPlaying);
  };

  const progressPct =
    sliderMaxDuration > 0
      ? Math.min(100, (displayedTime / sliderMaxDuration) * 100)
      : 0;

  return (
    <div className="space-y-8">
      {/* Hidden shared HTML5 audio engine */}
      {hasAudioSource && (
        <audio
          key={effectiveAudioUrl}
          ref={audioRef}
          src={effectiveAudioUrl}
          preload="metadata"
          onLoadedMetadata={(e) => {
            const el = e.currentTarget;
            if (Number.isFinite(el.duration) && el.duration > 0) {
              setDuration(el.duration);
            }
            applyPendingSeek(el);
          }}
          onDurationChange={(e) => {
            const el = e.currentTarget;
            if (Number.isFinite(el.duration) && el.duration > 0) {
              setDuration(el.duration);
            }
          }}
          onLoadedData={(e) => applyPendingSeek(e.currentTarget)}
          onCanPlay={(e) => applyPendingSeek(e.currentTarget)}
          onSeeked={(e) => {
            const el = e.currentTarget;
            const pending = pendingSeekRef.current;
            if (pending) {
              const effDur =
                Number.isFinite(el.duration) && el.duration > 0 ? el.duration : 0;
              const clamped = clampSeekTime(pending.targetSec, effDur);
              if (shouldAcceptSeekedTime(el.currentTime, clamped, 1.5)) {
                pendingSeekRef.current = null;
                lastCommittedTimeRef.current = el.currentTime;
                setCurrentTime(el.currentTime);
              } else {
                applyPendingSeek(el);
              }
            } else {
              lastCommittedTimeRef.current = el.currentTime;
              setCurrentTime(el.currentTime);
            }
          }}
          onTimeUpdate={(e) => {
            const el = e.currentTarget;
            if (pendingSeekRef.current) {
              applyPendingSeek(el);
              return;
            }
            if (isScrubbingRef.current) return;

            const now = performance.now();
            const deltaTime = Math.abs(el.currentTime - lastCommittedTimeRef.current);
            if (now - lastTimeCommitMsRef.current >= 220 || deltaTime >= 1.5) {
              lastTimeCommitMsRef.current = now;
              lastCommittedTimeRef.current = el.currentTime;
              setCurrentTime(el.currentTime);
            }
          }}
          onPlay={() => {
            setIsPlaying(true);
            setMiniPlayerDismissed(false);
            if (audioRef.current) applyPendingSeek(audioRef.current);
          }}
          onPause={() => setIsPlaying(false)}
          onEnded={() => {
            pendingSeekRef.current = null;
            setIsPlaying(false);
          }}
          onError={() => {
            pendingSeekRef.current = null;
            setIsPlaying(false);
            setAudioError(
              'Audio konnte gerade nicht geladen werden – tippe erneut auf Abspielen.'
            );
          }}
        />
      )}

      {/* Mode Switcher Bar + Optional External NotebookLM Link */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <p className="text-xs font-semibold text-[#0d9488] tracking-wide">
            Direkt auf der Lernplattform konsumieren
          </p>
          <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0b2545] mt-0.5">
            Audio-Podcast, Präsentations-Video &amp; {slides.length} PowerPoint-Folien
          </h3>
          {mediaExternalUrl && (
            <a
              href={mediaExternalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#d8e6df] bg-[#f7faf9] hover:border-[#0d9488] hover:bg-emerald-50/50 text-xs font-semibold text-[#0b2545] transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#0d9488] shrink-0" />
              <span>{mediaExternalLabel || 'In NotebookLM öffnen'}</span>
            </a>
          )}
        </div>

        <div
          className="grid grid-cols-3 sm:inline-flex items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200 w-full sm:w-auto"
          role="tablist"
          aria-label="Medienmodus wählen"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mediaMode === 'synced'}
            onClick={() => setMediaMode('synced')}
            className={`inline-flex items-center justify-center gap-1.5 px-2 sm:px-3 min-h-[44px] sm:min-h-[38px] rounded-lg text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              mediaMode === 'synced'
                ? 'bg-white text-[#0b2545] shadow-xs'
                : 'text-slate-600 hover:text-[#0b2545]'
            }`}
          >
            <Presentation className="w-3.5 h-3.5 shrink-0" />
            <span>Folien-Video</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mediaMode === 'audio'}
            onClick={() => setMediaMode('audio')}
            className={`inline-flex items-center justify-center gap-1.5 px-2 sm:px-3 min-h-[44px] sm:min-h-[38px] rounded-lg text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              mediaMode === 'audio'
                ? 'bg-white text-[#0b2545] shadow-xs'
                : 'text-slate-600 hover:text-[#0b2545]'
            }`}
          >
            <Headphones className="w-3.5 h-3.5 shrink-0" />
            <span>Audio</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mediaMode === 'video'}
            onClick={() => setMediaMode('video')}
            className={`inline-flex items-center justify-center gap-1.5 px-2 sm:px-3 min-h-[44px] sm:min-h-[38px] rounded-lg text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              mediaMode === 'video'
                ? 'bg-white text-[#0b2545] shadow-xs'
                : 'text-slate-600 hover:text-[#0b2545]'
            }`}
          >
            <Film className="w-3.5 h-3.5 shrink-0" />
            <span>Video</span>
          </button>
        </div>
      </div>

      {/* Inline Admin MP3 Override Bar (only visible to Admins) */}
      {isAdmin && (
        <div className="rounded-2xl border border-[#0d9488]/30 bg-emerald-50/50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0 space-y-0.5">
            <div className="text-xs font-bold text-[#0b2545] flex items-center gap-2 flex-wrap">
              <span>Admin-Audioverwaltung für diese Lerneinheit</span>
              {customAudio && (
                <span className="px-2 py-0.5 rounded-md bg-white border border-emerald-300 text-[11px] font-mono text-[#0f766e]">
                  Aktiv: {customAudio.fileName}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-600">
              Lade hier direkt eine MP3/M4A-Datei hoch — sie wird sofort für alle Schüler in dieser Lerneinheit abspielbar.
            </p>
            {audioUploadMsg && (
              <p className="text-xs font-semibold text-[#0f766e] pt-1">{audioUploadMsg}</p>
            )}
            {audioUploadErr && (
              <p className="text-xs font-semibold text-red-700 pt-1">{audioUploadErr}</p>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            <input
              ref={fileInputRef}
              type="file"
              accept="audio/*,.mp3,.m4a,.wav,.ogg"
              className="hidden"
              onChange={handleAdminAudioSelected}
            />
            <button
              type="button"
              disabled={audioUploading}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 rounded-xl bg-[#0b2545] hover:bg-[#133868] text-white text-xs font-bold cursor-pointer disabled:opacity-60"
            >
              {audioUploading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span className="tabular-nums">Upload {audioUploadPct}%</span>
                </>
              ) : (
                <>
                  <Upload className="w-3.5 h-3.5" />
                  <span>{customAudio ? 'MP3 ersetzen' : 'MP3 hochladen'}</span>
                </>
              )}
            </button>
            {customAudio && (
              <button
                type="button"
                disabled={audioUploading}
                onClick={handleAdminAudioDelete}
                className="inline-flex items-center gap-1.5 min-h-[42px] px-3 rounded-xl border border-red-200 bg-white hover:bg-red-50 text-red-700 text-xs font-bold cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Entfernen</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Mode 1: Synced PowerPoint + Audio Presentation Stage */}
      {mediaMode === 'synced' && activeSlide && (
        <div ref={stageRef} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-8 bg-[#0b2545] rounded-2xl overflow-hidden border border-slate-200 flex flex-col">
            <div className="relative aspect-video bg-[#111827] flex items-center justify-center overflow-hidden">
              <img
                src={activeSlide.imageUrl}
                alt={activeSlide.title}
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain bg-[#efede8]"
              />

              {/* Top-right slide index & zoom */}
              <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
                <span className="px-2.5 py-1 rounded-lg bg-[#0b2545]/85 text-white text-xs font-mono tabular-nums">
                  Folie {activeSlide.slideNumber} / {slides.length}
                </span>
                <button
                  type="button"
                  onClick={() => setZoomedSlideIdx(activeSlideIdx)}
                  aria-label="Folie vergrößern"
                  className="w-11 h-11 rounded-lg bg-[#0b2545]/85 text-white hover:bg-[#0b2545] flex items-center justify-center cursor-pointer touch-manipulation"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
              </div>

              {/* Prev / Next arrows on stage */}
              <button
                type="button"
                onClick={() => stepStageSlide(-1)}
                aria-label="Vorherige Folie"
                className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/90 text-[#0b2545] shadow-md flex items-center justify-center hover:bg-white cursor-pointer touch-manipulation"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => stepStageSlide(1)}
                aria-label="Nächste Folie"
                className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/90 text-[#0b2545] shadow-md flex items-center justify-center hover:bg-white cursor-pointer touch-manipulation"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            {/* Integrated Player Controls Bar */}
            <div
              data-no-studio-swipe="true"
              className="p-3.5 sm:p-5 text-white space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="min-w-0">
                  <p className="text-[11px] sm:text-xs text-emerald-300 font-semibold truncate">
                    {manualSlideIdx !== null
                      ? 'Manuelle Folienansicht (Play / Vorspulen startet ab dieser Folie)'
                      : 'Synchronisierte Audio-Präsentation'}
                  </p>
                  <p className="text-sm font-bold truncate">{activeSlide.title}</p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                  {([0.85, 1, 1.25, 1.5] as const).map((rate) => (
                    <button
                      key={rate}
                      type="button"
                      onClick={() => setPlaybackRate(rate)}
                      className={`px-2.5 min-h-[36px] rounded-md text-xs font-mono tabular-nums cursor-pointer transition-colors touch-manipulation ${
                        playbackRate === rate
                          ? 'bg-[#0d9488] text-white'
                          : 'bg-white/10 text-white/80 hover:bg-white/20'
                      }`}
                    >
                      {rate}x
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setIsMuted((m) => !m)}
                    aria-label={isMuted ? 'Ton einschalten' : 'Stummschalten'}
                    className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer touch-manipulation"
                  >
                    {isMuted ? (
                      <VolumeX className="w-4 h-4" />
                    ) : (
                      <Volume2 className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2 sm:gap-3">
                <button
                  type="button"
                  onClick={() => skipBy(-10)}
                  disabled={!hasAudioSource}
                  aria-label="10 Sekunden zurückspulen"
                  className="h-11 px-2.5 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-40 disabled:cursor-not-allowed text-white flex items-center justify-center gap-1 shrink-0 cursor-pointer touch-manipulation text-xs font-mono font-bold tabular-nums"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span className="hidden sm:inline">-10s</span>
                </button>

                <button
                  type="button"
                  onClick={togglePlay}
                  disabled={!hasAudioSource}
                  aria-label={isPlaying ? 'Pause' : 'Abspielen'}
                  className="w-11 h-11 rounded-xl bg-[#0d9488] hover:bg-[#0f766e] disabled:opacity-45 disabled:cursor-not-allowed text-white flex items-center justify-center shrink-0 cursor-pointer transition-colors touch-manipulation"
                >
                  {isPlaying ? (
                    <Pause className="w-5 h-5" />
                  ) : (
                    <Play className="w-5 h-5 ml-0.5" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => skipBy(10)}
                  disabled={!hasAudioSource}
                  aria-label="10 Sekunden vorspulen"
                  className="h-11 px-2.5 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-40 disabled:cursor-not-allowed text-white flex items-center justify-center gap-1 shrink-0 cursor-pointer touch-manipulation text-xs font-mono font-bold tabular-nums"
                >
                  <RotateCw className="w-4 h-4" />
                  <span className="hidden sm:inline">+10s</span>
                </button>

                <div className="flex-1 flex items-center gap-2 sm:gap-3 min-w-0">
                  <span className="font-mono text-xs tabular-nums text-white/85 min-w-[2.5rem] whitespace-nowrap">
                    {formatAudioTime(displayedTime)}
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={sliderMaxDuration}
                    step={0.5}
                    value={Math.min(displayedTime, sliderMaxDuration)}
                    disabled={!hasAudioSource}
                    onPointerDown={handleScrubStart}
                    onTouchStart={handleScrubStart}
                    onChange={(e) => handleScrubChange(Number(e.target.value))}
                    onPointerUp={(e) => handleScrubCommit(Number(e.currentTarget.value))}
                    onMouseUp={(e) => handleScrubCommit(Number(e.currentTarget.value))}
                    onTouchEnd={(e) => handleScrubCommit(Number(e.currentTarget.value))}
                    onPointerCancel={(e) => handleScrubCommit(Number(e.currentTarget.value))}
                    aria-label="Audio-Wiedergabeposition"
                    className="w-full h-9 accent-[#14b8a6] cursor-pointer disabled:opacity-45 touch-manipulation"
                  />
                  <span className="font-mono text-xs tabular-nums text-white/85 min-w-[3.1rem] text-right whitespace-nowrap">
                    {duration ? formatAudioTime(duration) : audioDurationLabel}
                  </span>
                </div>
              </div>

              {!hasAudioSource && (
                <p className="text-xs text-slate-300">
                  Noch keine MP3 für diese Einheit hinterlegt — blättere durch alle {slides.length} Folien oder tippe rechts auf einen Themen-Shortcut.
                </p>
              )}
              {chapterNotice && (
                <p className="text-xs text-amber-300 font-medium">{chapterNotice}</p>
              )}
              {audioError && (
                <p className="text-xs text-rose-300 font-medium">{audioError}</p>
              )}
            </div>
          </div>

          {/* Right Column: Active Slide Takeaways + Audio Chapters */}
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col justify-between">
            <div className="space-y-4">
              <div>
                <p className="text-xs font-semibold text-slate-500">
                  Prüfungsinhalt dieser Folie
                </p>
                <h4 className="font-display text-base font-bold text-[#0b2545] mt-0.5">
                  {activeSlide.title}
                </h4>
                <ul className="mt-3 space-y-2">
                  {activeSlide.takeaways.map((point, idx) => (
                    <li
                      key={idx}
                      className="text-sm text-slate-700 leading-relaxed flex items-start gap-2"
                    >
                      <span className="font-mono text-xs font-bold text-[#0d9488] mt-1">
                        0{idx + 1}
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <p className="text-xs font-semibold text-slate-500">
                    Themen direkt anspringen ({audioChapters.length})
                  </p>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400">
                    <Lock className="w-3 h-3" />
                    <span>Fest gespeichert</span>
                  </span>
                </div>
                <div className="space-y-1.5 lg:max-h-[290px] lg:overflow-y-auto lg:pr-1">
                  {audioChapters.map((ch, idx) => {
                    const active = idx === activeChapterIdx;
                    return (
                      <button
                        key={ch.label}
                        type="button"
                        onClick={() => seekTo(ch.timeSec, true)}
                        className={`w-full min-h-[44px] text-left px-3 py-2.5 rounded-xl border transition-colors cursor-pointer touch-manipulation ${
                          active
                            ? 'bg-emerald-50 border-emerald-400 text-[#0b2545] shadow-xs'
                            : 'bg-slate-50/70 border-slate-200 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                          <span className="inline-flex items-center gap-2 min-w-0">
                            <Play
                              className={`w-3.5 h-3.5 shrink-0 ${
                                active ? 'text-[#0d9488] fill-[#0d9488]' : 'text-slate-400'
                              }`}
                            />
                            <span className="truncate">{ch.label}</span>
                          </span>
                          <span className="font-mono tabular-nums text-[#0d9488] shrink-0">
                            {formatAudioTime(ch.timeSec)}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mode 2: Dedicated Audio Podcast Studio */}
      {mediaMode === 'audio' && (
        <div
          data-no-studio-swipe="true"
          className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-7 space-y-6"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3 sm:gap-4">
              <button
                type="button"
                onClick={() => skipBy(-10)}
                disabled={!hasAudioSource}
                aria-label="10 Sekunden zurückspulen"
                className="w-11 h-11 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 disabled:opacity-45 disabled:cursor-not-allowed text-[#0b2545] flex items-center justify-center shrink-0 cursor-pointer touch-manipulation"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={togglePlay}
                disabled={!hasAudioSource}
                aria-label={isPlaying ? 'Audio pausieren' : 'Audio abspielen'}
                className="w-14 h-14 rounded-2xl bg-[#0b2545] hover:bg-[#133868] disabled:opacity-45 disabled:cursor-not-allowed text-white flex items-center justify-center shrink-0 cursor-pointer shadow-sm transition-colors touch-manipulation"
              >
                {isPlaying ? (
                  <Pause className="w-6 h-6" />
                ) : (
                  <Play className="w-6 h-6 ml-0.5" />
                )}
              </button>
              <button
                type="button"
                onClick={() => skipBy(10)}
                disabled={!hasAudioSource}
                aria-label="10 Sekunden vorspulen"
                className="w-11 h-11 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 disabled:opacity-45 disabled:cursor-not-allowed text-[#0b2545] flex items-center justify-center shrink-0 cursor-pointer touch-manipulation"
              >
                <RotateCw className="w-4 h-4" />
              </button>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#0d9488]">
                  Kompakt-Audio · {duration ? formatAudioTime(duration) : audioDurationLabel}
                </p>
                <h4 className="font-display text-lg sm:text-xl font-bold text-[#0b2545] truncate">
                  {audioTitle}
                </h4>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {([0.85, 1, 1.25, 1.5] as const).map((rate) => (
                <button
                  key={rate}
                  type="button"
                  onClick={() => setPlaybackRate(rate)}
                  className={`px-3 min-h-[38px] rounded-lg text-xs font-mono font-semibold tabular-nums border cursor-pointer touch-manipulation ${
                    playbackRate === rate
                      ? 'bg-[#0b2545] text-white border-[#0b2545]'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {rate}x
                </button>
              ))}
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-600 text-xs font-medium">
                <Lock className="w-3.5 h-3.5 text-[#0d9488]" />
                <span>Gespeichert</span>
              </span>
            </div>
          </div>

          {!hasAudioSource && (
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-600">
              <span>
                Für diese Einheit wurde noch keine Audiodatei hinterlegt — alle Kapitelmarker springen unten beim Antippen direkt zur passenden Folie.
              </span>
              <button
                type="button"
                onClick={() => setMediaMode('synced')}
                className="px-3 py-2 rounded-lg bg-white border border-slate-200 hover:border-[#0d9488] font-semibold text-[#0b2545] cursor-pointer shrink-0"
              >
                Zur Folien-Bühne
              </button>
            </div>
          )}

          <div className="space-y-2">
            <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#0d9488]"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs font-mono tabular-nums text-slate-500">
              <span>{formatAudioTime(displayedTime)}</span>
              <span>{duration ? formatAudioTime(duration) : audioDurationLabel}</span>
            </div>
            <input
              type="range"
              min={0}
              max={sliderMaxDuration}
              step={0.5}
              value={Math.min(displayedTime, sliderMaxDuration)}
              disabled={!hasAudioSource}
              onPointerDown={handleScrubStart}
              onTouchStart={handleScrubStart}
              onChange={(e) => handleScrubChange(Number(e.target.value))}
              onPointerUp={(e) => handleScrubCommit(Number(e.currentTarget.value))}
              onMouseUp={(e) => handleScrubCommit(Number(e.currentTarget.value))}
              onTouchEnd={(e) => handleScrubCommit(Number(e.currentTarget.value))}
              onPointerCancel={(e) => handleScrubCommit(Number(e.currentTarget.value))}
              aria-label="Audio-Fortschritt"
              className="w-full h-9 accent-[#0d9488] cursor-pointer disabled:opacity-45 touch-manipulation"
            />
          </div>

          {chapterNotice && (
            <p className="text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2.5">
              {chapterNotice}
            </p>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {audioChapters.map((ch, idx) => {
              const active = idx === activeChapterIdx;
              return (
                <button
                  key={ch.label}
                  type="button"
                  onClick={() => seekTo(ch.timeSec, true)}
                  className={`text-left p-4 min-h-[44px] rounded-xl border transition-colors cursor-pointer touch-manipulation ${
                    active
                      ? 'bg-emerald-50 border-emerald-400 shadow-xs'
                      : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="inline-flex items-center gap-2 font-display font-bold text-sm text-[#0b2545] min-w-0">
                      <Play
                        className={`w-3.5 h-3.5 shrink-0 ${
                          active ? 'text-[#0d9488] fill-[#0d9488]' : 'text-slate-400'
                        }`}
                      />
                      <span className="truncate">{ch.label}</span>
                    </span>
                    <span className="font-mono text-xs font-semibold text-[#0d9488] tabular-nums shrink-0">
                      {formatAudioTime(ch.timeSec)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {ch.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Mode 3: Direct Video Player (YouTube Embed + Native MP4 + NotebookLM) */}
      {mediaMode === 'video' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h4 className="font-display text-lg font-bold text-[#0b2545]">
                Direkter Video-Player
              </h4>
              <p className="text-sm text-slate-600 mt-0.5">{videoNote}</p>
            </div>

            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-600 text-xs font-medium shrink-0 self-start sm:self-center">
              <Lock className="w-3.5 h-3.5 text-[#0d9488]" />
              <span>Schreibgeschützt</span>
            </span>
          </div>

          {hasVideoSource && initialVideoUrl ? (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-500">
                <span className="inline-flex items-center gap-1.5 text-[#0d9488] font-semibold">
                  <Film className="w-3.5 h-3.5 shrink-0" />
                  <span>{videoTitle || 'Original-Erklärvideo'}</span>
                </span>
                {youtubeEmbedUrl && (
                  <a
                    href={initialVideoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0b2545] hover:text-[#0d9488]"
                  >
                    <span>Auf YouTube öffnen</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>

              {youtubeEmbedUrl ? (
                <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-slate-950 border border-slate-200">
                  <iframe
                    src={youtubeEmbedUrl}
                    title={videoTitle || 'Erklärvideo'}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                    className="w-full h-full border-0"
                  />
                </div>
              ) : (
                <video
                  key={initialVideoUrl}
                  src={initialVideoUrl}
                  controls
                  playsInline
                  preload="metadata"
                  className="w-full max-h-[520px] rounded-2xl bg-slate-950 border border-slate-200"
                />
              )}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 sm:p-8 text-center space-y-4">
              <Film className="w-9 h-9 text-[#0d9488] mx-auto" />
              <div className="space-y-1.5">
                <p className="text-sm font-semibold text-[#0b2545]">
                  {mediaExternalUrl
                    ? 'Video, Audio & Mindmap direkt über NotebookLM abrufen oder Folien-Video nutzen'
                    : 'Erklärvideo folgt in einem späteren Update'}
                </p>
                <p className="text-xs text-slate-600 max-w-lg mx-auto leading-relaxed">
                  Im Tab <strong>Folien-Video</strong> und <strong>Audio</strong> kannst du alle {slides.length} PowerPoint-Folien inklusive Audio &amp; Kapitel-Sprüngen direkt hier auf der Website durcharbeiten.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                {mediaExternalUrl && (
                  <a
                    href={mediaExternalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#0b2545] hover:bg-[#133868] text-white text-xs font-semibold transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>{mediaExternalLabel || 'NotebookLM Video & Audio öffnen'}</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setMediaMode('synced')}
                  className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#0d9488] text-white text-xs font-semibold hover:bg-[#0f766e] cursor-pointer"
                >
                  <Presentation className="w-4 h-4" />
                  <span>Synchronisiertes Folien-Video starten</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Memoized Full Slide Deck Gallery (immune to audio tick re-renders) */}
      <SlideGalleryGrid
        slides={slides}
        activeSlideIdx={activeSlideIdx}
        syncedSlideIdx={syncedSlideIdx}
        manualSlideIdx={manualSlideIdx}
        mediaMode={mediaMode}
        isPlaying={isPlaying}
        hasAudioSource={hasAudioSource}
        onZoomSlide={setZoomedSlideIdx}
        onPlayOrToggleSlide={playOrToggleSlide}
        onShowSlideOnStage={showSlideOnStage}
      />

      {/* Compact Sticky Mobile Audio Mini-Player */}
      {hasAudioSource &&
        (isPlaying || currentTime > 0) &&
        zoomedSlideIdx === null &&
        !miniPlayerDismissed &&
        activeSlide && (
          <div
            data-testid="mobile-audio-miniplayer"
            data-no-studio-swipe="true"
            className="md:hidden fixed bottom-[calc(4rem+env(safe-area-inset-bottom)+0.4rem)] inset-x-2.5 z-30 rounded-2xl bg-[#0b2545]/95 backdrop-blur-md text-white border border-emerald-300/35 shadow-xl px-2.5 py-2 flex items-center gap-2"
          >
            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? 'Audio pausieren' : 'Audio abspielen'}
              className="w-11 h-11 rounded-xl bg-[#0d9488] hover:bg-[#0f766e] text-white flex items-center justify-center shrink-0 cursor-pointer touch-manipulation"
            >
              {isPlaying ? (
                <Pause className="w-5 h-5" />
              ) : (
                <Play className="w-5 h-5 ml-0.5 fill-current" />
              )}
            </button>

            <button
              type="button"
              onClick={() => skipBy(10)}
              aria-label="10 Sekunden vorspulen"
              className="h-11 px-2 rounded-xl bg-white/12 hover:bg-white/20 text-white font-mono text-[11px] font-bold flex items-center gap-0.5 shrink-0 cursor-pointer touch-manipulation tabular-nums"
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span>10s</span>
            </button>

            <button
              type="button"
              onClick={() => setZoomedSlideIdx(activeSlideIdx)}
              className="flex-1 min-w-0 text-left cursor-pointer touch-manipulation"
            >
              <div className="flex items-center gap-1.5 text-[10px] font-mono text-emerald-300 tabular-nums">
                <span>
                  Folie {String(activeSlide.slideNumber).padStart(2, '0')}/{slides.length}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {formatAudioTime(displayedTime)} /{' '}
                  {duration ? formatAudioTime(duration) : audioDurationLabel}
                </span>
              </div>
              <p className="text-xs font-bold truncate leading-snug">
                {activeSlide.title}
              </p>
            </button>

            <button
              type="button"
              onClick={scrollToStage}
              className="min-h-[38px] px-2.5 rounded-lg bg-white/12 hover:bg-white/20 text-[11px] font-semibold text-white shrink-0 cursor-pointer touch-manipulation"
            >
              Bühne
            </button>

            {!isPlaying && (
              <button
                type="button"
                onClick={() => setMiniPlayerDismissed(true)}
                aria-label="Mini-Player ausblenden"
                className="w-9 h-9 rounded-lg text-white/70 hover:text-white flex items-center justify-center shrink-0 cursor-pointer touch-manipulation"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        )}

      {/* Slide Zoom Lightbox */}
      {zoomedSlide && zoomedSlideIdx !== null && (
        <div
          className="fixed inset-0 z-[60] bg-slate-950/88 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={zoomedSlide.title}
          onClick={(e) => {
            if (e.target === e.currentTarget) setZoomedSlideIdx(null);
          }}
        >
          <div
            data-testid="slide-zoom-lightbox"
            data-no-studio-swipe="true"
            className="bg-white rounded-2xl max-w-4xl w-full max-h-[94dvh] flex flex-col overflow-hidden shadow-2xl border border-slate-200"
            onTouchStart={(e) => {
              touchStartXRef.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              if (touchStartXRef.current === null) return;
              const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
              const dx = endX - touchStartXRef.current;
              touchStartXRef.current = null;
              if (Math.abs(dx) > 50) {
                setZoomedSlideIdx((prev) => {
                  if (prev === null) return null;
                  return dx < 0
                    ? (prev + 1) % slides.length
                    : (prev - 1 + slides.length) % slides.length;
                });
              }
            }}
          >
            <div className="px-4 sm:px-5 py-3 border-b border-slate-200 flex items-center justify-between gap-3 shrink-0">
              <div className="min-w-0">
                <span className="text-[11px] font-mono font-bold text-[#0d9488] tabular-nums">
                  Folie {zoomedSlide.slideNumber} von {slides.length}
                </span>
                <h4 className="font-display font-bold text-sm sm:text-base text-[#0b2545] truncate">
                  {zoomedSlide.title}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setZoomedSlideIdx(null)}
                aria-label="Folie schließen"
                className="w-11 h-11 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer shrink-0 touch-manipulation"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative bg-[#efede8] shrink-0">
              <img
                src={zoomedSlide.imageUrl}
                alt={zoomedSlide.title}
                referrerPolicy="no-referrer"
                className="w-full max-h-[52dvh] sm:max-h-[60vh] object-contain mx-auto"
              />
              <button
                type="button"
                onClick={() =>
                  setZoomedSlideIdx(
                    (zoomedSlideIdx - 1 + slides.length) % slides.length
                  )
                }
                aria-label="Vorherige Folie in Großansicht"
                className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/92 text-[#0b2545] shadow-md flex items-center justify-center hover:bg-white cursor-pointer touch-manipulation"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setZoomedSlideIdx((zoomedSlideIdx + 1) % slides.length)
                }
                aria-label="Nächste Folie in Großansicht"
                className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/92 text-[#0b2545] shadow-md flex items-center justify-center hover:bg-white cursor-pointer touch-manipulation"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            {/* Lightbox Audio Play + Skip + Prev/Next Controls */}
            <div className="px-4 sm:px-5 py-3 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
              {hasAudioSource && typeof zoomedSlide.audioStartSec === 'number' ? (
                <div className="flex flex-wrap items-center gap-1.5 flex-1 sm:flex-initial">
                  <button
                    type="button"
                    onClick={() => playOrToggleSlide(zoomedSlideIdx)}
                    className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl text-xs sm:text-sm font-bold cursor-pointer transition-colors touch-manipulation ${
                      isPlaying &&
                      manualSlideIdx === null &&
                      syncedSlideIdx === zoomedSlideIdx
                        ? 'bg-[#0b2545] text-white'
                        : 'bg-[#0d9488] hover:bg-[#0f766e] text-white shadow-xs'
                    }`}
                  >
                    {isPlaying &&
                    manualSlideIdx === null &&
                    syncedSlideIdx === zoomedSlideIdx ? (
                      <>
                        <Pause className="w-4 h-4 shrink-0" />
                        <span>Pause · {formatAudioTime(displayedTime)}</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4 fill-current shrink-0" />
                        <span>
                          Ab Folie {zoomedSlide.slideNumber} abspielen (
                          {formatAudioTime(zoomedSlide.audioStartSec)})
                        </span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => skipBy(10)}
                    aria-label="10 Sekunden vorspulen"
                    className="inline-flex items-center gap-1 min-h-[44px] px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-xs font-mono font-bold text-[#0b2545] cursor-pointer touch-manipulation tabular-nums"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                    <span>+10s</span>
                  </button>
                </div>
              ) : (
                <span className="text-xs font-semibold text-slate-500">
                  Tippe auf Pfeile oder wische zum Durchblättern
                </span>
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setZoomedSlideIdx(
                      (zoomedSlideIdx - 1 + slides.length) % slides.length
                    )
                  }
                  className="inline-flex items-center gap-1 min-h-[44px] px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-[#0b2545] cursor-pointer touch-manipulation"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Zurück</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setZoomedSlideIdx((zoomedSlideIdx + 1) % slides.length)
                  }
                  className="inline-flex items-center gap-1 min-h-[44px] px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-[#0b2545] cursor-pointer touch-manipulation"
                >
                  <span>Weiter</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-4 sm:p-5 bg-white border-t border-slate-200 space-y-1.5 overflow-y-auto">
              {zoomedSlide.takeaways.map((t, i) => (
                <p key={i} className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  • {t}
                </p>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
