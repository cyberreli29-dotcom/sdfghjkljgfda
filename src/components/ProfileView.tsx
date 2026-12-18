import React, { useEffect, useState } from 'react';
import { GraduationCap } from 'lucide-react';
import {
  ADMIN_PORTRAIT_ID,
  ADMIN_PORTRAIT_IMAGE,
  ANATOMIE_PORTRAIT_ID,
  ANATOMIE_PORTRAIT_IMAGE,
  AVATAR_EYES,
  AVATAR_HAIRS,
  AVATAR_MOUTHS,
  AVATAR_OUTFITS,
} from '../constants/assets';
import { TEACHER_SUBJECT_OPTIONS } from '../constants/subjects';
import { setManualAnatomieCustomAvatarPreference } from '../services/firestoreService';
import type { AvatarConfig, PublicProfile, TeacherSubjectId } from '../types';
import { BLUEPRINT_LIMITS, mapFirebaseAuthError, validateUsernameInput } from '../utils/validation';
import { AvatarCanvas } from './AvatarCanvas';
import { MascotAvatar } from './MascotAvatar';

interface ProfileViewProps {
  profile: PublicProfile;
  email: string;
  isAdmin: boolean;
  isCloudAdmin?: boolean;
  isTeacher?: boolean;
  teacherSubject?: TeacherSubjectId | null;
  linkedGoogleEmail?: string | null;
  isEarlyAccess?: boolean;
  isTeacherSession?: boolean;
  onRequestLogin?: () => void;
  onLinkGoogle?: () => Promise<void> | void;
  onActivateTeacher?: (subject: TeacherSubjectId, password: string) => Promise<void>;
  onSaveProfile: (username: string, avatar: AvatarConfig) => Promise<void>;
}

type EditorTab = 'outfit' | 'hair' | 'eyes' | 'mouth';

const CROP_CLASS_BY_CATEGORY: Record<'outfit' | 'hair' | 'eyes' | 'mouth', string> = {
  outfit: 'w-full h-full object-cover object-[50%_92%] scale-[1.35]',
  hair: 'w-full h-full object-cover object-[50%_20%] scale-[1.15]',
  eyes: 'w-full h-full object-cover object-[50%_36%] scale-[1.85]',
  mouth: 'w-full h-full object-cover object-[50%_50%] scale-[2.1]',
};

