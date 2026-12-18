import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import {
  ADMIN_PORTRAIT_ID,
  ANATOMIE_PORTRAIT_ID,
  DEFAULT_AVATAR,
} from '../constants/assets';
import { auth, googleProvider } from '../firebase';
import {
  assignAnatomieTeacherAvatar,
  checkIsAdmin,
  ensureUserProfile,
  hasManualAnatomieCustomAvatarPreference,
  logActivity,
  markDashboardTourSeen as markDashboardTourSeenInDb,
  recordActiveDuration,
  recordLoginSession,
  syncPublicProgress,
} from '../services/firestoreService';
import type {
  PublicProfile,
  TeacherDirectoryMap,
  TeacherSessionInfo,
  TeacherSubjectId,
  UserSanctionInfo,
} from '../types';
import {
  getAdminBearerToken,
  getStoredTeacherSession,
  getTeacherAuthToken,
  setStoredTeacherSession,
  setTeacherAuthToken,
} from '../utils/adminAuthToken';
import {
  mergeProgressSnapshots,
  readLocalProgressSnapshot,
} from '../utils/progressSync';
import { isGoogleProviderUser } from '../utils/teacherSubjects';

const DEFAULT_SANCTION: UserSanctionInfo = {
  status: 'active',
  timeoutUntilMs: null,
  reason: '',
};

const EARLY_ACCESS_PROFILE: PublicProfile = {
  uid: 'early-access-guest',
  username: 'Early-Access',
  titleText: '',
  titleGlow: '',
  ...DEFAULT_AVATAR,
};

function buildTeacherProfile(session: TeacherSessionInfo): PublicProfile {
  const isAnatomie = session.subject === 'anatomie';
  return {
    uid: session.uid,
    username: session.teacherName.slice(0, 24) || 'Lehrkraft',
    titleText: `Lehrer · ${session.subjectLabel}`.slice(0, 32),
    titleGlow: 'glow-cyber',
    ...DEFAULT_AVATAR,
    avatarMode: 'portrait',
    avatarPortraitId: isAnatomie ? ANATOMIE_PORTRAIT_ID : ADMIN_PORTRAIT_ID,
  };
}

interface TeacherGoogleConnectResult {
  directory: TeacherDirectoryMap;
  serverLinked: boolean;
  googleEmail: string;
  serverWarning?: string;
}

interface AuthContextValue {
  authReady: boolean;
  user: User | null;
  isEarlyAccess: boolean;
  isTeacher: boolean;
  isGoogleAuthenticated: boolean;
  teacherSession: TeacherSessionInfo | null;
  teacherDirectory: TeacherDirectoryMap;
  matchedTeacherSubjects: TeacherSubjectId[];
  teacherGoogleWarning: string | null;
  dismissTeacherGoogleWarning: () => void;
  isVerified: boolean;
  isAdmin: boolean;
  hasCloudAdminAccess: boolean;
  profile: PublicProfile | null;
  sanction: UserSanctionInfo;
  dashboardTourSeen: boolean;
  markDashboardTourSeen: () => void;
  enterEarlyAccess: (passcode: string) => boolean;
  fetchTeacherDirectory: () => Promise<TeacherDirectoryMap>;
  loginAsTeacher: (input: {
    subject: TeacherSubjectId;
    email: string;
    password: string;
    useSiblingEmail?: boolean;
  }) => Promise<TeacherDirectoryMap>;
  connectTeacherWithGoogle: (input: {
    subject: TeacherSubjectId;
    password?: string;
    loginHintEmail?: string;
  }) => Promise<TeacherGoogleConnectResult>;
  linkGoogleToActiveTeacherSession: () => Promise<void>;
  activateTeacherForSignedInUser: (input: {
    subject: TeacherSubjectId;
    password: string;
  }) => Promise<TeacherDirectoryMap>;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (email: string, password: string, username: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  refreshVerificationStatus: () => Promise<boolean>;
  sendResetEmail: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  reloadProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const initialTeacherRef = useRef<TeacherSessionInfo | null>(
    getTeacherAuthToken() ? getStoredTeacherSession() : null
  );
  const initialTeacher = initialTeacherRef.current;

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isEarlyAccess, setIsEarlyAccess] = useState(false);
  const [firebaseIsAdmin, setFirebaseIsAdmin] = useState(false);
  const [teacherSession, setTeacherSession] = useState<TeacherSessionInfo | null>(
    initialTeacher
  );
  const [teacherDirectory, setTeacherDirectory] = useState<TeacherDirectoryMap>({});
  const [matchedTeacherSubjects, setMatchedTeacherSubjects] = useState<TeacherSubjectId[]>(
    initialTeacher ? [initialTeacher.subject] : []
  );
  const [teacherGoogleWarning, setTeacherGoogleWarning] = useState<string | null>(null);
  const [profile, setProfile] = useState<PublicProfile | null>(
    initialTeacher ? buildTeacherProfile(initialTeacher) : null
  );
  const [sanction, setSanction] = useState<UserSanctionInfo>(DEFAULT_SANCTION);
  const [dashboardTourSeen, setDashboardTourSeen] = useState(Boolean(initialTeacher));
  const activeStartRef = useRef<number | null>(null);
  const activeUidRef = useRef<string | null>(null);
  const profileRef = useRef<PublicProfile | null>(profile);
  const registeringRef = useRef(false);
  const teacherConnectingRef = useRef(false);
  const earlyAccessRef = useRef(false);
  const firebaseIsAdminRef = useRef(false);
  const teacherSessionRef = useRef<TeacherSessionInfo | null>(initialTeacher);
  const directoryFetchRef = useRef<Promise<TeacherDirectoryMap> | null>(null);
  const hydratingByUidRef = useRef<Map<string, Promise<void>>>(new Map());

