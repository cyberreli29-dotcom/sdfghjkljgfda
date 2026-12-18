import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  Inbox,
  Info,
  LogOut,
  MessageCircle,
  Presentation,
  Send,
  Sparkles,
  Upload,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { SUBJECT_MAP } from '../constants/subjects';
import { CURATED_TESTS } from '../constants/tests';
import { useAuth } from '../context/AuthContext';
import { FIREBASE_PROJECT_ID } from '../firebase';
import {
  adminModerateUser,
  adminSetRole,
  adminUpdateUserProfile,
  createDonation,
  deleteDonation,
  deleteStudentNote,
  fetchActivityLogs,
  fetchAllStudentNotesForAdmin,
  fetchAllUsersForAdmin,
  fetchClassTests,
  fetchDonations,
  fetchOwnStudentNotes,
  fetchStudentNotePages,
  logActivity,
  saveStudentNoteWithPages,
  updateDonationStatus,
  updateOwnProfile,
} from '../services/firestoreService';
import type {
  ActivityLogItem,
  AdminUserEntry,
  AvatarConfig,
  DonationItem,
  GlowStyleId,
  MainView,
  MitschriftPage,
  ModerationStatus,
  StudentNoteDoc,
  SubjectId,
  TeacherDirectoryMap,
  TestItem,
  TourStep,
} from '../types';
import { AdminMediaHubView } from './AdminMediaHubView';
import { AiAssistantWindow } from './AiAssistantWindow';
import { AiNoticeModal } from './AiNoticeModal';
import { AnatomieWelcomeModal } from './AnatomieWelcomeModal';
import { AvatarCanvas } from './AvatarCanvas';
import { BrandLogo } from './BrandLogo';
import { ChatView } from './ChatView';
import { DonateView } from './DonateView';
import { InboxView } from './InboxView';
import { MascotAvatar } from './MascotAvatar';
import { OfflineIndicator, PWAInstallButton } from './PWAInstallButton';
import { PlayerTitleBadge } from './PlayerTitleBadge';
import { ProfileView } from './ProfileView';
import { TestDetailModal } from './TestDetailModal';
import { TestsView } from './TestsView';
import { TourOverlay } from './TourOverlay';
import { UsersAdminView } from './UsersAdminView';
import { BioFlyGameModal } from './game/BioFlyGameModal';
import { SnakeGameModal } from './game/SnakeGameModal';
import type { StudioStepId } from './studio/LearningUnitStudio';
import { MitschriftStudioModal } from './studio/MitschriftStudioModal';
import { UnterrichtView } from './lesson/UnterrichtView';
import {
  fetchPublicMaterials,
  type AdminMaterialItem,
} from '../utils/adminMaterialsStore';
import {
  createBlankMitschriftPage,
  deleteLocalNote,
  generateNoteId,
  readLocalNotePages,
  readLocalNotesList,
  saveLocalNote,
} from '../utils/mitschriftStore';
import {
  safeGetLocal,
  safeGetSession,
  safeSetLocal,
  safeSetSession,
} from '../utils/storage';
import { isUnauthorizedDomainError, mapFirebaseAuthError } from '../utils/validation';
import { resolveOwnedTeacherSubjects } from '../utils/teacherSubjects';
import { preloadLoadingBackdrops } from '../game/spriteLoader';

const DASH_TOUR_SEEN_PREFIX = '3bt1_tour_dash_seen_';
const ANATOMIE_WELCOME_SEEN_PREFIX = '3bt1_anatomie_welcome_seen_';

