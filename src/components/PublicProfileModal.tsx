import React, { useEffect, useState } from 'react';
import { Award, CheckCircle2, ShieldCheck, Trophy, X } from 'lucide-react';
import { fetchPublicProfileByUid } from '../services/firestoreService';
import type {
  AvatarConfig,
  ChatMessage,
  PublicProfile,
  PublicProfileModalTarget,
} from '../types';
import { AvatarCanvas } from './AvatarCanvas';

interface PublicProfileModalProps {
  target: PublicProfileModalTarget | ChatMessage | null;
  onClose: () => void;
}

export function PublicProfileModal({ target, onClose }: PublicProfileModalProps) {
  const [loading, setLoading] = useState(false);
  const [remoteProfile, setRemoteProfile] = useState<PublicProfile | null>(null);

  useEffect(() => {
    if (!target) {
      setRemoteProfile(null);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setRemoteProfile(null);

    void fetchPublicProfileByUid(target.uid)
      .then((loaded) => {
        if (!cancelled) {
          setRemoteProfile(loaded);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setRemoteProfile(null);
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [target]);

  useEffect(() => {
    if (!target) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [target, onClose]);

  if (!target) return null;

  const fallbackProfile =
    'localProfileFallback' in target ? target.localProfileFallback ?? null : null;
  const effectiveProfile = remoteProfile ?? fallbackProfile;

  const displayName = effectiveProfile?.username || target.authorName;
  const displayTitle =
    effectiveProfile?.titleText !== undefined
      ? effectiveProfile.titleText
      : target.authorTitle;
  const displayTitleGlow =
    effectiveProfile?.titleGlow || target.authorTitleGlow || 'glow-cyber';

  const avatarConfig: AvatarConfig = effectiveProfile
    ? {
        avatarMode: effectiveProfile.avatarMode,
        avatarOutfit: effectiveProfile.avatarOutfit,
        avatarHair: effectiveProfile.avatarHair,
        avatarEyes: effectiveProfile.avatarEyes,
        avatarMouth: effectiveProfile.avatarMouth,
        avatarPortraitId: effectiveProfile.avatarPortraitId,
      }
    : {
        avatarMode: target.avatarMode,
        avatarOutfit: target.avatarOutfit,
        avatarHair: target.avatarHair,
        avatarEyes: target.avatarEyes,
        avatarMouth: target.avatarMouth,
        avatarPortraitId: target.avatarPortraitId,
      };

  const gamePoints =
    typeof effectiveProfile?.gameBestScore === 'number'
      ? Math.max(0, Math.floor(effectiveProfile.gameBestScore))
      : 0;
  const completedItems = Array.isArray(effectiveProfile?.completedItems)
    ? effectiveProfile.completedItems
    : [];

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Profil von ${displayName}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-md bg-white rounded-3xl border border-[#d8e6df] shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="bg-gradient-to-br from-[#0b2545] via-[#0d9488] to-[#16a34a] px-6 pt-5 pb-12 text-white flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white/90">
            <Award className="w-4 h-4" />
            <span>Klassenprofil</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Profilfenster schließen"
            className="w-11 h-11 -mr-2 -mt-1 rounded-xl bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 pb-6 -mt-10">
          <div className="w-24 h-24 mx-auto mb-3 shadow-md rounded-2xl">
            <AvatarCanvas avatar={avatarConfig} square className="w-24 h-24" />
          </div>

          <div className="text-center space-y-1.5 mb-5">
            <div className="flex items-center justify-center gap-2 flex-wrap">
              <h3 className="font-display text-xl font-extrabold text-[#0b2545]">
                {displayName}
              </h3>
              {target.authorIsAdmin && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#0b2545] text-white text-[11px] font-bold">
                  <ShieldCheck className="w-3 h-3" />
                  Admin
                </span>
              )}
            </div>

            {displayTitle && (
              <div>
                <span className={`player-title ${displayTitleGlow}`}>{displayTitle}</span>
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl border border-[#d8e6df] bg-[#f7faf9] p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                  <Trophy className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-slate-500">
                    Bio-Flug Videospiel
                  </div>
                  <div className="text-sm font-bold text-[#0b2545]">
                    Höchste Punktzahl
                  </div>
                </div>
              </div>
              <div className="text-xl font-display font-extrabold text-[#0d9488] tabular-nums">
                {loading && !remoteProfile ? '...' : `${gamePoints} Pkt.`}
              </div>
            </div>

            <div className="rounded-2xl border border-[#d8e6df] bg-white p-4">
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <div className="flex items-center gap-2 text-xs font-bold text-[#0b2545]">
                  <CheckCircle2 className="w-4 h-4 text-[#16a34a]" />
                  <span>Abgeschlossene Themen &amp; Übungen</span>
                </div>
                {completedItems.length > 0 && (
                  <span className="text-[11px] font-bold text-slate-500 tabular-nums">
                    {completedItems.length}
                  </span>
                )}
              </div>

              {loading && !remoteProfile ? (
                <p className="text-xs text-slate-500 py-2">
                  Lernstand wird geladen...
                </p>
              ) : completedItems.length === 0 ? (
                <p className="text-xs text-slate-500 py-1.5">
                  Noch keine abgeschlossenen Tests oder Lerneinheiten eingetragen.
                </p>
              ) : (
                <ul className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                  {completedItems.map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#f4f7f6] border border-[#d8e6df] text-xs font-semibold text-[#0b2545]"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#0d9488] shrink-0" />
                      <span className="break-words">{item}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