  useEffect(() => {
    profileRef.current = profile;
  }, [profile]);

  useEffect(() => {
    firebaseIsAdminRef.current = firebaseIsAdmin;
  }, [firebaseIsAdmin]);

  const flushActiveDuration = useCallback(async () => {
    const uid = activeUidRef.current;
    const start = activeStartRef.current;
    if (!uid || start === null) return;
    const elapsedSec = Math.round((Date.now() - start) / 1000);
    activeStartRef.current = document.visibilityState === 'visible' ? Date.now() : null;
    if (elapsedSec >= 5) {
      await recordActiveDuration(uid, elapsedSec);
    }
  }, []);

  const hydrateUserData = useCallback(async (firebaseUser: User, preferredName?: string) => {
      if (!firebaseUser.emailVerified) {
        setProfile(teacherSessionRef.current ? buildTeacherProfile(teacherSessionRef.current) : null);
        setFirebaseIsAdmin(false);
        setMatchedTeacherSubjects([]);
        setSanction(DEFAULT_SANCTION);
        setDashboardTourSeen(false);
        return;
      }

      const existingHydration = hydratingByUidRef.current.get(firebaseUser.uid);
      if (existingHydration) {
        await existingHydration;
        return;
      }

      const runHydration = (async () => {
        if (auth.currentUser?.uid !== firebaseUser.uid) return;
        // Ensure Firestore security rules always receive a fresh token with email_verified: true
        const idToken = await firebaseUser.getIdToken(true);
        if (auth.currentUser?.uid !== firebaseUser.uid) return;

        const adminFlag = await checkIsAdmin(firebaseUser);
        if (auth.currentUser?.uid !== firebaseUser.uid) return;
        // Only pass Firestore adminFlag to ensureUserProfile so non-admin teachers
        // never write admin-restricted avatarPortraitId fields that Firestore rules reject.
        const resolvedPreferredName =
          preferredName?.trim() || teacherSessionRef.current?.teacherName || undefined;
        const {
          profile: prof,
          sanction: nextSanction,
          isNewAccount,
          dashboardTourSeen: seenFromDb,
        } = await ensureUserProfile(firebaseUser, resolvedPreferredName, adminFlag);
        if (auth.currentUser?.uid !== firebaseUser.uid) return;

        try {
          const dirRes = await fetch(`/api/teacher/directory?t=${Date.now()}`, {
            cache: 'no-store',
            headers: { Authorization: `Bearer ${idToken}` },
          });
          if (dirRes.ok) {
            const dirJson = (await dirRes.json()) as {
              subjects?: TeacherDirectoryMap;
              matchedSubjects?: TeacherSubjectId[];
            };
            if (dirJson.subjects) setTeacherDirectory(dirJson.subjects);
            if (Array.isArray(dirJson.matchedSubjects)) {
              setMatchedTeacherSubjects(dirJson.matchedSubjects);
            }
          }
        } catch {
          // ignore background teacher directory refresh failures
        }

        let effectiveProfile = prof;
        if (
          teacherSessionRef.current?.subject === 'anatomie' &&
          !adminFlag &&
          !hasManualAnatomieCustomAvatarPreference(firebaseUser.uid) &&
          prof.avatarPortraitId !== ANATOMIE_PORTRAIT_ID
        ) {
          effectiveProfile = {
            ...prof,
            avatarMode: 'custom',
            avatarPortraitId: ANATOMIE_PORTRAIT_ID,
          };
          void assignAnatomieTeacherAvatar(firebaseUser.uid, false);
        }

        const effectiveSanction =
          adminFlag || Boolean(teacherSessionRef.current) ? DEFAULT_SANCTION : nextSanction;
        firebaseIsAdminRef.current = adminFlag;
        setProfile(effectiveProfile);
        setFirebaseIsAdmin(adminFlag);
        setSanction(effectiveSanction);
        setDashboardTourSeen(Boolean(seenFromDb));

        const sessionKey = `3bt1_session_logged_${firebaseUser.uid}`;
        if (!sessionStorage.getItem(sessionKey)) {
          sessionStorage.setItem(sessionKey, '1');
          void recordLoginSession(firebaseUser.uid);

          const usedGoogle = firebaseUser.providerData.some(
            (p) => p.providerId === 'google.com'
          );
          const statusSuffix =
            effectiveSanction.status === 'banned'
              ? ' (Account gebannt)'
              : effectiveSanction.status === 'timeout'
              ? ' (Im Timeout)'
              : '';

          void logActivity({
            actorUid: firebaseUser.uid,
            actorName: prof.username,
            actorEmail: firebaseUser.email || '',
            eventType: isNewAccount
              ? 'register'
              : usedGoogle
              ? 'google_login'
              : 'login',
            details: isNewAccount
              ? `Neu registriert (${usedGoogle ? 'Google' : 'E-Mail'})${statusSuffix}`
              : `${usedGoogle ? 'Mit Google' : 'Per E-Mail'} angemeldet${statusSuffix}`,
          });
        }
      })();

      hydratingByUidRef.current.set(firebaseUser.uid, runHydration);
      try {
        await runHydration;
      } finally {
        if (hydratingByUidRef.current.get(firebaseUser.uid) === runHydration) {
          hydratingByUidRef.current.delete(firebaseUser.uid);
        }
      }
    }, []);