export function Dashboard() {
  const {
    user,
    isEarlyAccess,
    isTeacher,
    isGoogleAuthenticated,
    teacherSession,
    teacherDirectory: authTeacherDirectory,
    matchedTeacherSubjects,
    teacherGoogleWarning,
    dismissTeacherGoogleWarning,
    profile,
    isAdmin,
    hasCloudAdminAccess,
    dashboardTourSeen,
    markDashboardTourSeen,
    fetchTeacherDirectory,
    linkGoogleToActiveTeacherSession,
    activateTeacherForSignedInUser,
    loginWithGoogle,
    logout,
    reloadProfile,
  } = useAuth();

  const [activeView, setActiveView] = useState<MainView>('tests');
  const [tests, setTests] = useState<TestItem[]>([]);
  const [testsLoading, setTestsLoading] = useState(true);
  const [donations, setDonations] = useState<DonationItem[]>([]);
  const [donationsLoading, setDonationsLoading] = useState(true);
  const [adminUsers, setAdminUsers] = useState<AdminUserEntry[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [activityLogs, setActivityLogs] = useState<ActivityLogItem[]>([]);
  const [logsLoading, setLogsLoading] = useState(false);

  const [selectedTest, setSelectedTest] = useState<TestItem | null>(null);
  const [selectedTestStep, setSelectedTestStep] = useState<StudioStepId>('media');
  const [selectedUnterrichtDeckId, setSelectedUnterrichtDeckId] = useState<string | null>(null);
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);
  const [inboxSenderFilter, setInboxSenderFilter] = useState<{
    uid: string;
    name: string;
  } | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [unauthorizedDomainHost, setUnauthorizedDomainHost] = useState<string | null>(null);
  const [copiedDomain, setCopiedDomain] = useState(false);
  const [linkingGoogle, setLinkingGoogle] = useState(false);
  const [tourActive, setTourActive] = useState(false);
  const [gameOpen, setGameOpen] = useState(false);
  const [gameInitialUnitId, setGameInitialUnitId] = useState<string>('all');
  const [gameOpenLeaderboard, setGameOpenLeaderboard] = useState(false);
  const [snakeOpen, setSnakeOpen] = useState(false);
  const [snakeAutoStart, setSnakeAutoStart] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('game') === 'snake') {
      setSnakeAutoStart(params.get('autostart') === '1');
      setSnakeOpen(true);
    }
  }, []);
  const [publicMaterials, setPublicMaterials] = useState<AdminMaterialItem[]>([]);
  const [teacherDirectory, setTeacherDirectory] = useState<TeacherDirectoryMap>({});
  const effectiveTeacherDirectory =
    Object.keys(teacherDirectory).length > 0 ? teacherDirectory : authTeacherDirectory;
  const ownedTeacherSubjects = useMemo(
    () =>
      resolveOwnedTeacherSubjects({
        teacherSessionSubject: teacherSession?.subject,
        matchedServerSubjects: matchedTeacherSubjects,
        directory: effectiveTeacherDirectory,
        userEmail: user?.email,
      }),
    [
      matchedTeacherSubjects,
      teacherSession?.subject,
      effectiveTeacherDirectory,
      user?.email,
    ]
  );
  const [aiNoticeOpen, setAiNoticeOpen] = useState(false);
  const [anatomieWelcomeOpen, setAnatomieWelcomeOpen] = useState(false);

  const [ownNotes, setOwnNotes] = useState<StudentNoteDoc[]>([]);
  const [classNotes, setClassNotes] = useState<StudentNoteDoc[]>([]);
  const [notesLoading, setNotesLoading] = useState(false);
  const [activeMitschrift, setActiveMitschrift] = useState<{
    note: StudentNoteDoc;
    pages: MitschriftPage[];
    readOnly: boolean;
  } | null>(null);

  const [assistantOpen, setAssistantOpen] = useState(false);
  const [assistantCaptureFn, setAssistantCaptureFn] = useState<
    (() => string | null) | null
  >(null);

  const handleSelectTest = useCallback((test: TestItem, initialStep?: StudioStepId) => {
    const hasMedia =
      !test.unit ||
      (!test.unit.hideMedia &&
        (test.unit.slides.length > 0 ||
          Boolean(test.unit.audioUrl) ||
          Boolean(test.unit.videoUrl)));
    setSelectedTestStep(initialStep || (hasMedia ? 'media' : 'summary'));
    setSelectedTest(test);
  }, []);

  const handleLaunchGame = useCallback((unitId?: string, openLeaderboard = false) => {
    setGameInitialUnitId(unitId || 'all');
    setGameOpenLeaderboard(Boolean(openLeaderboard));
    setGameOpen(true);
  }, []);

  const loadTests = useCallback(async () => {
    if (!user) {
      setTests(CURATED_TESTS);
      setTestsLoading(false);
      return;
    }
    setTestsLoading(true);
    try {
      const remote = await fetchClassTests();
      const seen = new Set(CURATED_TESTS.map((t) => t.id));
      const merged = [
        ...CURATED_TESTS,
        ...remote.filter((t) => !seen.has(t.id)),
      ];
      setTests(merged);
    } catch {
      if (CURATED_TESTS.length > 0) {
        setTests(CURATED_TESTS);
      } else {
        setActionError('Tests konnten nicht geladen werden.');
      }
    } finally {
      setTestsLoading(false);
    }
  }, [user]);

  const loadDonations = useCallback(async () => {
    if (!user) {
      setDonations([]);
      setDonationsLoading(false);
      return;
    }
    setDonationsLoading(true);
    try {
      const items = await fetchDonations(user.uid, hasCloudAdminAccess);
      setDonations(items);
    } catch {
      setActionError('Spenden konnten nicht geladen werden.');
    } finally {
      setDonationsLoading(false);
    }
  }, [user, hasCloudAdminAccess]);

  const loadAdminUsers = useCallback(async () => {
    if (!hasCloudAdminAccess || !user) return;
    setUsersLoading(true);
    setLogsLoading(true);
    try {
      const [list, logs] = await Promise.all([
        fetchAllUsersForAdmin(),
        fetchActivityLogs(),
      ]);
      setAdminUsers(list);
      setActivityLogs(logs);
    } catch {
      setActionError('Klassen-Accounts & Aktivitäten konnten nicht geladen werden.');
    } finally {
      setUsersLoading(false);
      setLogsLoading(false);
    }
  }, [hasCloudAdminAccess, user]);

  const loadPublicMaterials = useCallback(async () => {
    const items = await fetchPublicMaterials();
    setPublicMaterials(items);
  }, []);

  const loadStudentNotes = useCallback(async () => {
    const localList = readLocalNotesList();
    setNotesLoading(true);
    try {
      if (!user) {
        setOwnNotes(localList);
        setClassNotes([]);
        return;
      }

      const [remoteOwn, remoteClass] = await Promise.all([
        fetchOwnStudentNotes(user.uid).catch(() => [] as StudentNoteDoc[]),
        hasCloudAdminAccess
          ? fetchAllStudentNotesForAdmin().catch(() => [] as StudentNoteDoc[])
          : Promise.resolve([] as StudentNoteDoc[]),
      ]);

      const mergedById = new Map<string, StudentNoteDoc>();
      for (const n of remoteOwn) mergedById.set(n.id, n);
      for (const ln of localList) {
        if (!ln.ownerUid || ln.ownerUid === user.uid || ln.ownerUid === 'local-early-access') {
          const existing = mergedById.get(ln.id);
          if (!existing || (ln.updatedAtMs || 0) > (existing.updatedAtMs || 0)) {
            mergedById.set(ln.id, ln);
          }
        }
      }
      const mergedOwn = Array.from(mergedById.values()).sort(
        (a, b) => (b.updatedAtMs || 0) - (a.updatedAtMs || 0)
      );
      setOwnNotes(mergedOwn);

      if (hasCloudAdminAccess) {
        const mergedClass = new Map<string, StudentNoteDoc>();
        for (const c of remoteClass) mergedClass.set(c.id, c);
        for (const o of mergedOwn) {
          const existing = mergedClass.get(o.id);
          if (!existing || (o.updatedAtMs || 0) > (existing.updatedAtMs || 0)) {
            mergedClass.set(o.id, o);
          }
        }
        setClassNotes(
          Array.from(mergedClass.values()).sort(
            (a, b) => (b.updatedAtMs || 0) - (a.updatedAtMs || 0)
          )
        );
      } else {
        setClassNotes([]);
      }
    } finally {
      setNotesLoading(false);
    }
  }, [user, hasCloudAdminAccess]);

  useEffect(() => {
    preloadLoadingBackdrops();
    void loadTests();
    void loadDonations();
    void loadPublicMaterials();
    void loadStudentNotes();
    if (isAdmin) {
      void fetchTeacherDirectory().then(setTeacherDirectory).catch(() => {});
    }
    if (hasCloudAdminAccess && user) {
      void loadAdminUsers();
    }
  }, [
    loadTests,
    loadDonations,
    loadPublicMaterials,
    loadStudentNotes,
    loadAdminUsers,
    fetchTeacherDirectory,
    isAdmin,
    hasCloudAdminAccess,
    user,
  ]);

  useEffect(() => {
    if (!isAdmin) return;
    if (activeView === 'users') {
      void fetchTeacherDirectory().then(setTeacherDirectory).catch(() => {});
    }
    if (!user || !hasCloudAdminAccess) return;
    if (activeView === 'inbox') {
      void loadDonations();
    } else if (activeView === 'users') {
      void loadAdminUsers();
      void loadDonations();
      void loadStudentNotes();
    }
  }, [
    activeView,
    isAdmin,
    hasCloudAdminAccess,
    user,
    fetchTeacherDirectory,
    loadDonations,
    loadAdminUsers,
    loadStudentNotes,
  ]);

  // Show bespoke animated welcome strictly when logging into Anatomie teacher access
  useEffect(() => {
    if (!isTeacher || teacherSession?.subject !== 'anatomie') {
      setAnatomieWelcomeOpen(false);
      return;
    }
    const sessionKey = `${ANATOMIE_WELCOME_SEEN_PREFIX}${teacherSession.iatMs}`;
    if (safeGetSession(sessionKey) === '1') {
      return;
    }
    setTourActive(false);
    setAnatomieWelcomeOpen(true);
  }, [isTeacher, teacherSession]);

  // Auto-start dashboard tutorial strictly once per account on first login
  useEffect(() => {
    if ((!user && !isEarlyAccess && !isTeacher) || !profile) return;
    if (isTeacher && teacherSession?.subject === 'anatomie') return;
    safeSetLocal('3bt1_tour_login_seen', '1');

    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') return;

    const tourKeyId =
      user?.uid || (isTeacher && teacherSession ? teacherSession.uid : 'early-access');
    const seenKey = `${DASH_TOUR_SEEN_PREFIX}${tourKeyId}`;
    const seenLocally = safeGetLocal(seenKey) === '1';

    if (dashboardTourSeen) {
      if (!seenLocally) {
        safeSetLocal(seenKey, '1');
      }
      return;
    }

    if (user && seenLocally) {
      markDashboardTourSeen();
      return;
    } else if (!user && seenLocally) {
      return;
    }

    const frame = window.requestAnimationFrame(() => {
      safeSetLocal(seenKey, '1');
      if (user) {
        markDashboardTourSeen();
      }
      setTourActive(true);
    });

    return () => window.cancelAnimationFrame(frame);
  }, [
    user,
    isEarlyAccess,
    isTeacher,
    teacherSession,
    profile,
    dashboardTourSeen,
    markDashboardTourSeen,
  ]);

  useEffect(() => {
    if (!lightboxSrc) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxSrc(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxSrc]);

  const ownDonations = useMemo(
    () => (user ? donations.filter((d) => d.senderUid === user.uid) : []),
    [donations, user]
  );

  const dashboardTourSteps: TourStep[] = useMemo(() => {
    const base: TourStep[] = [
      {
        target: null,
        mood: 'excited',
        view: 'tests',
        title: `Willkommen auf der Plattform, ${
          profile?.username || (isTeacher ? 'Lehrkraft' : 'Schüler')
        }!`,
        text: 'Ich führe dich kurz durch alle Bereiche – du kannst hier alles direkt ausprobieren.',
      },
      {
        target: '#test-filters',
        mood: 'thinking',
        view: 'tests',
        prefer: 'bottom',
        title: 'Fach wählen & Mitschriften',
        text: 'Wähle direkt dein Fach – schreibe eigene Tablet-Mitschriften oder öffne Zusammenfassungen, Mindmaps und Probetests.',
      },
      {
        target: '#test-grid',
        mood: 'happy',
        view: 'tests',
        prefer: 'top',
        title: 'Zusammenfassungen & Mindmaps',
        text: 'Öffne jeden Test für strukturierte Zusammenfassungen, Übungsaufgaben und Mindmaps.',
      },
      {
        target: '#nav-chat-btn',
        mood: 'excited',
        view: 'tests',
        prefer: 'bottom',
        title: 'Klassen-Chat in Echtzeit',
        text: 'Im Klassen-Chat schreiben alle angemeldeten Mitschülerinnen, Mitschüler und Admins live miteinander.',
      },
      {
        target: '#nav-donate-btn',
        mood: 'excited',
        view: 'tests',
        prefer: 'bottom',
        title: 'Mitschriften spenden',
        text: 'Lade bis zu 4 Fotos deiner Hefteinträge hoch – daraus entstehen neue Lernunterlagen für die Klasse.',
      },
      {
        target: '#nav-profile-btn',
        mood: 'happy',
        view: 'profile',
        prefer: 'bottom',
        title: 'Dein Avatar & Profil',
        text: 'Passe deinen Benutzernamen, dein Outfit, Haare, Augen und deinen Mund ganz nach deinem Geschmack an.',
      },
    ];

    if (isAdmin) {
      base.push(
        {
          target: '#nav-upload-btn',
          mood: 'excited',
          view: 'tests',
          prefer: 'bottom',
          title: 'Admin: MP3 & Material-Upload',
          text: 'Lade hier MP3-Audios für Lerneinheiten hoch oder lege Dateien und Links für die Klasse ab.',
        },
        {
          target: '#nav-inbox-btn',
          mood: 'happy',
          view: 'tests',
          prefer: 'bottom',
          title: 'Admin: Eingegangene Einsendungen',
          text: 'Hier prüfst du alle hochgeladenen Fotos deiner Klasse und markierst erledigte Spenden.',
        },
        {
          target: '#nav-users-btn',
          mood: 'excited',
          view: 'tests',
          prefer: 'bottom',
          title: 'Admin: Accounts, Aktivität & Titel',
          text: 'Sieh alle Account-Aktivitäten live, prüfe Einsendungen pro Account, vergib Titel oder sprich Timeouts aus.',
        }
      );
    }

    base.push({
      target: '#mascot-nav-btn',
      mood: 'shy',
      view: 'tests',
      prefer: 'bottom',
      title: 'Ich bin immer hier oben!',
      text: 'Klick jederzeit oben auf „Tutorial“, wenn ich dir alles nochmal zeigen soll. Viel Erfolg!',
    });

    return base;
  }, [profile?.username, isAdmin, isTeacher]);

  if ((!user && !isEarlyAccess && !isTeacher) || !profile) return null;

  const closeDashboardTour = () => {
    const tourKeyId =
      user?.uid || (isTeacher && teacherSession ? teacherSession.uid : 'early-access');
    safeSetLocal(`${DASH_TOUR_SEEN_PREFIX}${tourKeyId}`, '1');
    if (user) {
      markDashboardTourSeen();
    }
    setTourActive(false);
  };


  const handleSubmitDonation = async (payload: {
    subject: SubjectId;
    note: string;
    images: string[];
  }) => {
    if (!user) {
      throw new Error('Für das Einreichen von Mitschriften wird ein Account benötigt.');
    }
    setActionError(null);
    await createDonation(user.uid, profile.username, payload);
    void logActivity({
      actorUid: user.uid,
      actorName: profile.username,
      actorEmail: user.email || '',
      eventType: 'donation_created',
      details: `Mitschrift in ${payload.subject} eingereicht (${payload.images.length} Bild/er)`,
    });
    await loadDonations();
  };

  const handleDeleteDonation = async (donationId: string) => {
    if (!user) return;
    setActionError(null);
    try {
      await deleteDonation(donationId);
      setDonations((prev) => prev.filter((d) => d.id !== donationId));
    } catch {
      setActionError('Spende konnte nicht gelöscht werden.');
    }
  };

  const handleLinkGoogle = async () => {
    if (linkingGoogle) return;
    setActionError(null);
    setUnauthorizedDomainHost(null);
    setCopiedDomain(false);
    setLinkingGoogle(true);
    try {
      await loginWithGoogle();
    } catch (err) {
      setActionError(mapFirebaseAuthError(err));
      if (isUnauthorizedDomainError(err) && typeof window !== 'undefined' && window.location?.hostname) {
        setUnauthorizedDomainHost(window.location.hostname);
      }
    } finally {
      setLinkingGoogle(false);
    }
  };

  const handleCopyDomain = async () => {
    if (!unauthorizedDomainHost || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(unauthorizedDomainHost);
      setCopiedDomain(true);
      window.setTimeout(() => setCopiedDomain(false), 2000);
    } catch {
      // Clipboard write unavailable in restricted context
    }
  };

  const handleToggleDonationStatus = async (
    donationId: string,
    nextStatus: 'open' | 'done'
  ) => {
    if (!user || !hasCloudAdminAccess) return;
    setActionError(null);
    try {
      await updateDonationStatus(donationId, nextStatus);
      setDonations((prev) =>
        prev.map((d) => (d.id === donationId ? { ...d, status: nextStatus } : d))
      );
    } catch {
      setActionError('Status der Einsendung konnte nicht aktualisiert werden.');
    }
  };

  const handleSaveOwnProfile = async (
    newUsername: string,
    avatar: AvatarConfig
  ) => {
    if (!user) {
      throw new Error('Zum dauerhaften Speichern wird ein Account benötigt.');
    }
    setActionError(null);
    await updateOwnProfile(user.uid, newUsername, avatar, hasCloudAdminAccess);
    void logActivity({
      actorUid: user.uid,
      actorName: newUsername.trim() || profile.username,
      actorEmail: user.email || '',
      eventType: 'profile_updated',
      details: 'Profil & Avatar aktualisiert',
    });
    await reloadProfile();
    if (hasCloudAdminAccess) {
      await loadAdminUsers();
    }
  };

  const handleAdminSaveUser = async (
    targetUid: string,
    username: string,
    titleText: string,
    titleGlow: GlowStyleId,
    makeAdmin: boolean
  ) => {
    if (!hasCloudAdminAccess || !user) return;
    setActionError(null);
    await adminUpdateUserProfile(targetUid, username, titleText, titleGlow);
    await adminSetRole(targetUid, makeAdmin, user.uid);
    void logActivity({
      actorUid: user.uid,
      actorName: profile.username,
      actorEmail: user.email || '',
      eventType: titleText.trim() ? 'admin_title_change' : 'admin_role_change',
      details: `Profil/Rolle für ${username.trim() || targetUid} aktualisiert${
        titleText.trim() ? ` (Titel: „${titleText.trim()}“)` : ''
      }`,
      targetUid,
    });
    if (targetUid === user.uid) {
      await reloadProfile();
    }
    await loadAdminUsers();
  };

  const handleAdminModerateUser = async (
    targetUid: string,
    targetName: string,
    status: ModerationStatus,
    timeoutMinutes: number | null,
    reason: string
  ) => {
    if (!hasCloudAdminAccess || !user) return;
    setActionError(null);
    await adminModerateUser(targetUid, status, timeoutMinutes, reason);
    const eventType =
      status === 'banned'
        ? 'admin_ban'
        : status === 'timeout'
        ? 'admin_timeout'
        : 'admin_unban';
    const actionLabel =
      status === 'banned'
        ? `Benutzer ${targetName} dauerhaft gebannt`
        : status === 'timeout'
        ? `Timeout (${timeoutMinutes} Min.) für ${targetName} gesetzt`
        : `Sperre/Timeout für ${targetName} aufgehoben`;
    void logActivity({
      actorUid: user.uid,
      actorName: profile.username,
      actorEmail: user.email || '',
      eventType,
      details: reason.trim()
        ? `${actionLabel} – Grund: ${reason.trim()}`
        : actionLabel,
      targetUid,
    });
    await loadAdminUsers();
  };

  const handleCreateMitschrift = (subject: SubjectId) => {
    const subjLabel = SUBJECT_MAP[subject]?.label || subject;
    const ownerUid = user?.uid || profile.uid || 'local-early-access';
    const ownerName = profile.username || 'Schüler';
    const noteId = generateNoteId();
    const initialPage = createBlankMitschriftPage(1, 'lined');
    const newNote: StudentNoteDoc = {
      id: noteId,
      ownerUid,
      ownerName,
      subject,
      title: `Mitschrift · ${subjLabel}`,
      pageCount: 1,
      updatedAtMs: Date.now(),
    };
    saveLocalNote(newNote, [initialPage]);
    setOwnNotes((prev) => [newNote, ...prev.filter((n) => n.id !== noteId)]);
    setActiveMitschrift({ note: newNote, pages: [initialPage], readOnly: false });
  };

  const handleOpenMitschrift = async (note: StudentNoteDoc, readOnly = false) => {
    const localPages = readLocalNotePages(note.id);
    let pagesToOpen = localPages && localPages.length > 0 ? localPages : null;

    if (user) {
      try {
        const remotePages = await fetchStudentNotePages(note.id);
        if (remotePages.length > 0) {
          pagesToOpen = remotePages;
        }
      } catch {
        // Fallback smoothly to locally cached pages if Firestore read is unavailable
      }
    }

    setActiveMitschrift({
      note,
      pages:
        pagesToOpen && pagesToOpen.length > 0
          ? pagesToOpen
          : [createBlankMitschriftPage(1, 'lined')],
      readOnly,
    });
  };

  const handleSaveMitschrift = async (
    note: StudentNoteDoc,
    pages: MitschriftPage[]
  ) => {
    const ownerUid = user?.uid || note.ownerUid || profile.uid || 'local-early-access';
    const ownerName = profile.username || note.ownerName || 'Schüler';
    const updatedLocal: StudentNoteDoc = {
      ...note,
      ownerUid,
      ownerName,
      pageCount: Math.max(1, pages.length),
      updatedAtMs: Date.now(),
    };
    saveLocalNote(updatedLocal, pages);
    setOwnNotes((prev) => [updatedLocal, ...prev.filter((n) => n.id !== note.id)]);
    if (hasCloudAdminAccess) {
      setClassNotes((prev) => [updatedLocal, ...prev.filter((n) => n.id !== note.id)]);
    }

    if (user) {
      try {
        const savedCloud = await saveStudentNoteWithPages({
          noteId: note.id,
          ownerUid,
          ownerName,
          subject: note.subject,
          title: note.title,
          pages,
        });
        saveLocalNote(savedCloud, pages);
        setOwnNotes((prev) => [savedCloud, ...prev.filter((n) => n.id !== note.id)]);
        if (hasCloudAdminAccess) {
          setClassNotes((prev) => [savedCloud, ...prev.filter((n) => n.id !== note.id)]);
        }
      } catch {
        // Keep seamless local draft even when Firestore rules/network reject write
      }
    }
  };

  const handleDeleteMitschrift = async (noteId: string) => {
    deleteLocalNote(noteId);
    setOwnNotes((prev) => prev.filter((n) => n.id !== noteId));
    setClassNotes((prev) => prev.filter((n) => n.id !== noteId));
    if (user) {
      try {
        await deleteStudentNote(noteId);
      } catch {
        // Local deletion already done
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-[#d8e6df]">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <BrandLogo compact className="shrink-0" />
            <div className="flex items-baseline gap-2">
              <span className="font-display font-extrabold text-[#0b2545] text-base sm:text-lg tracking-tight whitespace-nowrap">
                3BT1
              </span>
              <span className="hidden sm:inline text-sm font-semibold text-slate-500 whitespace-nowrap">
                Lernplattform
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <PWAInstallButton compact />

            <button
              type="button"
              id="nav-assistant-btn"
              onClick={() => {
                setAssistantCaptureFn(null);
                setAssistantOpen((prev) => !prev);
              }}
              aria-label="KI-Assistent öffnen"
              title="KI-Assistent öffnen"
              className={`inline-flex items-center justify-center gap-1.5 min-w-[38px] min-h-[38px] sm:min-w-0 sm:min-h-0 px-2 sm:px-3 sm:py-1.5 rounded-full border text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                assistantOpen
                  ? 'bg-[#0b2545] text-white border-[#0b2545]'
                  : 'border-teal-300 bg-teal-50/90 text-[#0b2545] hover:bg-teal-100/80'
              }`}
            >
              <Sparkles
                className={`w-4 h-4 sm:w-3.5 sm:h-3.5 shrink-0 ${
                  assistantOpen ? 'text-emerald-300' : 'text-[#0d9488]'
                }`}
              />
              <span className="hidden sm:inline">Assistent</span>
            </button>

            <button
              type="button"
              id="nav-ai-notice-btn"
              onClick={() => setAiNoticeOpen(true)}
              aria-label="Hinweis zu KI-Inhalten"
              title="Hinweis zu KI-Inhalten"
              className="inline-flex items-center justify-center gap-1.5 min-w-[38px] min-h-[38px] sm:min-w-0 sm:min-h-0 px-2 sm:px-3 sm:py-1.5 rounded-full border border-amber-300 bg-amber-50/85 text-[#0b2545] text-xs font-bold hover:bg-amber-100/80 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Info className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-amber-700 shrink-0" />
              <span className="hidden sm:inline">Hinweis</span>
            </button>

            <button
              type="button"
              id="mascot-nav-btn"
              onClick={() => setTourActive(true)}
              aria-label="Tutorial starten"
              className="inline-flex items-center justify-center gap-1.5 min-w-[38px] min-h-[38px] sm:min-w-0 sm:min-h-0 px-2 sm:pl-1.5 sm:pr-3 sm:py-1 rounded-full border border-emerald-300 bg-emerald-50/80 text-[#0b2545] text-xs font-bold hover:bg-emerald-100/70 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span className="w-6 h-6 rounded-full bg-white border border-emerald-200 flex items-center justify-center overflow-hidden shrink-0">
                <MascotAvatar mood="happy" className="w-5 h-5" />
              </span>
              <span className="hidden sm:inline">Tutorial</span>
            </button>

            <button
              type="button"
              id="nav-profile-pill"
              onClick={() => setActiveView('profile')}
              className={`inline-flex items-center gap-1.5 sm:gap-2 min-h-[38px] sm:min-h-0 pl-1.5 pr-2 sm:pr-3 py-1 rounded-full border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeView === 'profile'
                  ? 'border-[#0b2545] bg-[#f4f7f6]'
                  : 'border-[#d8e6df] bg-white hover:border-[#0d9488]'
              }`}
            >
              <AvatarCanvas avatar={profile} className="w-6 h-6 sm:w-7 sm:h-7" />
              <span className="text-xs sm:text-sm font-bold text-[#0b2545] max-w-[54px] sm:max-w-[110px] truncate">
                {profile.username}
              </span>
              {profile.titleText && (
                <PlayerTitleBadge
                  text={profile.titleText}
                  glow={profile.titleGlow || 'glow-cyber'}
                  size="sm"
                  className="hidden md:inline-flex"
                />
              )}
            </button>

            <button
              type="button"
              onClick={logout}
              aria-label={isEarlyAccess ? 'Zur Anmeldung' : 'Abmelden'}
              title={isEarlyAccess ? 'Zur Anmeldung' : 'Abmelden'}
              className="inline-flex items-center justify-center gap-1.5 min-w-[40px] min-h-[40px] sm:min-w-0 sm:min-h-0 px-2 sm:px-2.5 sm:py-2 rounded-xl border border-slate-200 text-slate-600 hover:text-red-600 hover:bg-red-50 hover:border-red-200 transition-colors cursor-pointer shrink-0 text-xs font-semibold"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden md:inline">
                {isEarlyAccess ? 'Anmelden' : 'Abmelden'}
              </span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-4 pb-22 md:py-7">
        <nav
          id="nav-tabs"
          aria-label="Bereiche der Lernplattform"
          className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 mb-5 sm:mb-6"
        >
          <button
            type="button"
            onClick={() => setActiveView('tests')}
            className={`inline-flex items-center justify-center sm:justify-start gap-2 px-3 sm:px-4 min-h-[44px] rounded-xl text-xs sm:text-sm font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
              activeView === 'tests'
                ? 'bg-[#0b2545] text-white border-[#0b2545] shadow-xs'
                : 'bg-white text-slate-600 border-[#d8e6df] hover:text-[#0b2545] hover:border-[#0d9488]'
            }`}
          >
            <BookOpen className="w-4 h-4 shrink-0" />
            <span className="truncate">Tests &amp; Material</span>
          </button>

          <button
            type="button"
            id="nav-unterricht-btn"
            data-testid="nav-unterricht-btn"
            onClick={() => setActiveView('unterricht')}
            className={`inline-flex items-center justify-center sm:justify-start gap-2 px-3 sm:px-4 min-h-[44px] rounded-xl text-xs sm:text-sm font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
              activeView === 'unterricht'
                ? 'bg-[#0b2545] text-white border-[#0b2545] shadow-xs'
                : 'bg-white text-slate-600 border-[#d8e6df] hover:text-[#0b2545] hover:border-[#0d9488]'
            }`}
          >
            <Presentation className="w-4 h-4 shrink-0 text-[#0d9488]" />
            <span className="truncate">Unterricht</span>
          </button>

          <button
            type="button"
            id="nav-chat-btn"
            onClick={() => setActiveView('chat')}
            className={`inline-flex items-center justify-center sm:justify-start gap-2 px-3 sm:px-4 min-h-[44px] rounded-xl text-xs sm:text-sm font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
              activeView === 'chat'
                ? 'bg-[#0b2545] text-white border-[#0b2545] shadow-xs'
                : 'bg-white text-slate-600 border-[#d8e6df] hover:text-[#0b2545] hover:border-[#0d9488]'
            }`}
          >
            <MessageCircle className="w-4 h-4 shrink-0" />
            <span className="truncate">Klassen-Chat</span>
          </button>

          <button
            type="button"
            id="nav-donate-btn"
            onClick={() => setActiveView('donate')}
            className={`inline-flex items-center justify-center sm:justify-start gap-2 px-3 sm:px-4 min-h-[44px] rounded-xl text-xs sm:text-sm font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
              activeView === 'donate'
                ? 'bg-[#0b2545] text-white border-[#0b2545] shadow-xs'
                : 'bg-white text-slate-600 border-[#d8e6df] hover:text-[#0b2545] hover:border-[#0d9488]'
            }`}
          >
            <Send className="w-4 h-4 shrink-0" />
            <span className="truncate">Spenden</span>
          </button>

          <button
            type="button"
            id="nav-profile-btn"
            onClick={() => setActiveView('profile')}
            className={`inline-flex items-center justify-center sm:justify-start gap-2 px-3 sm:px-4 min-h-[44px] rounded-xl text-xs sm:text-sm font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
              activeView === 'profile'
                ? 'bg-[#0b2545] text-white border-[#0b2545] shadow-xs'
                : 'bg-white text-slate-600 border-[#d8e6df] hover:text-[#0b2545] hover:border-[#0d9488]'
            }`}
          >
            <UserCheck className="w-4 h-4 shrink-0" />
            <span className="truncate">Mein Profil</span>
          </button>

          {isAdmin && (
            <>
              <button
                type="button"
                id="nav-inbox-btn"
                onClick={() => {
                  setInboxSenderFilter(null);
                  setActiveView('inbox');
                }}
                className={`inline-flex items-center justify-center sm:justify-start gap-2 px-3 sm:px-4 min-h-[44px] rounded-xl text-xs sm:text-sm font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                  activeView === 'inbox'
                    ? 'bg-[#0d9488] text-white border-[#0d9488] shadow-xs'
                    : 'bg-emerald-50/80 text-[#0b2545] border-emerald-300 hover:bg-emerald-100/70'
                }`}
              >
                <Inbox className="w-4 h-4 shrink-0" />
                <span className="truncate">Eingang ({donations.length})</span>
              </button>

              <button
                type="button"
                id="nav-upload-btn"
                onClick={() => setActiveView('upload')}
                className={`inline-flex items-center justify-center sm:justify-start gap-2 px-3 sm:px-4 min-h-[44px] rounded-xl text-xs sm:text-sm font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                  activeView === 'upload'
                    ? 'bg-[#0d9488] text-white border-[#0d9488] shadow-xs'
                    : 'bg-emerald-50/80 text-[#0b2545] border-emerald-300 hover:bg-emerald-100/70'
                }`}
              >
                <Upload className="w-4 h-4 shrink-0" />
                <span className="truncate">MP3 &amp; Upload</span>
              </button>

              <button
                type="button"
                id="nav-users-btn"
                onClick={() => setActiveView('users')}
                className={`inline-flex items-center justify-center sm:justify-start gap-2 px-3 sm:px-4 min-h-[44px] rounded-xl text-xs sm:text-sm font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                  activeView === 'users'
                    ? 'bg-[#0d9488] text-white border-[#0d9488] shadow-xs'
                    : 'bg-emerald-50/80 text-[#0b2545] border-emerald-300 hover:bg-emerald-100/70'
                }`}
              >
                <Users className="w-4 h-4 shrink-0" />
                <span className="truncate">Accounts &amp; Log</span>
              </button>
            </>
          )}
        </nav>

        {teacherGoogleWarning && (
          <div
            role="status"
            className="mb-5 flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs sm:text-sm font-semibold"
          >
            <span>{teacherGoogleWarning}</span>
            <button
              type="button"
              onClick={dismissTeacherGoogleWarning}
              aria-label="Hinweis schließen"
              className="p-1 hover:bg-amber-100 rounded-lg cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {isTeacher && !user && (
          <div className="mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3.5 rounded-2xl bg-emerald-50/85 border border-emerald-200 text-[#0b2545]">
            <div className="text-xs sm:text-sm leading-relaxed">
              <strong className="text-[#0f766e]">Lehrer-Zugang aktiv:</strong>{' '}
              Verbinde jetzt einmalig dein Google-Konto, damit der Admin deinen{' '}
              <strong>Avatar &amp; deine Aktivität</strong> sieht.
            </div>
            <button
              type="button"
              disabled={linkingGoogle}
              onClick={() => void handleLinkGoogle()}
              className="inline-flex items-center justify-center min-h-[40px] px-4 rounded-xl bg-[#0b2545] hover:bg-[#133868] text-white text-xs sm:text-sm font-semibold cursor-pointer shrink-0 whitespace-nowrap disabled:opacity-60"
            >
              {linkingGoogle ? 'Verbinde...' : 'Mit Google verbinden'}
            </button>
          </div>
        )}

        {actionError && (
          <div
            role="alert"
            className="mb-5 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-semibold space-y-2"
          >
            <div className="flex items-center justify-between gap-3">
              <span>{actionError}</span>
              <button
                type="button"
                onClick={() => {
                  setActionError(null);
                  setUnauthorizedDomainHost(null);
                }}
                aria-label="Fehlermeldung schließen"
                className="p-1 hover:bg-red-100 rounded-lg cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {unauthorizedDomainHost && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white/90 border border-red-200 px-3 py-2 text-xs font-normal text-slate-700">
                <span>
                  Firebase Console (<strong>{FIREBASE_PROJECT_ID}</strong> →{' '}
                  <em>Authentication → Settings → Authorized domains</em>):{' '}
                  <code className="font-mono text-[#0b2545] select-all">
                    {unauthorizedDomainHost}
                  </code>
                </span>
                <button
                  type="button"
                  onClick={() => void handleCopyDomain()}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 border border-slate-300 text-[11px] font-semibold text-[#0b2545] cursor-pointer shrink-0"
                >
                  {copiedDomain ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-600" />
                      <span>Kopiert</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Domain kopieren</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        )}

        {activeView === 'tests' && (
          <TestsView
            tests={tests}
            loading={testsLoading}
            isAdmin={isAdmin}
            hasCloudAdminAccess={hasCloudAdminAccess}
            canViewClassNotes={hasCloudAdminAccess}
            ownedTeacherSubjects={ownedTeacherSubjects}
            isGoogleAuthenticated={isGoogleAuthenticated}
            teacherEmail={user?.email || teacherSession?.email || ''}
            ownNotes={ownNotes}
            classNotes={classNotes}
            notesLoading={notesLoading}
            onCreateNote={handleCreateMitschrift}
            onOpenNote={(note, ro) => void handleOpenMitschrift(note, ro)}
            onDeleteNote={(id) => void handleDeleteMitschrift(id)}
            onOpenAdminUpload={() => setActiveView('upload')}
            onConnectTeacherGoogle={linkGoogleToActiveTeacherSession}
            onMaterialsChanged={loadPublicMaterials}
            sharedMaterials={publicMaterials}
            onSelectTest={handleSelectTest}
            onOpenUnterricht={(deckId) => {
              setSelectedUnterrichtDeckId(deckId);
              setActiveView('unterricht');
            }}
            onLaunchGame={handleLaunchGame}
            onLaunchSnake={() => {
              setSnakeAutoStart(false);
              setSnakeOpen(true);
            }}
          />
        )}

        {activeView === 'unterricht' && (
          <UnterrichtView
            tests={tests}
            sharedMaterials={publicMaterials}
            initialDeckId={selectedUnterrichtDeckId}
            isTeacherOrAdmin={isAdmin || isTeacher}
            authorUid={
              user?.uid ||
              (isTeacher && teacherSession
                ? `teacher_${teacherSession.subject}`
                : 'early_access_guest')
            }
            authorName={profile?.username || teacherSession?.teacherName || 'Teilnehmer'}
            ownedTeacherSubjects={ownedTeacherSubjects}
            onOpenTestsView={() => setActiveView('tests')}
          />
        )}

        {activeView === 'chat' && (
          <ChatView
            userUid={user?.uid || null}
            profile={profile}
            isAdmin={hasCloudAdminAccess}
            isEarlyAccess={isEarlyAccess}
            onRequestLogin={logout}
          />
        )}

        {activeView === 'donate' && (
          <DonateView
            ownDonations={ownDonations}
            isEarlyAccess={isEarlyAccess}
            isTeacherSession={isTeacher && !user}
            onRequestLogin={logout}
            onLinkGoogle={loginWithGoogle}
            onSubmitDonation={handleSubmitDonation}
            onDeleteOwnDonation={handleDeleteDonation}
            onOpenLightbox={setLightboxSrc}
          />
        )}

        {activeView === 'profile' && (
          <ProfileView
            profile={profile}
            email={user?.email || teacherSession?.email || 'Early-Access (ohne Account)'}
            isAdmin={isAdmin}
            isCloudAdmin={hasCloudAdminAccess}
            isTeacher={isTeacher}
            teacherSubject={teacherSession?.subject || null}
            linkedGoogleEmail={user?.email || null}
            isEarlyAccess={isEarlyAccess}
            isTeacherSession={isTeacher && !user}
            onRequestLogin={logout}
            onLinkGoogle={loginWithGoogle}
            onActivateTeacher={
              user && !isTeacher && !hasCloudAdminAccess
                ? async (subject, password) => {
                    const nextDir = await activateTeacherForSignedInUser({
                      subject,
                      password,
                    });
                    setTeacherDirectory(nextDir);
                  }
                : undefined
            }
            onSaveProfile={handleSaveOwnProfile}
          />
        )}

        {activeView === 'inbox' && hasCloudAdminAccess && user && (
          <InboxView
            donations={donations}
            loading={donationsLoading}
            selectedSenderFilter={inboxSenderFilter}
            onClearSenderFilter={() => setInboxSenderFilter(null)}
            onOpenUploadHub={() => setActiveView('upload')}
            onRefresh={loadDonations}
            onToggleStatus={handleToggleDonationStatus}
            onDeleteDonation={handleDeleteDonation}
            onOpenLightbox={setLightboxSrc}
          />
        )}

        {activeView === 'inbox' && isAdmin && !hasCloudAdminAccess && (
          user ? (
            <section className="bg-white rounded-3xl p-6 sm:p-8 border border-[#d8e6df] shadow-sm max-w-2xl mx-auto text-center space-y-4">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-[#16a34a]">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h2 className="font-display text-xl font-bold text-[#0b2545]">
                Google-Konto verbunden ({user.email})
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Dein Profil, dein <strong>Avatar</strong> und deine <strong>Aktivität</strong> sind jetzt für den Admin sichtbar! Unter{' '}
                <strong>Mein Profil</strong> kannst du deinen Charakter anpassen und unter <strong>MP3 &amp; Upload</strong> Materialien hochladen. Für den Vollzugriff auf alle Schüler-Einsendungen kann dir der Admin zusätzlich Cloud-Admin-Rechte freischalten.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setActiveView('profile')}
                  className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-xl bg-[#0b2545] hover:bg-[#133868] text-white text-sm font-semibold cursor-pointer"
                >
                  Profil &amp; Avatar anpassen
                </button>
                <button
                  type="button"
                  onClick={() => setActiveView('upload')}
                  className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-xl border border-[#d8e6df] bg-[#f4f7f6] hover:border-[#0d9488] text-[#0b2545] text-sm font-semibold cursor-pointer"
                >
                  Direkt zu MP3 &amp; Upload
                </button>
              </div>
            </section>
          ) : (
            <section className="bg-white rounded-3xl p-6 sm:p-8 border border-[#d8e6df] shadow-sm max-w-2xl mx-auto text-center space-y-4">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-[#0d9488]">
                <Inbox className="w-7 h-7" />
              </div>
              <h2 className="font-display text-xl font-bold text-[#0b2545]">
                Google-Konto für Avatar &amp; Cloud verknüpfen
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Dein Lehrer-Zugang (<strong>{teacherSession?.email}</strong>) hat bereits volle Server-Rechte für{' '}
                <strong>MP3 &amp; Upload</strong>. Verbinde einmalig dein Google-Konto, damit dein Avatar &amp; deine Aktivität für den Admin sichtbar werden.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <button
                  type="button"
                  disabled={linkingGoogle}
                  onClick={() => void handleLinkGoogle()}
                  className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-xl bg-[#0b2545] hover:bg-[#133868] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
                >
                  {linkingGoogle ? 'Verbinde...' : 'Mit Google-Konto verbinden'}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveView('upload')}
                  className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-xl border border-[#d8e6df] bg-[#f4f7f6] hover:border-[#0d9488] text-[#0b2545] text-sm font-semibold cursor-pointer"
                >
                  Direkt zu MP3 &amp; Upload
                </button>
              </div>
            </section>
          )
        )}

        {activeView === 'upload' && isAdmin && (user || isTeacher) && (
          <AdminMediaHubView
            tests={tests}
            isFullAdmin={hasCloudAdminAccess}
            ownedTeacherSubjects={ownedTeacherSubjects}
            onMaterialsChanged={loadPublicMaterials}
          />
        )}

        {activeView === 'users' && hasCloudAdminAccess && user && (
          <UsersAdminView
            users={adminUsers}
            loading={usersLoading}
            activityLogs={activityLogs}
            logsLoading={logsLoading}
            donations={donations}
            studentNotes={classNotes}
            teacherDirectory={teacherDirectory}
            currentUid={user.uid}
            onRefresh={async () => {
              await Promise.all([
                loadAdminUsers(),
                loadDonations(),
                loadStudentNotes(),
                fetchTeacherDirectory().then(setTeacherDirectory).catch(() => {}),
              ]);
            }}
            onOpenInbox={() => {
              setInboxSenderFilter(null);
              setActiveView('inbox');
            }}
            onOpenUserDonations={(senderUid, senderName) => {
              setInboxSenderFilter({ uid: senderUid, name: senderName });
              setActiveView('inbox');
            }}
            onOpenStudentNote={(note) => void handleOpenMitschrift(note, true)}
            onSaveUser={handleAdminSaveUser}
            onModerateUser={handleAdminModerateUser}
          />
        )}

        {activeView === 'users' && isAdmin && !hasCloudAdminAccess && (
          user ? (
            <section className="bg-white rounded-3xl p-6 sm:p-8 border border-[#d8e6df] shadow-sm max-w-2xl mx-auto text-center space-y-4">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-[#16a34a]">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h2 className="font-display text-xl font-bold text-[#0b2545]">
                Google-Konto verbunden ({user.email})
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Dein Avatar und deine Aktivität sind für den Haupt-Admin in{' '}
                <strong>Accounts &amp; Log</strong> jetzt sichtbar. Um selbst alle Klassen-Accounts und das Aktivitätsprotokoll einzusehen, kann dir der Haupt-Admin dort zusätzlich Cloud-Admin-Rechte aktivieren.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setActiveView('profile')}
                  className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-xl bg-[#0b2545] hover:bg-[#133868] text-white text-sm font-semibold cursor-pointer"
                >
                  Mein Profil &amp; Avatar
                </button>
                <button
                  type="button"
                  onClick={() => setActiveView('upload')}
                  className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-xl border border-[#d8e6df] bg-[#f4f7f6] hover:border-[#0d9488] text-[#0b2545] text-sm font-semibold cursor-pointer"
                >
                  Direkt zu MP3 &amp; Upload
                </button>
              </div>
            </section>
          ) : (
            <section className="bg-white rounded-3xl p-6 sm:p-8 border border-[#d8e6df] shadow-sm max-w-2xl mx-auto text-center space-y-4">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-[#0d9488]">
                <Users className="w-7 h-7" />
              </div>
              <h2 className="font-display text-xl font-bold text-[#0b2545]">
                Google-Konto für Avatar &amp; Aktivität verbinden
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Dein Lehrer-Zugang (<strong>{teacherSession?.email}</strong>) ermöglicht dir bereits alle Uploads unter{' '}
                <strong>MP3 &amp; Upload</strong>. Verbinde jetzt dein Google-Konto, damit der Admin deinen Avatar und deine Aktivität in der Übersicht sieht.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <button
                  type="button"
                  disabled={linkingGoogle}
                  onClick={() => void handleLinkGoogle()}
                  className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-xl bg-[#0b2545] hover:bg-[#133868] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
                >
                  {linkingGoogle ? 'Verbinde...' : 'Mit Google-Konto verbinden'}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveView('upload')}
                  className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-xl border border-[#d8e6df] bg-[#f4f7f6] hover:border-[#0d9488] text-[#0b2545] text-sm font-semibold cursor-pointer"
                >
                  Direkt zu MP3 &amp; Upload
                </button>
              </div>
            </section>
          )
        )}
      </main>

      <nav
        aria-label="Mobile Schnellnavigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 h-15 bg-white/95 backdrop-blur-md border-t border-[#d8e6df] shadow-[0_-4px_16px_rgba(11,37,69,0.06)]"
      >
        <div
          className={`grid h-full items-center ${
            isAdmin ? 'grid-cols-6' : 'grid-cols-5'
          }`}
        >
          <button
            type="button"
            onClick={() => setActiveView('tests')}
            className={`h-full flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold cursor-pointer ${
              activeView === 'tests' ? 'text-[#0b2545]' : 'text-slate-500'
            }`}
          >
            <BookOpen className="w-5 h-5" />
            <span>Tests</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveView('unterricht')}
            className={`h-full flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold cursor-pointer ${
              activeView === 'unterricht' ? 'text-[#0d9488]' : 'text-slate-500'
            }`}
          >
            <Presentation className="w-5 h-5" />
            <span>Unterricht</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveView('chat')}
            className={`h-full flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold cursor-pointer ${
              activeView === 'chat' ? 'text-[#0d9488]' : 'text-slate-500'
            }`}
          >
            <MessageCircle className="w-5 h-5" />
            <span>Chat</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveView('donate')}
            className={`h-full flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold cursor-pointer ${
              activeView === 'donate' ? 'text-[#0b2545]' : 'text-slate-500'
            }`}
          >
            <Send className="w-5 h-5" />
            <span>Spenden</span>
          </button>

          {isAdmin ? (
            <>
              <button
                type="button"
                onClick={() => {
                  setInboxSenderFilter(null);
                  setActiveView('inbox');
                }}
                className={`relative h-full flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold cursor-pointer ${
                  activeView === 'inbox' ? 'text-[#0d9488]' : 'text-slate-600'
                }`}
              >
                <div className="relative">
                  <Inbox className="w-5 h-5" />
                  {donations.length > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-md bg-[#0d9488] text-white text-[9px] font-extrabold flex items-center justify-center tabular-nums">
                      {donations.length}
                    </span>
                  )}
                </div>
                <span>Eingang</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveView('users')}
                className={`h-full flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold cursor-pointer ${
                  activeView === 'users' ? 'text-[#0d9488]' : 'text-slate-600'
                }`}
              >
                <Users className="w-5 h-5" />
                <span>Accounts</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setActiveView('profile')}
              className={`h-full flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold cursor-pointer ${
                activeView === 'profile' ? 'text-[#0b2545]' : 'text-slate-500'
              }`}
            >
              <UserCheck className="w-5 h-5" />
              <span>Profil</span>
            </button>
          )}
        </div>
      </nav>

      <TestDetailModal
        test={selectedTest}
        allTests={tests}
        sharedMaterials={publicMaterials}
        initialStep={selectedTestStep}
        isAdmin={isAdmin}
        onClose={() => setSelectedTest(null)}
        onLaunchGame={(unitId) => handleLaunchGame(unitId)}
      />

      <BioFlyGameModal
        open={gameOpen}
        tests={tests}
        initialUnitId={gameInitialUnitId}
        onClose={() => {
          setGameOpen(false);
          setGameOpenLeaderboard(false);
        }}
      />

      <SnakeGameModal
        open={snakeOpen}
        tests={tests}
        autoStart={snakeAutoStart}
        onClose={() => {
          setSnakeOpen(false);
          setSnakeAutoStart(false);
        }}
      />

      {lightboxSrc && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/85 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Bildvorschau"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxSrc(null);
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxSrc(null)}
            aria-label="Bildvorschau schließen"
            className="fixed top-4 right-4 w-10 h-10 rounded-full bg-white text-[#0b2545] flex items-center justify-center shadow-lg cursor-pointer hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={lightboxSrc}
            alt="Vergrößerte Mitschrift"
            className="max-w-full max-h-[88vh] rounded-2xl shadow-2xl object-contain bg-white"
          />
        </div>
      )}

      <AiNoticeModal
        open={aiNoticeOpen}
        onClose={() => setAiNoticeOpen(false)}
      />

      {activeMitschrift && (
        <MitschriftStudioModal
          note={activeMitschrift.note}
          initialPages={activeMitschrift.pages}
          tests={tests}
          readOnly={activeMitschrift.readOnly}
          onClose={() => setActiveMitschrift(null)}
          onSaveNote={handleSaveMitschrift}
          onOpenAssistant={(captureFn) => {
            setAssistantCaptureFn(() => captureFn || null);
            setAssistantOpen(true);
          }}
        />
      )}

      <AiAssistantWindow
        open={assistantOpen}
        onClose={() => setAssistantOpen(false)}
        onCaptureContextImage={activeMitschrift ? assistantCaptureFn : null}
      />

      <AnatomieWelcomeModal
        open={
          anatomieWelcomeOpen &&
          isTeacher &&
          teacherSession?.subject === 'anatomie'
        }
        teacherName={teacherSession?.teacherName}
        onClose={() => {
          if (teacherSession?.subject === 'anatomie') {
            safeSetSession(
              `${ANATOMIE_WELCOME_SEEN_PREFIX}${teacherSession.iatMs}`,
              '1'
            );
          }
          setAnatomieWelcomeOpen(false);
        }}
        onOpenTests={() => {
          if (teacherSession?.subject === 'anatomie') {
            safeSetSession(
              `${ANATOMIE_WELCOME_SEEN_PREFIX}${teacherSession.iatMs}`,
              '1'
            );
          }
          setAnatomieWelcomeOpen(false);
          setActiveView('tests');
        }}
        onOpenUpload={() => {
          if (teacherSession?.subject === 'anatomie') {
            safeSetSession(
              `${ANATOMIE_WELCOME_SEEN_PREFIX}${teacherSession.iatMs}`,
              '1'
            );
          }
          setAnatomieWelcomeOpen(false);
          setActiveView('upload');
        }}
      />

      <TourOverlay
        steps={dashboardTourSteps}
        active={tourActive}
        onClose={closeDashboardTour}
        onStepViewChange={(step) => {
          if (step.view) setActiveView(step.view);
        }}
      />

      <OfflineIndicator />
    </div>
  );
}