export function ProfileView({
  profile,
  email,
  isAdmin,
  isCloudAdmin = isAdmin,
  isTeacher = false,
  teacherSubject: activeTeacherSubject = null,
  linkedGoogleEmail = null,
  isEarlyAccess = false,
  isTeacherSession = false,
  onRequestLogin,
  onLinkGoogle,
  onActivateTeacher,
  onSaveProfile,
}: ProfileViewProps) {
  const canUseAnatomiePortrait =
    activeTeacherSubject === 'anatomie' ||
    profile.avatarPortraitId === ANATOMIE_PORTRAIT_ID;

  const resolveInitialMode = (): AvatarConfig['avatarMode'] => {
    if (
      isCloudAdmin &&
      profile.avatarMode === 'portrait' &&
      profile.avatarPortraitId === ADMIN_PORTRAIT_ID
    ) {
      return 'portrait';
    }
    if (profile.avatarPortraitId === ANATOMIE_PORTRAIT_ID) {
      return isCloudAdmin ? 'portrait' : 'custom';
    }
    return 'custom';
  };

  const [username, setUsername] = useState(profile.username);
  const [draftAvatar, setDraftAvatar] = useState<AvatarConfig>(() => ({
    avatarMode: resolveInitialMode(),
    avatarOutfit: profile.avatarOutfit,
    avatarHair: profile.avatarHair,
    avatarEyes: profile.avatarEyes,
    avatarMouth: profile.avatarMouth,
    avatarPortraitId: profile.avatarPortraitId,
  }));
  const [activeTab, setActiveTab] = useState<EditorTab>('outfit');
  const [saving, setSaving] = useState(false);
  const [linkingGoogle, setLinkingGoogle] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [teacherSubject, setTeacherSubject] = useState<TeacherSubjectId>('anatomie');
  const [teacherPassword, setTeacherPassword] = useState('');
  const [activatingTeacher, setActivatingTeacher] = useState(false);
  const [teacherActivateMsg, setTeacherActivateMsg] = useState<string | null>(null);
  const [teacherActivateError, setTeacherActivateError] = useState<string | null>(null);

  useEffect(() => {
    setUsername(profile.username);
    const nextMode: AvatarConfig['avatarMode'] =
      isCloudAdmin &&
      profile.avatarMode === 'portrait' &&
      profile.avatarPortraitId === ADMIN_PORTRAIT_ID
        ? 'portrait'
        : profile.avatarPortraitId === ANATOMIE_PORTRAIT_ID && isCloudAdmin
        ? 'portrait'
        : 'custom';
    setDraftAvatar({
      avatarMode: nextMode,
      avatarOutfit: profile.avatarOutfit,
      avatarHair: profile.avatarHair,
      avatarEyes: profile.avatarEyes,
      avatarMouth: profile.avatarMouth,
      avatarPortraitId: profile.avatarPortraitId,
    });
  }, [profile, isCloudAdmin]);

  const handleLinkGoogleClick = async () => {
    if (!onLinkGoogle || linkingGoogle) return;
    setErrorMsg(null);
    setSaveSuccess(false);
    setLinkingGoogle(true);
    try {
      await onLinkGoogle();
    } catch (err) {
      setErrorMsg(mapFirebaseAuthError(err));
    } finally {
      setLinkingGoogle(false);
    }
  };

  const handleActivateTeacherSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onActivateTeacher || activatingTeacher) return;
    setTeacherActivateError(null);
    setTeacherActivateMsg(null);
    if (!teacherPassword.trim()) {
      setTeacherActivateError('Bitte gib das Lehrer-Passwort (Nachname) ein.');
      return;
    }
    setActivatingTeacher(true);
    try {
      await onActivateTeacher(teacherSubject, teacherPassword);
      setTeacherPassword('');
      setTeacherActivateMsg('Lehrer-Zugang erfolgreich für dein Konto aktiviert!');
    } catch (err) {
      setTeacherActivateError(
        err instanceof Error ? err.message : 'Lehrer-Zugang konnte nicht aktiviert werden.'
      );
    } finally {
      setActivatingTeacher(false);
    }
  };

  const handleSave = async () => {
    setErrorMsg(null);
    setSaveSuccess(false);
    const nameErr = validateUsernameInput(username);
    if (nameErr) {
      setErrorMsg(nameErr);
      return;
    }

    const useAdminPortrait =
      isCloudAdmin &&
      draftAvatar.avatarMode === 'portrait' &&
      draftAvatar.avatarPortraitId === ADMIN_PORTRAIT_ID;
    const useAnatomiePortrait =
      !useAdminPortrait &&
      canUseAnatomiePortrait &&
      draftAvatar.avatarPortraitId === ANATOMIE_PORTRAIT_ID;

    const finalAvatar: AvatarConfig = useAdminPortrait
      ? {
          ...draftAvatar,
          avatarMode: 'portrait',
          avatarPortraitId: ADMIN_PORTRAIT_ID,
        }
      : useAnatomiePortrait
      ? {
          ...draftAvatar,
          avatarMode: isCloudAdmin ? 'portrait' : 'custom',
          avatarPortraitId: ANATOMIE_PORTRAIT_ID,
        }
      : {
          ...draftAvatar,
          avatarMode: 'custom',
          avatarPortraitId: 'portrait_smile',
        };

    setSaving(true);
    try {
      if (isCloudAdmin && profile.uid) {
        try {
          const prefKey = `3bt1_admin_avatar_manual_custom_${profile.uid}`;
          if (finalAvatar.avatarMode === 'custom') {
            localStorage.setItem(prefKey, '1');
          } else {
            localStorage.removeItem(prefKey);
          }
        } catch {
          // ignore localStorage errors
        }
      }
      if (canUseAnatomiePortrait && profile.uid) {
        setManualAnatomieCustomAvatarPreference(
          profile.uid,
          finalAvatar.avatarPortraitId !== ANATOMIE_PORTRAIT_ID
        );
      }
      await onSaveProfile(username.trim(), finalAvatar);
      setSaveSuccess(true);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Profil konnte nicht gespeichert werden.'
      );
    } finally {
      setSaving(false);
    }
  };

  const renderModularOptions = (
    category: 'outfit' | 'hair' | 'eyes' | 'mouth'
  ) => {
    const items =
      category === 'outfit'
        ? AVATAR_OUTFITS
        : category === 'hair'
        ? AVATAR_HAIRS
        : category === 'eyes'
        ? AVATAR_EYES
        : AVATAR_MOUTHS;

    const currentValue =
      category === 'outfit'
        ? draftAvatar.avatarOutfit
        : category === 'hair'
        ? draftAvatar.avatarHair
        : category === 'eyes'
        ? draftAvatar.avatarEyes
        : draftAvatar.avatarMouth;

    return items.map((part) => {
      const selected =
        draftAvatar.avatarMode === 'custom' &&
        draftAvatar.avatarPortraitId !== ANATOMIE_PORTRAIT_ID &&
        currentValue === part.id;

      const handleSelect = () => {
        setSaveSuccess(false);
        setDraftAvatar((prev) => ({
          ...prev,
          avatarMode: 'custom',
          avatarPortraitId: 'portrait_smile',
          ...(category === 'outfit' ? { avatarOutfit: part.id } : {}),
          ...(category === 'hair' ? { avatarHair: part.id } : {}),
          ...(category === 'eyes' ? { avatarEyes: part.id } : {}),
          ...(category === 'mouth' ? { avatarMouth: part.id } : {}),
        }));
      };

      return (
        <button
          key={part.id}
          type="button"
          onClick={handleSelect}
          className={`border-2 rounded-2xl p-2 bg-white text-center cursor-pointer transition-all ${
            selected
              ? 'border-[#16a34a] bg-emerald-50/70 ring-2 ring-[#16a34a]/20'
              : 'border-[#d8e6df] hover:border-[#0d9488]'
          }`}
        >
          <div className="w-16 h-16 mx-auto mb-1.5 rounded-xl bg-white overflow-hidden flex items-center justify-center border border-slate-100">
            <img
              src={part.src}
              alt={part.label}
              referrerPolicy="no-referrer"
              className={CROP_CLASS_BY_CATEGORY[category]}
            />
          </div>
          <div className="text-xs font-bold text-[#0b2545] truncate">
            {part.label}
          </div>
        </button>
      );
    });
  };

  return (
    <section aria-label="Mein Profil und Avatar">
      <div className="bg-gradient-to-br from-[#0b2545] via-[#0d9488] to-[#16a34a] text-white p-6 sm:p-7 rounded-3xl mb-6 shadow-md">
        <h2 className="text-2xl font-bold mb-1.5">Dein Account &amp; Avatar</h2>
        <p className="text-sm text-white/90 max-w-2xl">
          Wähle deinen Benutzernamen und stelle dir deinen Charakter mit Outfits,
          Haaren, Augen und Mund individuell zusammen!
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[310px_1fr] gap-6 items-start">
        <div className="bg-white rounded-3xl p-6 border border-[#d8e6df] shadow-sm text-center lg:sticky lg:top-20">
          <div className="w-48 mx-auto mb-4">
            <AvatarCanvas avatar={draftAvatar} square className="w-48 h-48 mx-auto" />
          </div>
          <h3 className="text-xl font-bold text-[#0b2545] mb-1.5">
            {username.trim() || 'Benutzer'}
          </h3>
          {profile.titleText && (
            <div className="mb-2">
              <span className={`player-title ${profile.titleGlow || 'glow-cyber'}`}>
                {profile.titleText}
              </span>
            </div>
          )}
          <div className="text-xs text-slate-500 break-all">
            {isTeacher || isTeacherSession
              ? 'Lehrer-Zugang · '
              : isCloudAdmin
              ? 'Admin-Account · '
              : ''}
            {email}
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#d8e6df] shadow-sm">
          {saveSuccess && (
            <div className="flex items-center gap-3 text-emerald-900 bg-emerald-50 border border-emerald-200 px-4 py-3 rounded-xl text-sm font-semibold mb-5">
              <div className="w-11 h-11 shrink-0 flex items-center justify-center">
                <MascotAvatar mood="excited" className="w-11 h-11" />
              </div>
              <span>Profil &amp; Charakter gespeichert!</span>
            </div>
          )}

          {errorMsg && (
            <div className="mb-5 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-semibold">
              {errorMsg}
            </div>
          )}

          {isTeacher && linkedGoogleEmail && (
            <div className="mb-5 px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950 text-xs sm:text-sm">
              <strong>Google-Konto verbunden ({linkedGoogleEmail}):</strong> Dein
              gespeicherter Avatar und deine Aktivität sind für den Admin im Bereich{' '}
              <strong>Accounts &amp; Log</strong> sichtbar.
            </div>
          )}

          <div id="profile-username-group" className="mb-6">
            <label
              htmlFor="profile-username-input"
              className="block text-sm font-semibold text-[#0b2545] mb-1.5"
            >
              Dein Benutzername
            </label>
            <input
              id="profile-username-input"
              type="text"
              maxLength={BLUEPRINT_LIMITS.USERNAME_MAX}
              value={username}
              onChange={(e) => {
                setSaveSuccess(false);
                setUsername(e.target.value);
              }}
              placeholder="z.B. BioGenie99"
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm bg-white focus:outline-none focus:border-[#0d9488]"
            />
          </div>

          <div id="avatar-editor-controls" className="mb-6">
            <span className="block text-sm font-semibold text-[#0b2545] mb-2.5">
              Charakter personalisieren
            </span>

            {isCloudAdmin && (
              <div className="mb-5 p-3.5 rounded-2xl border border-[#d8e6df] bg-[#f4f7f6]/70">
                <div className="text-xs font-bold text-[#0b2545] mb-2.5">
                  Admin-Spezial-Avatar oder Baukasten wählen
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    id="admin-portrait-mode-btn"
                    onClick={() => {
                      setSaveSuccess(false);
                      setDraftAvatar((prev) => ({
                        ...prev,
                        avatarMode: 'portrait',
                        avatarPortraitId: ADMIN_PORTRAIT_ID,
                      }));
                    }}
                    className={`flex items-center gap-3 p-2.5 rounded-xl border-2 text-left transition-all cursor-pointer ${
                      draftAvatar.avatarMode === 'portrait' &&
                      draftAvatar.avatarPortraitId === ADMIN_PORTRAIT_ID
                        ? 'border-[#16a34a] bg-emerald-50/80 ring-2 ring-[#16a34a]/20'
                        : 'border-[#d8e6df] bg-white hover:border-[#0d9488]'
                    }`}
                  >
                    <img
                      src={ADMIN_PORTRAIT_IMAGE}
                      alt="Admin Custom-Avatar"
                      className="w-12 h-12 rounded-xl object-cover object-top border border-slate-200 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-bold text-[#0b2545]">
                        Admin Custom-Avatar
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Exklusives Admin-Charakterbild
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    id="admin-custom-builder-btn"
                    onClick={() => {
                      setSaveSuccess(false);
                      setDraftAvatar((prev) => ({
                        ...prev,
                        avatarMode: 'custom',
                        avatarPortraitId: 'portrait_smile',
                      }));
                    }}
                    className={`flex items-center gap-3 p-2.5 rounded-xl border-2 text-left transition-all cursor-pointer ${
                      draftAvatar.avatarMode === 'custom'
                        ? 'border-[#16a34a] bg-emerald-50/80 ring-2 ring-[#16a34a]/20'
                        : 'border-[#d8e6df] bg-white hover:border-[#0d9488]'
                    }`}
                  >
                    <AvatarCanvas
                      avatar={{
                        ...draftAvatar,
                        avatarMode: 'custom',
                      }}
                      square
                      className="w-12 h-12 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-bold text-[#0b2545]">
                        Baukasten-Charakter
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Outfit, Haare, Augen &amp; Mund
                      </div>
                    </div>
                  </button>
                </div>
              </div>
            )}

            {!isCloudAdmin && canUseAnatomiePortrait && (
              <div className="mb-5 p-3.5 rounded-2xl border border-[#d8e6df] bg-[#f4f7f6]/70">
                <div className="text-xs font-bold text-[#0b2545] mb-2.5">
                  Anatomie Charakter-Avatar oder Baukasten wählen
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    id="anatomie-portrait-mode-btn"
                    onClick={() => {
                      setSaveSuccess(false);
                      setDraftAvatar((prev) => ({
                        ...prev,
                        avatarMode: 'custom',
                        avatarPortraitId: ANATOMIE_PORTRAIT_ID,
                      }));
                    }}
                    className={`flex items-center gap-3 p-2.5 rounded-xl border-2 text-left transition-all cursor-pointer ${
                      draftAvatar.avatarPortraitId === ANATOMIE_PORTRAIT_ID
                        ? 'border-[#16a34a] bg-emerald-50/80 ring-2 ring-[#16a34a]/20'
                        : 'border-[#d8e6df] bg-white hover:border-[#0d9488]'
                    }`}
                  >
                    <img
                      src={ANATOMIE_PORTRAIT_IMAGE}
                      alt="Anatomie Charakter-Avatar"
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 rounded-xl object-cover object-top border border-slate-200 shrink-0 bg-white"
                    />
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-bold text-[#0b2545]">
                        Anatomie Charakter-Avatar
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Exklusives Anatomie-Charakterbild
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    id="anatomie-custom-builder-btn"
                    onClick={() => {
                      setSaveSuccess(false);
                      setDraftAvatar((prev) => ({
                        ...prev,
                        avatarMode: 'custom',
                        avatarPortraitId: 'portrait_smile',
                      }));
                    }}
                    className={`flex items-center gap-3 p-2.5 rounded-xl border-2 text-left transition-all cursor-pointer ${
                      draftAvatar.avatarPortraitId !== ANATOMIE_PORTRAIT_ID
                        ? 'border-[#16a34a] bg-emerald-50/80 ring-2 ring-[#16a34a]/20'
                        : 'border-[#d8e6df] bg-white hover:border-[#0d9488]'
                    }`}
                  >
                    <AvatarCanvas
                      avatar={{
                        ...draftAvatar,
                        avatarMode: 'custom',
                        avatarPortraitId: 'portrait_smile',
                      }}
                      square
                      className="w-12 h-12 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-bold text-[#0b2545]">
                        Baukasten-Charakter
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Outfit, Haare, Augen &amp; Mund
                      </div>
                    </div>
                  </button>
                </div>
              </div>
            )}

            {(isCloudAdmin &&
              draftAvatar.avatarMode === 'portrait' &&
              draftAvatar.avatarPortraitId === ADMIN_PORTRAIT_ID) ? (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 text-xs sm:text-sm text-emerald-950">
                Dein exklusiver <strong>Admin Custom-Avatar</strong> ist aktiv und wird für alle im Klassen-Chat sowie in deinem Profil angezeigt. Klicke oben auf „Baukasten-Charakter“, falls du ihn manuell anpassen möchtest.
              </div>
            ) : canUseAnatomiePortrait &&
              draftAvatar.avatarPortraitId === ANATOMIE_PORTRAIT_ID ? (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 text-xs sm:text-sm text-emerald-950">
                Dein exklusiver <strong>Anatomie Charakter-Avatar</strong> ist aktiv und wird in deinem Profil, im Klassen-Chat sowie in der Admin-Übersicht angezeigt. Klicke oben auf „Baukasten-Charakter“, falls du ihn manuell anpassen möchtest.
              </div>
            ) : (
              <>
                <div className="flex flex-wrap gap-2 mb-4" role="tablist">
                  {(
                    [
                      { id: 'outfit', label: 'Outfit' },
                      { id: 'hair', label: 'Haare' },
                      { id: 'eyes', label: 'Augen' },
                      { id: 'mouth', label: 'Mund' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={activeTab === tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                        activeTab === tab.id
                          ? 'bg-[#0b2545] text-white border-[#0b2545]'
                          : 'bg-[#f4f7f6] text-[#0b2545] border-[#d8e6df] hover:bg-emerald-50'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {renderModularOptions(activeTab)}
                </div>
              </>
            )}
          </div>

          {isEarlyAccess ? (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs sm:text-sm text-slate-600">
                Du bist im <strong>Early-Access ohne Account</strong>. Zum dauerhaften Speichern deines Avatars melde dich einfach kurz an.
              </p>
              {onRequestLogin && (
                <button
                  type="button"
                  onClick={onRequestLogin}
                  className="inline-flex items-center justify-center min-h-[44px] px-4 rounded-xl bg-[#0b2545] hover:bg-[#133868] text-white text-xs sm:text-sm font-semibold cursor-pointer shrink-0 whitespace-nowrap"
                >
                  Jetzt anmelden
                </button>
              )}
            </div>
          ) : isTeacherSession ? (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs sm:text-sm text-emerald-950">
                Du bist über den <strong>Lehrer-Zugang</strong> ({email}) angemeldet. Verbinde jetzt dein Google-Konto, damit der Admin deinen individuellen Avatar und deine Aktivität sieht.
              </p>
              <div className="flex flex-wrap gap-2 shrink-0">
                {onLinkGoogle && (
                  <button
                    type="button"
                    disabled={linkingGoogle}
                    onClick={() => void handleLinkGoogleClick()}
                    className="inline-flex items-center justify-center min-h-[44px] px-4 rounded-xl bg-[#0b2545] hover:bg-[#133868] text-white text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap disabled:opacity-60"
                  >
                    {linkingGoogle ? 'Verbinde...' : 'Mit Google verbinden'}
                  </button>
                )}
              </div>
            </div>
          ) : (
            <button
              type="button"
              id="profile-save-btn"
              disabled={saving}
              onClick={handleSave}
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#0b2545] via-[#0d9488] to-[#16a34a] text-white font-semibold text-sm sm:text-base cursor-pointer hover:opacity-95 disabled:opacity-60"
            >
              {saving ? 'Speichern...' : 'Profil & Charakter speichern'}
            </button>
          )}

          {!isEarlyAccess && !isTeacherSession && !isTeacher && !isCloudAdmin && onActivateTeacher && (
            <form
              onSubmit={(e) => void handleActivateTeacherSubmit(e)}
              className="mt-6 pt-5 border-t border-slate-200 space-y-3"
            >
              <div className="flex items-center gap-2 text-sm font-bold text-[#0b2545]">
                <GraduationCap className="w-4 h-4 text-[#0d9488]" />
                <span>Du bist Lehrkraft? Lehrer-Zugang für dieses Konto aktivieren</span>
              </div>
              <p className="text-xs text-slate-500">
                Verknüpft dein bereits angemeldetes Konto ({email}) direkt mit dem Lehrer-Upload – Avatar &amp; Aktivität bleiben sofort für den Admin sichtbar.
              </p>
              {teacherActivateError && (
                <div className="px-3 py-2 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
                  {teacherActivateError}
                </div>
              )}
              {teacherActivateMsg && (
                <div className="px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                  {teacherActivateMsg}
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <select
                  value={teacherSubject}
                  onChange={(e) => setTeacherSubject(e.target.value as TeacherSubjectId)}
                  aria-label="Unterrichtsfach für Lehrer-Zugang"
                  className="px-3 py-2.5 border border-slate-300 rounded-xl text-xs sm:text-sm font-semibold text-[#0b2545] bg-white focus:outline-none focus:border-[#0d9488]"
                >
                  {TEACHER_SUBJECT_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <input
                  type="password"
                  value={teacherPassword}
                  onChange={(e) => setTeacherPassword(e.target.value)}
                  placeholder="Lehrer-Passwort (Nachname)"
                  aria-label="Lehrer-Passwort (Nachname)"
                  className="px-3 py-2.5 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white focus:outline-none focus:border-[#0d9488]"
                />
              </div>
              <button
                type="submit"
                disabled={activatingTeacher}
                className="inline-flex items-center justify-center min-h-[42px] px-4 rounded-xl bg-[#0b2545] hover:bg-[#133868] text-white text-xs sm:text-sm font-semibold cursor-pointer disabled:opacity-60"
              >
                {activatingTeacher ? 'Aktiviere...' : 'Lehrer-Zugang jetzt aktivieren'}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