  useEffect(() => {
    const storedToken = getTeacherAuthToken();
    if (!storedToken || !teacherSessionRef.current) return;
    let active = true;
    void fetch(`/api/teacher/directory?t=${Date.now()}`, {
      cache: 'no-store',
      credentials: 'same-origin',
      headers: { Authorization: `Bearer ${storedToken}` },
    })
      .then(async (res) => {
        if (!active) return;
        const ct = (res.headers.get('content-type') || '').toLowerCase();
        if (!res.ok || !ct.includes('application/json')) {
          if (res.status === 401 || res.status === 403) {
            teacherSessionRef.current = null;
            setTeacherAuthToken(null);
            setStoredTeacherSession(null);
            setTeacherSession(null);
            if (!auth.currentUser) {
              setMatchedTeacherSubjects([]);
              setProfile(null);
            }
          }
          return;
        }
        const data = (await res.json()) as {
          subjects?: TeacherDirectoryMap;
          matchedSubjects?: TeacherSubjectId[];
        };
        if (!active) return;
        if (data.subjects) {
          setTeacherDirectory(data.subjects);
        }
        const matched = Array.isArray(data.matchedSubjects) ? data.matchedSubjects : [];
        if (matched.length === 0) {
          teacherSessionRef.current = null;
          setTeacherAuthToken(null);
          setStoredTeacherSession(null);
          setTeacherSession(null);
          if (!auth.currentUser) {
            setMatchedTeacherSubjects([]);
            setProfile(null);
          }
        } else {
          setMatchedTeacherSubjects(matched);
        }
      })
      .catch(() => {
        // Keep stored session cleanly on transient network hiccup
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      if (registeringRef.current || teacherConnectingRef.current) {
        return;
      }
      setUser(firebaseUser);
      if (firebaseUser) {
        earlyAccessRef.current = false;
        setIsEarlyAccess(false);
        if (firebaseUser.emailVerified) {
          activeUidRef.current = firebaseUser.uid;
          activeStartRef.current =
            document.visibilityState === 'visible' ? Date.now() : null;
          try {
            await hydrateUserData(firebaseUser);
          } catch (err) {
            if (auth.currentUser?.uid === firebaseUser.uid) {
              console.error('Fehler beim Laden des Profils:', err);
            }
          }
        } else {
          activeUidRef.current = null;
          activeStartRef.current = null;
          setProfile(teacherSessionRef.current ? buildTeacherProfile(teacherSessionRef.current) : null);
          setFirebaseIsAdmin(false);
          setMatchedTeacherSubjects(
            teacherSessionRef.current ? [teacherSessionRef.current.subject] : []
          );
          setSanction(DEFAULT_SANCTION);
          setDashboardTourSeen(false);
        }
      } else if (!earlyAccessRef.current && !teacherSessionRef.current) {
        activeUidRef.current = null;
        activeStartRef.current = null;
        setProfile(null);
        setFirebaseIsAdmin(false);
        setMatchedTeacherSubjects([]);
        setSanction(DEFAULT_SANCTION);
        setDashboardTourSeen(false);
      }
      setAuthReady(true);
    });
    return unsub;
  }, [hydrateUserData]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        void flushActiveDuration();
      } else if (activeUidRef.current) {
        activeStartRef.current = Date.now();
      }
    };

    const handlePageHide = () => {
      void flushActiveDuration();
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', handlePageHide);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', handlePageHide);
    };
  }, [flushActiveDuration]);

  useEffect(() => {
    const uid = user?.emailVerified && !isEarlyAccess ? user.uid : null;
    if (!uid) return;

    const handleProgressUpdated = () => {
      const current = profileRef.current;
      if (!current || current.uid !== uid) return;
      const local = readLocalProgressSnapshot();
      const merged = mergeProgressSnapshots(
        current.gameBestScore,
        current.completedItems,
        local
      );
      const prevScore = typeof current.gameBestScore === 'number' ? current.gameBestScore : 0;
      const prevItems = Array.isArray(current.completedItems) ? current.completedItems : [];
      const itemsChanged =
        merged.completedItems.length !== prevItems.length ||
        merged.completedItems.some((item, idx) => item !== prevItems[idx]);

      if (merged.gameBestScore === prevScore && !itemsChanged) {
        return;
      }

      setProfile((prev) =>
        prev && prev.uid === uid
          ? {
              ...prev,
              gameBestScore: merged.gameBestScore,
              completedItems: merged.completedItems,
            }
          : prev
      );

      void syncPublicProgress(uid, merged.gameBestScore, merged.completedItems).catch(
        (err) => {
          console.warn('Lernfortschritt konnte nicht synchronisiert werden:', err);
        }
      );
    };

    window.addEventListener('3bt1-progress-updated', handleProgressUpdated);
    return () => {
      window.removeEventListener('3bt1-progress-updated', handleProgressUpdated);
    };
  }, [user, isEarlyAccess]);

  const enterEarlyAccess = useCallback((passcode: string) => {
    if (passcode.trim() !== 'lolk') {
      return false;
    }
    earlyAccessRef.current = true;
    teacherSessionRef.current = null;
    setTeacherAuthToken(null);
    setStoredTeacherSession(null);
    setTeacherSession(null);
    setTeacherGoogleWarning(null);
    activeUidRef.current = null;
    activeStartRef.current = null;
    setIsEarlyAccess(true);
    setFirebaseIsAdmin(false);
    setSanction(DEFAULT_SANCTION);
    setDashboardTourSeen(false);
    setProfile(EARLY_ACCESS_PROFILE);
    return true;
  }, []);

  const fetchTeacherDirectory = useCallback(async (): Promise<TeacherDirectoryMap> => {
    if (directoryFetchRef.current) {
      return directoryFetchRef.current;
    }

    const requestPromise = (async () => {
      try {
        const token = await getAdminBearerToken();
        for (let attempt = 0; attempt < 2; attempt += 1) {
          const controller = new AbortController();
          const timeoutId = window.setTimeout(() => controller.abort(), 8000);
          try {
            const res = await fetch(`/api/teacher/directory?t=${Date.now()}`, {
              cache: 'no-store',
              credentials: 'same-origin',
              redirect: 'manual',
              ...(token ? { headers: { Authorization: `Bearer ${token}` } } : {}),
              signal: controller.signal,
            });
            if (res.type === 'opaqueredirect' || res.status === 401 || res.status === 403) {
              return {};
            }
            const ct = (res.headers.get('content-type') || '').toLowerCase();
            if (res.ok && ct.includes('application/json')) {
              const data = (await res.json()) as {
                subjects?: TeacherDirectoryMap;
                matchedSubjects?: TeacherSubjectId[];
              };
              const nextSubjects = data.subjects || {};
              setTeacherDirectory(nextSubjects);
              if (Array.isArray(data.matchedSubjects)) {
                setMatchedTeacherSubjects(data.matchedSubjects);
              }
              return nextSubjects;
            }
            if (res.status >= 500 || !ct.includes('application/json')) {
              if (attempt === 0) {
                await new Promise((resolve) => window.setTimeout(resolve, 450));
                continue;
              }
            }
            return {};
          } catch {
            if (attempt === 0) {
              await new Promise((resolve) => window.setTimeout(resolve, 450));
              continue;
            }
            return {};
          } finally {
            window.clearTimeout(timeoutId);
          }
        }
        return {};
      } finally {
        directoryFetchRef.current = null;
      }
    })();

    directoryFetchRef.current = requestPromise;
    return requestPromise;
  }, []);

  const loginAsTeacher = useCallback(
    async (input: {
      subject: TeacherSubjectId;
      email: string;
      password: string;
      useSiblingEmail?: boolean;
    }): Promise<TeacherDirectoryMap> => {
      type LoginAttemptResult =
        | {
            kind: 'json';
            ok: boolean;
            status: number;
            data: {
              error?: string;
              token?: string;
              session?: TeacherSessionInfo;
              directory?: TeacherDirectoryMap;
              matchedSubjects?: TeacherSubjectId[];
            };
          }
        | { kind: 'static_html'; status: number }
        | { kind: 'auth_redirect' }
        | {
            kind: 'transient_retryable';
            status?: number;
            reason: 'http_status' | 'timeout' | 'network';
          };

      const probeHealthStatus = async (): Promise<
        'ok' | 'static_html' | 'auth_redirect' | 'unreachable'
      > => {
        const controller = new AbortController();
        const timeoutId = window.setTimeout(() => controller.abort(), 6000);
        try {
          const res = await fetch(`/api/health?t=${Date.now()}`, {
            cache: 'no-store',
            credentials: 'same-origin',
            redirect: 'manual',
            signal: controller.signal,
          });
          if (res.type === 'opaqueredirect' || res.status === 401 || res.status === 403) {
            return 'auth_redirect';
          }
          const ct = (res.headers.get('content-type') || '').toLowerCase();
          if (res.ok && ct.includes('application/json')) {
            return 'ok';
          }
          if ((res.status === 200 || res.status === 404 || res.status === 405) && ct.includes('text/html')) {
            return 'static_html';
          }
          return 'unreachable';
        } catch {
          return 'unreachable';
        } finally {
          window.clearTimeout(timeoutId);
        }
      };

      const attemptServerLogin = async (): Promise<LoginAttemptResult> => {
        const controller = new AbortController();
        const timeoutId = window.setTimeout(() => controller.abort(), 12000);
        try {
          const res = await fetch('/api/teacher/login', {
            method: 'POST',
            cache: 'no-store',
            credentials: 'same-origin',
            redirect: 'manual',
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json',
            },
            body: JSON.stringify({
              subject: input.subject,
              email: input.email,
              password: input.password,
              useSiblingEmail: Boolean(input.useSiblingEmail),
            }),
            signal: controller.signal,
          });
          if (res.type === 'opaqueredirect') {
            return { kind: 'auth_redirect' };
          }
          const ct = (res.headers.get('content-type') || '').toLowerCase();
          if (ct.includes('application/json')) {
            const data = (await res.json()) as {
              error?: string;
              token?: string;
              session?: TeacherSessionInfo;
              directory?: TeacherDirectoryMap;
              matchedSubjects?: TeacherSubjectId[];
            };
            if (res.status >= 502 && res.status <= 504) {
              return { kind: 'transient_retryable', status: res.status, reason: 'http_status' };
            }
            return { kind: 'json', ok: res.ok, status: res.status, data };
          }
          if ((res.status === 401 || res.status === 403) && ct.includes('text/html')) {
            return { kind: 'auth_redirect' };
          }
          if (
            res.status === 405 ||
            ((res.status === 200 || res.status === 404) && ct.includes('text/html'))
          ) {
            return { kind: 'static_html', status: res.status };
          }
          return { kind: 'transient_retryable', status: res.status, reason: 'http_status' };
        } catch (err) {
          const isTimeout = err instanceof DOMException && err.name === 'AbortError';
          return { kind: 'transient_retryable', reason: isTimeout ? 'timeout' : 'network' };
        } finally {
          window.clearTimeout(timeoutId);
        }
      };

      const retryDelaysMs = [500, 1200];
      let outcome = await attemptServerLogin();
      for (let i = 0; i < retryDelaysMs.length && outcome.kind !== 'json'; i += 1) {
        if (outcome.kind === 'auth_redirect') {
          throw new Error(
            'Die Vorschau-Sitzung muss kurz aktualisiert werden – bitte lade die Seite einmal neu (F5) und melde dich danach als Lehrer an.'
          );
        }
        if (outcome.kind === 'static_html') {
          const health = await probeHealthStatus();
          if (health === 'static_html' || outcome.status === 405) {
            throw new Error(
              'Diese statische App-Ansicht hat keinen aktiven Lehrer-Login-Server. Bitte öffne die reguläre App-URL (oder veröffentliche die App neu) oder melde dich per Google/E-Mail an.'
            );
          }
          if (health === 'auth_redirect') {
            throw new Error(
              'Die Vorschau-Sitzung muss kurz aktualisiert werden – bitte lade die Seite einmal neu (F5) und melde dich danach als Lehrer an.'
            );
          }
        }
        await new Promise((resolve) => window.setTimeout(resolve, retryDelaysMs[i]));
        outcome = await attemptServerLogin();
      }

      if (outcome.kind === 'auth_redirect') {
        throw new Error(
          'Die Vorschau-Sitzung muss kurz aktualisiert werden – bitte lade die Seite einmal neu (F5) und melde dich danach als Lehrer an.'
        );
      }

      if (outcome.kind !== 'json') {
        const health = await probeHealthStatus();
        if (health === 'auth_redirect') {
          throw new Error(
            'Die Vorschau-Sitzung muss kurz aktualisiert werden – bitte lade die Seite einmal neu (F5) und melde dich danach als Lehrer an.'
          );
        }
        if (
          health === 'static_html' ||
          (outcome.kind === 'static_html' && (outcome.status === 404 || outcome.status === 405))
        ) {
          throw new Error(
            'Diese statische App-Ansicht hat keinen aktiven Lehrer-Login-Server. Bitte öffne die reguläre App-URL (oder veröffentliche die App neu) oder melde dich per Google/E-Mail an.'
          );
        }
        if (outcome.kind === 'transient_retryable' && outcome.status) {
          throw new Error(
            `Lehrer-Login-Server ist momentan nicht erreichbar (HTTP ${outcome.status}). Bitte kurz warten, Seite neu laden (F5) und erneut versuchen.`
          );
        }
        if (outcome.kind === 'transient_retryable' && outcome.reason === 'timeout') {
          throw new Error(
            'Lehrer-Login-Server antwortet gerade zu langsam (Zeitüberschreitung). Bitte kurz warten und erneut versuchen.'
          );
        }
        if (health === 'ok') {
          throw new Error(
            'Die Lehrer-Anmeldung wurde vom Browser oder Proxy blockiert. Bitte lade die Seite einmal neu (F5) und versuche es erneut.'
          );
        }
        throw new Error(
          'Lehrer-Login-Server ist momentan nicht erreichbar (Netzwerkfehler). Bitte lade die Seite einmal neu (F5) oder melde dich per Google/E-Mail an.'
        );
      }

      const data = outcome.data;
      if (!outcome.ok || !data.token || !data.session) {
        throw new Error(data.error || 'Lehrer-Anmeldung fehlgeschlagen.');
      }

      const verifiedSession = data.session;
      const nextDir: TeacherDirectoryMap = data.directory || {};
      const nextMatched: TeacherSubjectId[] =
        Array.isArray(data.matchedSubjects) && data.matchedSubjects.length > 0
          ? data.matchedSubjects
          : [verifiedSession.subject];

      earlyAccessRef.current = false;
      setIsEarlyAccess(false);
      teacherSessionRef.current = verifiedSession;
      setTeacherAuthToken(data.token);
      setStoredTeacherSession(verifiedSession);
      setTeacherSession(verifiedSession);
      setTeacherDirectory(nextDir);
      setMatchedTeacherSubjects(nextMatched);
      setSanction(DEFAULT_SANCTION);
      setDashboardTourSeen(true);

      const currentFirebaseUser = auth.currentUser;
      if (!currentFirebaseUser?.emailVerified) {
        setProfile(buildTeacherProfile(verifiedSession));
      } else if (
        verifiedSession.subject === 'anatomie' &&
        !firebaseIsAdminRef.current &&
        !hasManualAnatomieCustomAvatarPreference(currentFirebaseUser.uid)
      ) {
        const uid = currentFirebaseUser.uid;
        setProfile((prev) =>
          prev
            ? {
                ...prev,
                avatarMode: 'custom',
                avatarPortraitId: ANATOMIE_PORTRAIT_ID,
              }
            : buildTeacherProfile(verifiedSession)
        );
        void assignAnatomieTeacherAvatar(uid, false);
      }
      return nextDir;
    },
    []
  );

  const dismissTeacherGoogleWarning = useCallback(() => {
    setTeacherGoogleWarning(null);
  }, []);

  const connectTeacherWithGoogle = useCallback(
    async (input: {
      subject: TeacherSubjectId;
      password?: string;
      loginHintEmail?: string;
    }): Promise<TeacherGoogleConnectResult> => {
      earlyAccessRef.current = false;
      setIsEarlyAccess(false);
      setTeacherGoogleWarning(null);
      teacherConnectingRef.current = true;
      try {
        const cleanHint = input.loginHintEmail?.trim().toLowerCase() || '';
        const provider = cleanHint
          ? (() => {
              const p = new GoogleAuthProvider();
              p.setCustomParameters({ login_hint: cleanHint, prompt: 'select_account' });
              return p;
            })()
          : googleProvider;
        const cred = await signInWithPopup(auth, provider);
        const googleEmail = (cred.user.email || '').trim().toLowerCase();

        if (cred.user.emailVerified) {
          activeUidRef.current = cred.user.uid;
          activeStartRef.current =
            document.visibilityState === 'visible' ? Date.now() : null;
          await hydrateUserData(cred.user);
        }

        let directory: TeacherDirectoryMap = {};
        let serverLinked = false;
        let serverWarning: string | undefined;

        const cleanPassword = input.password?.trim() || '';
        if (cleanPassword) {
          try {
            directory = await loginAsTeacher({
              subject: input.subject,
              email: googleEmail,
              password: cleanPassword,
              useSiblingEmail: false,
            });
            serverLinked = true;
          } catch (err) {
            const msg =
              err instanceof Error ? err.message : 'Lehrer-Anmeldung fehlgeschlagen.';
            const isCredentialError =
              msg.includes('Passwort') ||
              msg.includes('stimmt nicht') ||
              msg.includes('Unterrichtsfach') ||
              msg.includes('E-Mail');
            if (isCredentialError) {
              await signOut(auth).catch(() => {});
              activeUidRef.current = null;
              activeStartRef.current = null;
              setProfile(null);
              setUser(null);
              throw err;
            }
            serverWarning = `Google-Konto (${googleEmail || 'aktiv'}) verbunden – dein Avatar und deine Aktivität sind für den Admin sichtbar. ${msg}`;
            setTeacherGoogleWarning(serverWarning);
          }
        }

        setUser(cred.user);
        return {
          directory,
          serverLinked,
          googleEmail,
          serverWarning,
        };
      } finally {
        teacherConnectingRef.current = false;
      }
    },
    [hydrateUserData, loginAsTeacher]
  );

  const linkGoogleToActiveTeacherSession = useCallback(async () => {
    const activeTeacherToken = getTeacherAuthToken();
    const currentTeacher = teacherSessionRef.current;
    if (!activeTeacherToken || !currentTeacher) {
      earlyAccessRef.current = false;
      setIsEarlyAccess(false);
      teacherSessionRef.current = null;
      setTeacherAuthToken(null);
      setStoredTeacherSession(null);
      setTeacherSession(null);
      const cred = await signInWithPopup(auth, googleProvider);
      setUser(cred.user);
      if (cred.user.emailVerified) {
        await hydrateUserData(cred.user);
      }
      return;
    }

    setTeacherGoogleWarning(null);
    teacherConnectingRef.current = true;
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const idToken = await cred.user.getIdToken(true);

      const res = await fetch('/api/teacher/link-google', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${activeTeacherToken}`,
        },
        body: JSON.stringify({
          subject: currentTeacher.subject,
          idToken,
        }),
      });
      const data = (await res.json()) as {
        directory?: TeacherDirectoryMap;
        matchedSubjects?: TeacherSubjectId[];
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || 'Google-Konto konnte nicht verbunden werden.');
      }

      if (data.directory) setTeacherDirectory(data.directory);
      if (Array.isArray(data.matchedSubjects)) {
        setMatchedTeacherSubjects(data.matchedSubjects);
      }
      setUser(cred.user);
      if (cred.user.emailVerified) {
        activeUidRef.current = cred.user.uid;
        activeStartRef.current =
          document.visibilityState === 'visible' ? Date.now() : null;
        await hydrateUserData(cred.user);
      }
    } finally {
      teacherConnectingRef.current = false;
    }
  }, [hydrateUserData]);

  const activateTeacherForSignedInUser = useCallback(
    async (input: {
      subject: TeacherSubjectId;
      password: string;
    }): Promise<TeacherDirectoryMap> => {
      const currentUser = auth.currentUser;
      const email = currentUser?.email?.trim().toLowerCase() || '';
      if (!currentUser || !currentUser.emailVerified || !email) {
        throw new Error('Bitte melde dich zuerst mit einem bestätigten Konto an.');
      }
      return loginAsTeacher({
        subject: input.subject,
        email,
        password: input.password,
        useSiblingEmail: false,
      });
    },
    [loginAsTeacher]
  );

  const markDashboardTourSeen = useCallback(() => {
    setDashboardTourSeen(true);
    const uid = auth.currentUser?.emailVerified ? auth.currentUser.uid : null;
    if (uid) {
      void markDashboardTourSeenInDb(uid);
    }
  }, []);

  const loginWithEmail = useCallback(
    async (email: string, password: string) => {
      earlyAccessRef.current = false;
      teacherSessionRef.current = null;
      setTeacherAuthToken(null);
      setStoredTeacherSession(null);
      setTeacherSession(null);
      setTeacherGoogleWarning(null);
      setIsEarlyAccess(false);
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      if (cred.user.emailVerified) {
        await hydrateUserData(cred.user);
      }
    },
    [hydrateUserData]
  );

  const registerWithEmail = useCallback(
    async (email: string, password: string, username: string) => {
      registeringRef.current = true;
      try {
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        const cleanName = username.trim();
        if (cleanName) {
          await updateProfile(cred.user, { displayName: cleanName });
        }
        await sendEmailVerification(cred.user);
        await signOut(auth);
      } finally {
        registeringRef.current = false;
        setUser(auth.currentUser);
      }
    },
    []
  );

  const loginWithGoogle = useCallback(async () => {
    earlyAccessRef.current = false;
    setIsEarlyAccess(false);
    setTeacherGoogleWarning(null);
    teacherConnectingRef.current = true;
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      if (cred.user.emailVerified) {
        activeUidRef.current = cred.user.uid;
        activeStartRef.current =
          document.visibilityState === 'visible' ? Date.now() : null;
        await hydrateUserData(cred.user);
      }
      setUser(cred.user);
    } finally {
      teacherConnectingRef.current = false;
    }
  }, [hydrateUserData]);

  const resendVerificationEmail = useCallback(async () => {
    if (auth.currentUser && !auth.currentUser.emailVerified) {
      await sendEmailVerification(auth.currentUser);
    }
  }, []);

  const refreshVerificationStatus = useCallback(async () => {
    if (!auth.currentUser) return false;
    await auth.currentUser.reload();
    const updatedUser = auth.currentUser;
    if (updatedUser.emailVerified) {
      await updatedUser.getIdToken(true);
      setUser(updatedUser);
      await hydrateUserData(updatedUser, updatedUser.displayName || undefined);
      return true;
    }
    setUser(updatedUser);
    return false;
  }, [hydrateUserData]);

  const sendResetEmail = useCallback(async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  }, []);

  const logout = useCallback(async () => {
    await flushActiveDuration();
    const currentUser = auth.currentUser;
    if (currentUser?.emailVerified) {
      await logActivity({
        actorUid: currentUser.uid,
        actorName: profileRef.current?.username || currentUser.displayName || 'Benutzer',
        actorEmail: currentUser.email || '',
        eventType: 'logout',
        details: 'Abgemeldet',
      });
    }
    if (activeUidRef.current) {
      sessionStorage.removeItem(`3bt1_session_logged_${activeUidRef.current}`);
    }
    activeUidRef.current = null;
    activeStartRef.current = null;
    earlyAccessRef.current = false;
    teacherSessionRef.current = null;
    setTeacherAuthToken(null);
    setStoredTeacherSession(null);
    setTeacherSession(null);
    setMatchedTeacherSubjects([]);
    setTeacherGoogleWarning(null);
    setIsEarlyAccess(false);
    if (currentUser) {
      await signOut(auth);
    }
    setProfile(null);
    setFirebaseIsAdmin(false);
    setSanction(DEFAULT_SANCTION);
    setDashboardTourSeen(false);
  }, [flushActiveDuration]);

  const reloadProfile = useCallback(async () => {
    if (auth.currentUser && auth.currentUser.emailVerified) {
      await hydrateUserData(auth.currentUser);
    }
  }, [hydrateUserData]);

  const effectiveIsTeacher = Boolean(teacherSession) || matchedTeacherSubjects.length > 0;
  const effectiveIsAdmin = firebaseIsAdmin || effectiveIsTeacher;
  const isGoogleAuthenticated = isGoogleProviderUser(user);

  return (
    <AuthContext.Provider
      value={{
        authReady,
        user,
        isEarlyAccess,
        isTeacher: effectiveIsTeacher,
        isGoogleAuthenticated,
        teacherSession,
        teacherDirectory,
        matchedTeacherSubjects,
        teacherGoogleWarning,
        dismissTeacherGoogleWarning,
        isVerified: Boolean(user?.emailVerified),
        isAdmin: effectiveIsAdmin,
        hasCloudAdminAccess: firebaseIsAdmin,
        profile,
        sanction,
        dashboardTourSeen,
        markDashboardTourSeen,
        enterEarlyAccess,
        fetchTeacherDirectory,
        loginAsTeacher,
        connectTeacherWithGoogle,
        linkGoogleToActiveTeacherSession,
        activateTeacherForSignedInUser,
        loginWithEmail,
        registerWithEmail,
        loginWithGoogle,
        resendVerificationEmail,
        refreshVerificationStatus,
        sendResetEmail,
        logout,
        reloadProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth muss innerhalb eines AuthProvider verwendet werden.');
  }
  return ctx;
}
