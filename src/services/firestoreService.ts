import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  documentId,
  getDoc,
  getDocs,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { BOOTSTRAPPED_ADMIN_EMAIL } from '../constants/subjects';
import {
  ADMIN_PORTRAIT_ID,
  ANATOMIE_PORTRAIT_ID,
  DEFAULT_AVATAR,
} from '../constants/assets';
import type {
  ActivityEventType,
  ActivityLogItem,
  AdminUserEntry,
  AvatarConfig,
  ChatMessage,
  DonationItem,
  GameLeaderboardCategoryId,
  GameLeaderboardEntry,
  GlowStyleId,
  MitschriftPage,
  ModerationStatus,
  PublicProfile,
  StudentNoteDoc,
  SubjectId,
  TestItem,
  UserPrivate,
  UserSanctionInfo,
} from '../types';
import { clampNoteTitle, clampPagesForStorage } from '../utils/mitschriftStore';
import {
  buildLeaderboardEntryDocId,
  sortLeaderboardEntries,
} from '../game/gameLeaderboard';
import {
  readLocalProgressSnapshot,
  mergeProgressSnapshots,
} from '../utils/progressSync';
import {
  BLUEPRINT_LIMITS,
  deriveDefaultUsername,
  evaluateUserSanction,
  generateChronoChatId,
  sanitizeCompletedItems,
} from '../utils/validation';

function getMillis(ts: unknown): number {
  if (
    ts &&
    typeof ts === 'object' &&
    'toMillis' in ts &&
    typeof (ts as { toMillis: () => number }).toMillis === 'function'
  ) {
    return (ts as { toMillis: () => number }).toMillis();
  }
  return 0;
}

export async function checkIsAdmin(user: User): Promise<boolean> {
  if (!user.emailVerified || auth.currentUser?.uid !== user.uid) {
    return false;
  }
  if (
    user.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()
  ) {
    return true;
  }
  const path = `admins/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch (error) {
    if (!auth.currentUser || auth.currentUser.uid !== user.uid) {
      return false;
    }
    handleFirestoreError(error, OperationType.GET, path);
  }
}

function hasManualCustomAvatarPreference(uid: string): boolean {
  try {
    return (
      typeof window !== 'undefined' &&
      Boolean(window.localStorage?.getItem(`3bt1_admin_avatar_manual_custom_${uid}`))
    );
  } catch {
    return false;
  }
}

export function hasManualAnatomieCustomAvatarPreference(uid: string): boolean {
  try {
    return (
      typeof window !== 'undefined' &&
      Boolean(window.localStorage?.getItem(`3bt1_anatomie_avatar_manual_custom_${uid}`))
    );
  } catch {
    return false;
  }
}

export function setManualAnatomieCustomAvatarPreference(
  uid: string,
  manual: boolean
): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    const key = `3bt1_anatomie_avatar_manual_custom_${uid}`;
    if (manual) {
      window.localStorage.setItem(key, '1');
    } else {
      window.localStorage.removeItem(key);
    }
  } catch {
    // ignore storage errors
  }
}

function areCompletedItemsEqual(a?: string[], b?: string[]): boolean {
  const left = Array.isArray(a) ? a : [];
  const right = Array.isArray(b) ? b : [];
  if (left.length !== right.length) return false;
  return left.every((item, idx) => item === right[idx]);
}

export async function ensureUserProfile(
  user: User,
  preferredUsername?: string,
  isAdmin = false
): Promise<{
  profile: PublicProfile;
  sanction: UserSanctionInfo;
  isNewAccount: boolean;
  dashboardTourSeen: boolean;
}> {
  if (!user.emailVerified || auth.currentUser?.uid !== user.uid) {
    throw new Error('Anmeldung wurde beendet.');
  }

  const profileRef = doc(db, 'publicProfiles', user.uid);
  const privateRef = doc(db, 'userPrivate', user.uid);

  let existingProfile: PublicProfile | null = null;
  try {
    const snap = await getDoc(profileRef);
    if (snap.exists()) {
      existingProfile = snap.data() as PublicProfile;
    }
  } catch (error) {
    if (!auth.currentUser || auth.currentUser.uid !== user.uid) {
      throw new Error('Anmeldung wurde beendet.');
    }
    handleFirestoreError(error, OperationType.GET, `publicProfiles/${user.uid}`);
  }

  if (!auth.currentUser || auth.currentUser.uid !== user.uid) {
    throw new Error('Anmeldung wurde beendet.');
  }

  let sanction: UserSanctionInfo = {
    status: 'active',
    timeoutUntilMs: null,
    reason: '',
  };
  let dashboardTourSeen = false;

  try {
    const privSnap = await getDoc(privateRef);
    if (!privSnap.exists()) {
      await setDoc(privateRef, {
        uid: user.uid,
        email: (user.email || 'unknown@example.com').slice(
          0,
          BLUEPRINT_LIMITS.EMAIL_MAX
        ),
        lastLoginAt: serverTimestamp(),
        lastActiveAt: serverTimestamp(),
        loginCount: 0,
        totalSeconds: 0,
        moderationStatus: 'active',
        timeoutUntilMs: 0,
        moderationReason: '',
        dashboardTourSeen: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const privData = privSnap.data() as Partial<UserPrivate>;
      dashboardTourSeen = Boolean(privData.dashboardTourSeen);
      sanction = evaluateUserSanction(
        privData.moderationStatus,
        privData.timeoutUntilMs ?? null,
        privData.moderationReason
      );
    }
  } catch (error) {
    if (!auth.currentUser || auth.currentUser.uid !== user.uid) {
      throw new Error('Anmeldung wurde beendet.');
    }
    handleFirestoreError(error, OperationType.WRITE, `userPrivate/${user.uid}`);
  }

  const localProgress = readLocalProgressSnapshot();

  if (existingProfile) {
    const updates: Record<string, unknown> = {};
    const shouldAssignAdminAvatar =
      isAdmin &&
      existingProfile.avatarPortraitId !== ADMIN_PORTRAIT_ID &&
      existingProfile.avatarPortraitId !== ANATOMIE_PORTRAIT_ID &&
      !hasManualCustomAvatarPreference(user.uid);

    if (shouldAssignAdminAvatar) {
      updates.avatarMode = 'portrait';
      updates.avatarPortraitId = ADMIN_PORTRAIT_ID;
      existingProfile = {
        ...existingProfile,
        avatarMode: 'portrait',
        avatarPortraitId: ADMIN_PORTRAIT_ID,
      };
    }

    const mergedProgress = mergeProgressSnapshots(
      existingProfile.gameBestScore,
      existingProfile.completedItems,
      localProgress
    );
    const currentScore =
      typeof existingProfile.gameBestScore === 'number'
        ? existingProfile.gameBestScore
        : 0;
    const scoreChanged = mergedProgress.gameBestScore !== currentScore;
    const itemsChanged = !areCompletedItemsEqual(
      mergedProgress.completedItems,
      existingProfile.completedItems
    );

    if (scoreChanged || itemsChanged || existingProfile.gameBestScore === undefined) {
      updates.gameBestScore = mergedProgress.gameBestScore;
      updates.completedItems = mergedProgress.completedItems;
      existingProfile = {
        ...existingProfile,
        gameBestScore: mergedProgress.gameBestScore,
        completedItems: mergedProgress.completedItems,
      };
    }

    if (Object.keys(updates).length > 0) {
      try {
        await updateDoc(profileRef, {
          ...updates,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        console.warn('Profil-Abgleich konnte nicht gespeichert werden:', error);
      }
    }

    return {
      profile: existingProfile,
      sanction,
      isNewAccount: false,
      dashboardTourSeen,
    };
  }

  const username = (
    preferredUsername?.trim() || deriveDefaultUsername(user.displayName || user.email)
  ).slice(0, BLUEPRINT_LIMITS.USERNAME_MAX);

  const initialProgress = mergeProgressSnapshots(0, [], localProgress);
  const avatarBase: AvatarConfig = isAdmin
    ? {
        ...DEFAULT_AVATAR,
        avatarMode: 'portrait',
        avatarPortraitId: ADMIN_PORTRAIT_ID,
      }
    : DEFAULT_AVATAR;

  const newProfile: PublicProfile = {
    uid: user.uid,
    username,
    titleText: '',
    titleGlow: '',
    ...avatarBase,
    gameBestScore: initialProgress.gameBestScore,
    completedItems: initialProgress.completedItems,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (!auth.currentUser || auth.currentUser.uid !== user.uid) {
    throw new Error('Anmeldung wurde beendet.');
  }

  try {
    await setDoc(profileRef, newProfile);
  } catch (error) {
    if (!auth.currentUser || auth.currentUser.uid !== user.uid) {
      throw new Error('Anmeldung wurde beendet.');
    }
    handleFirestoreError(error, OperationType.CREATE, `publicProfiles/${user.uid}`);
  }

  return {
    profile: newProfile,
    sanction,
    isNewAccount: true,
    dashboardTourSeen,
  };
}

export async function assignAnatomieTeacherAvatar(
  uid: string,
  isAdmin = false
): Promise<void> {
  if (!auth.currentUser || auth.currentUser.uid !== uid || !auth.currentUser.emailVerified) {
    return;
  }
  const path = `publicProfiles/${uid}`;
  try {
    await updateDoc(doc(db, 'publicProfiles', uid), {
      avatarMode: isAdmin ? 'portrait' : 'custom',
      avatarPortraitId: ANATOMIE_PORTRAIT_ID,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.warn('Anatomie-Avatar konnte nicht gespeichert werden:', error);
  }
}

export async function updateOwnProfile(
  uid: string,
  username: string,
  avatar: AvatarConfig,
  isAdmin = false
): Promise<void> {
  const cleanName = username.trim().slice(0, BLUEPRINT_LIMITS.USERNAME_MAX);
  const useAdminPortrait =
    isAdmin &&
    avatar.avatarMode === 'portrait' &&
    avatar.avatarPortraitId === ADMIN_PORTRAIT_ID;
  const useAnatomiePortrait =
    !useAdminPortrait && avatar.avatarPortraitId === ANATOMIE_PORTRAIT_ID;
  const path = `publicProfiles/${uid}`;
  try {
    await updateDoc(doc(db, 'publicProfiles', uid), {
      username: cleanName,
      avatarMode: useAdminPortrait || (isAdmin && useAnatomiePortrait) ? 'portrait' : 'custom',
      avatarOutfit: avatar.avatarOutfit.slice(0, 32),
      avatarHair: avatar.avatarHair.slice(0, 32),
      avatarEyes: avatar.avatarEyes.slice(0, 32),
      avatarMouth: avatar.avatarMouth.slice(0, 32),
      avatarPortraitId: useAdminPortrait
        ? ADMIN_PORTRAIT_ID
        : useAnatomiePortrait
        ? ANATOMIE_PORTRAIT_ID
        : 'portrait_smile',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function syncPublicProgress(
  uid: string,
  gameBestScore: number,
  completedItems: string[]
): Promise<void> {
  const path = `publicProfiles/${uid}`;
  const safeScore = Math.max(
    0,
    Math.min(1_000_000, Math.floor(Number(gameBestScore) || 0))
  );
  const cleanItems = sanitizeCompletedItems(completedItems);
  try {
    await updateDoc(doc(db, 'publicProfiles', uid), {
      gameBestScore: safeScore,
      completedItems: cleanItems,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchPublicProfileByUid(
  uid: string
): Promise<PublicProfile | null> {
  if (!auth.currentUser || !auth.currentUser.emailVerified) {
    return null;
  }
  const path = `publicProfiles/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'publicProfiles', uid));
    if (!snap.exists()) return null;
    return snap.data() as PublicProfile;
  } catch (error) {
    if (!auth.currentUser || !auth.currentUser.emailVerified) {
      return null;
    }
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchClassTests(): Promise<TestItem[]> {
  const path = 'tests';
  try {
    const q = query(
      collection(db, path),
      where('visibility', '==', 'class'),
      limit(100)
    );
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<TestItem, 'id'>),
    }));
    items.sort((a, b) => getMillis(b.createdAt) - getMillis(a.createdAt));
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchDonations(
  uid: string,
  isAdmin: boolean
): Promise<DonationItem[]> {
  const path = 'donations';
  try {
    const q = isAdmin
      ? query(collection(db, path), limit(100))
      : query(collection(db, path), where('senderUid', '==', uid), limit(50));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<DonationItem, 'id'>),
    }));
    items.sort((a, b) => getMillis(b.createdAt) - getMillis(a.createdAt));
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createDonation(
  senderUid: string,
  senderName: string,
  input: {
    subject: SubjectId;
    note: string;
    images: string[];
  }
): Promise<void> {
  const path = 'donations';
  try {
    await addDoc(collection(db, path), {
      subject: input.subject,
      note: (input.note.trim() || 'Keine Bemerkung').slice(
        0,
        BLUEPRINT_LIMITS.DONATION_NOTE_MAX
      ),
      senderUid,
      senderName: (senderName.trim() || 'Schüler').slice(
        0,
        BLUEPRINT_LIMITS.DONATION_SENDER_MAX
      ),
      status: 'open',
      images: input.images.slice(0, BLUEPRINT_LIMITS.DONATION_MAX_IMAGES),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteDonation(donationId: string): Promise<void> {
  const path = `donations/${donationId}`;
  try {
    await deleteDoc(doc(db, 'donations', donationId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function recordLoginSession(uid: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'userPrivate', uid), {
      lastLoginAt: serverTimestamp(),
      lastActiveAt: serverTimestamp(),
      loginCount: increment(1),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn('Aktivitäts-Login konnte nicht gespeichert werden:', err);
  }
}

export async function recordActiveDuration(
  uid: string,
  deltaSeconds: number
): Promise<void> {
  const rounded = Math.min(Math.max(Math.round(deltaSeconds), 0), 43200);
  if (rounded <= 0) return;
  try {
    await updateDoc(doc(db, 'userPrivate', uid), {
      lastActiveAt: serverTimestamp(),
      totalSeconds: increment(rounded),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn('Nutzungsdauer konnte nicht gespeichert werden:', err);
  }
}

export async function markDashboardTourSeen(uid: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'userPrivate', uid), {
      dashboardTourSeen: true,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn('Tutorial-Status konnte nicht gespeichert werden:', err);
  }
}

export async function logActivity(input: {
  actorUid: string;
  actorName: string;
  actorEmail: string;
  eventType: ActivityEventType;
  details: string;
  targetUid?: string;
}): Promise<void> {
  try {
    await addDoc(collection(db, 'activityLogs'), {
      actorUid: input.actorUid.slice(0, BLUEPRINT_LIMITS.ID_MAX),
      actorName: (input.actorName.trim() || 'Benutzer').slice(0, 64),
      actorEmail: (input.actorEmail.trim() || '').slice(0, BLUEPRINT_LIMITS.EMAIL_MAX),
      eventType: input.eventType,
      details: (input.details.trim() || input.eventType).slice(
        0,
        BLUEPRINT_LIMITS.ACTIVITY_DETAILS_MAX
      ),
      targetUid: (input.targetUid || '').slice(0, BLUEPRINT_LIMITS.ID_MAX),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn('Aktivitätsprotokoll konnte nicht geschrieben werden:', err);
  }
}

export async function fetchActivityLogs(): Promise<ActivityLogItem[]> {
  const path = 'activityLogs';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => {
      const data = d.data() as Omit<ActivityLogItem, 'id' | 'createdAtMs'>;
      return {
        id: d.id,
        ...data,
        createdAtMs: getMillis(data.createdAt),
      };
    });
    items.sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllUsersForAdmin(): Promise<AdminUserEntry[]> {
  try {
    const [profilesSnap, privateSnap, adminsSnap] = await Promise.all([
      getDocs(query(collection(db, 'publicProfiles'), limit(100))),
      getDocs(query(collection(db, 'userPrivate'), limit(100))),
      getDocs(query(collection(db, 'admins'), limit(100))),
    ]);

    const privateByUid = new Map<
      string,
      {
        email: string;
        lastLoginAtMs: number | null;
        lastActiveAtMs: number | null;
        loginCount: number;
        totalSeconds: number;
        moderationStatus: ModerationStatus;
        timeoutUntilMs: number | null;
        moderationReason: string;
      }
    >();
    privateSnap.docs.forEach((d) => {
      const data = d.data() as {
        uid?: string;
        email?: string;
        lastLoginAt?: unknown;
        lastActiveAt?: unknown;
        loginCount?: number;
        totalSeconds?: number;
        moderationStatus?: ModerationStatus;
        timeoutUntilMs?: number;
        moderationReason?: string;
      };
      if (data.uid) {
        const loginMs = getMillis(data.lastLoginAt);
        const activeMs = getMillis(data.lastActiveAt);
        const evaluated = evaluateUserSanction(
          data.moderationStatus,
          data.timeoutUntilMs ?? null,
          data.moderationReason
        );
        privateByUid.set(data.uid, {
          email: data.email || '',
          lastLoginAtMs: loginMs > 0 ? loginMs : null,
          lastActiveAtMs: activeMs > 0 ? activeMs : null,
          loginCount: typeof data.loginCount === 'number' ? data.loginCount : 0,
          totalSeconds: typeof data.totalSeconds === 'number' ? data.totalSeconds : 0,
          moderationStatus: evaluated.status,
          timeoutUntilMs: evaluated.timeoutUntilMs,
          moderationReason: evaluated.reason,
        });
      }
    });

    const adminUids = new Set<string>();
    adminsSnap.docs.forEach((d) => adminUids.add(d.id));

    const entries = profilesSnap.docs.map((d) => {
      const profile = d.data() as PublicProfile;
      const priv = privateByUid.get(profile.uid);
      const email = priv?.email || '';
      const isUserAdmin =
        adminUids.has(profile.uid) ||
        email.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();
      return {
        profile,
        email,
        isAdmin: isUserAdmin,
        lastLoginAtMs: priv?.lastLoginAtMs ?? null,
        lastActiveAtMs: priv?.lastActiveAtMs ?? null,
        loginCount: priv?.loginCount ?? 0,
        totalSeconds: priv?.totalSeconds ?? 0,
        moderationStatus: priv?.moderationStatus ?? 'active',
        timeoutUntilMs: priv?.timeoutUntilMs ?? null,
        moderationReason: priv?.moderationReason ?? '',
      };
    });

    entries.sort(
      (a, b) =>
        (b.lastActiveAtMs ?? b.lastLoginAtMs ?? 0) -
        (a.lastActiveAtMs ?? a.lastLoginAtMs ?? 0)
    );
    return entries;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'publicProfiles');
  }
}

export async function adminUpdateUserProfile(
  targetUid: string,
  username: string,
  titleText: string,
  titleGlow: GlowStyleId
): Promise<void> {
  const cleanName = username.trim().slice(0, BLUEPRINT_LIMITS.USERNAME_MAX);
  const cleanTitle = titleText.trim().slice(0, BLUEPRINT_LIMITS.TITLE_TEXT_MAX);
  const finalGlow: GlowStyleId = cleanTitle ? titleGlow || 'glow-cyber' : '';

  const path = `publicProfiles/${targetUid}`;
  try {
    await updateDoc(doc(db, 'publicProfiles', targetUid), {
      username: cleanName,
      titleText: cleanTitle,
      titleGlow: finalGlow,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminSetRole(
  targetUid: string,
  grantAdmin: boolean,
  actingAdminUid: string
): Promise<void> {
  const path = `admins/${targetUid}`;
  try {
    if (grantAdmin) {
      await setDoc(doc(db, 'admins', targetUid), {
        uid: targetUid,
        grantedBy: actingAdminUid,
        createdAt: serverTimestamp(),
      });
    } else if (targetUid !== actingAdminUid) {
      await deleteDoc(doc(db, 'admins', targetUid));
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function adminModerateUser(
  targetUid: string,
  status: ModerationStatus,
  timeoutMinutes: number | null,
  reason: string
): Promise<void> {
  const timeoutUntilMs =
    status === 'timeout' && timeoutMinutes && timeoutMinutes > 0
      ? Date.now() + Math.round(timeoutMinutes * 60_000)
      : 0;
  const cleanReason = reason.trim().slice(0, BLUEPRINT_LIMITS.MODERATION_REASON_MAX);

  const path = `userPrivate/${targetUid}`;
  try {
    await updateDoc(doc(db, 'userPrivate', targetUid), {
      moderationStatus: status,
      timeoutUntilMs,
      moderationReason: cleanReason,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateDonationStatus(
  donationId: string,
  status: 'open' | 'done'
): Promise<void> {
  const path = `donations/${donationId}`;
  try {
    await updateDoc(doc(db, 'donations', donationId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

function extractFallbackTimestampFromId(id: string): number {
  const match = /^msg_(\d+)_/.exec(id);
  return match ? Number(match[1]) || 0 : 0;
}

export function subscribeClassChat(
  onMessages: (messages: ChatMessage[]) => void,
  onError?: (error: unknown) => void
): () => void {
  const path = 'chatMessages';
  const q = query(
    collection(db, path),
    where('roomId', '==', 'class'),
    orderBy(documentId(), 'desc'),
    limit(60)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: ChatMessage[] = snapshot.docs.map((d) => {
        const data = d.data() as Omit<ChatMessage, 'id' | 'createdAtMs'>;
        const tsMs = getMillis(data.createdAt);
        return {
          id: d.id,
          ...data,
          createdAtMs: tsMs > 0 ? tsMs : extractFallbackTimestampFromId(d.id),
        };
      });
      items.sort((a, b) => {
        const diff = (a.createdAtMs || 0) - (b.createdAtMs || 0);
        return diff !== 0 ? diff : a.id.localeCompare(b.id);
      });
      onMessages(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError?.(wrapped);
      }
    }
  );
}

export async function sendClassChatMessage(input: {
  profile: PublicProfile;
  isAdmin: boolean;
  text: string;
}): Promise<void> {
  const messageId = generateChronoChatId();
  const path = `chatMessages/${messageId}`;
  const cleanText = input.text.trim().slice(0, BLUEPRINT_LIMITS.CHAT_TEXT_MAX);
  const cleanName = (input.profile.username.trim() || 'Schüler').slice(
    0,
    BLUEPRINT_LIMITS.USERNAME_MAX
  );
  const cleanTitle = (input.profile.titleText || '').slice(
    0,
    BLUEPRINT_LIMITS.TITLE_TEXT_MAX
  );

  const useAdminPortrait =
    Boolean(input.isAdmin) &&
    input.profile.avatarMode === 'portrait' &&
    input.profile.avatarPortraitId === ADMIN_PORTRAIT_ID;
  const useAnatomiePortrait =
    !useAdminPortrait && input.profile.avatarPortraitId === ANATOMIE_PORTRAIT_ID;

  try {
    await setDoc(doc(db, 'chatMessages', messageId), {
      roomId: 'class',
      uid: input.profile.uid,
      authorName: cleanName,
      authorTitle: cleanTitle,
      authorTitleGlow: cleanTitle ? input.profile.titleGlow || '' : '',
      authorIsAdmin: Boolean(input.isAdmin),
      avatarMode: useAdminPortrait || (Boolean(input.isAdmin) && useAnatomiePortrait) ? 'portrait' : 'custom',
      avatarOutfit: (input.profile.avatarOutfit || DEFAULT_AVATAR.avatarOutfit).slice(0, 32),
      avatarHair: (input.profile.avatarHair || DEFAULT_AVATAR.avatarHair).slice(0, 32),
      avatarEyes: (input.profile.avatarEyes || DEFAULT_AVATAR.avatarEyes).slice(0, 32),
      avatarMouth: (input.profile.avatarMouth || DEFAULT_AVATAR.avatarMouth).slice(0, 32),
      avatarPortraitId: useAdminPortrait
        ? ADMIN_PORTRAIT_ID
        : useAnatomiePortrait
        ? ANATOMIE_PORTRAIT_ID
        : 'portrait_smile',
      text: cleanText,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteClassChatMessage(messageId: string): Promise<void> {
  const path = `chatMessages/${messageId}`;
  try {
    await deleteDoc(doc(db, 'chatMessages', messageId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchGameLeaderboard(
  categoryId: GameLeaderboardCategoryId
): Promise<GameLeaderboardEntry[]> {
  const path = 'gameLeaderboard';
  try {
    const q = query(
      collection(db, path),
      where('categoryId', '==', categoryId),
      limit(100)
    );
    const snap = await getDocs(q);
    const entries: GameLeaderboardEntry[] = snap.docs.map((d) => {
      const data = d.data() as Omit<GameLeaderboardEntry, 'id' | 'updatedAtMs'>;
      return {
        id: d.id,
        ...data,
        updatedAtMs: getMillis(data.updatedAt) || getMillis(data.createdAt),
      };
    });
    return sortLeaderboardEntries(entries);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function upsertGameLeaderboardEntry(input: {
  profile: PublicProfile;
  isAdmin: boolean;
  categoryId: GameLeaderboardCategoryId;
  bestScore: number;
}): Promise<void> {
  const entryId = buildLeaderboardEntryDocId(input.profile.uid, input.categoryId);
  const path = `gameLeaderboard/${entryId}`;
  const safeScore = Math.max(
    1,
    Math.min(1_000_000, Math.floor(Number(input.bestScore) || 0))
  );

  const cleanName = (input.profile.username.trim() || 'Schüler').slice(
    0,
    BLUEPRINT_LIMITS.USERNAME_MAX
  );
  const cleanTitle = (input.profile.titleText || '').slice(
    0,
    BLUEPRINT_LIMITS.TITLE_TEXT_MAX
  );
  const useAdminPortrait =
    Boolean(input.isAdmin) &&
    input.profile.avatarMode === 'portrait' &&
    input.profile.avatarPortraitId === ADMIN_PORTRAIT_ID;
  const useAnatomiePortrait =
    !useAdminPortrait && input.profile.avatarPortraitId === ANATOMIE_PORTRAIT_ID;

  const docRef = doc(db, 'gameLeaderboard', entryId);

  try {
    const existingSnap = await getDoc(docRef);
    const sharedPayload = {
      bestScore: existingSnap.exists()
        ? Math.max(
            safeScore,
            Math.floor(Number((existingSnap.data() as { bestScore?: number }).bestScore) || 0)
          )
        : safeScore,
      username: cleanName,
      titleText: cleanTitle,
      titleGlow: (cleanTitle ? input.profile.titleGlow || '' : '') as GlowStyleId,
      isAdmin: Boolean(input.isAdmin),
      avatarMode: useAdminPortrait || (Boolean(input.isAdmin) && useAnatomiePortrait) ? 'portrait' : 'custom',
      avatarOutfit: (input.profile.avatarOutfit || DEFAULT_AVATAR.avatarOutfit).slice(0, 32),
      avatarHair: (input.profile.avatarHair || DEFAULT_AVATAR.avatarHair).slice(0, 32),
      avatarEyes: (input.profile.avatarEyes || DEFAULT_AVATAR.avatarEyes).slice(0, 32),
      avatarMouth: (input.profile.avatarMouth || DEFAULT_AVATAR.avatarMouth).slice(0, 32),
      avatarPortraitId: useAdminPortrait
        ? ADMIN_PORTRAIT_ID
        : useAnatomiePortrait
        ? ANATOMIE_PORTRAIT_ID
        : 'portrait_smile',
      updatedAt: serverTimestamp(),
    };

    if (existingSnap.exists()) {
      await updateDoc(docRef, sharedPayload);
    } else {
      await setDoc(docRef, {
        uid: input.profile.uid,
        categoryId: input.categoryId,
        ...sharedPayload,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchOwnStudentNotes(uid: string): Promise<StudentNoteDoc[]> {
  const path = 'studentNotes';
  try {
    const q = query(
      collection(db, path),
      where('ownerUid', '==', uid),
      limit(80)
    );
    const snap = await getDocs(q);
    const items: StudentNoteDoc[] = snap.docs.map((d) => {
      const data = d.data() as Omit<StudentNoteDoc, 'id' | 'updatedAtMs'>;
      return {
        id: d.id,
        ...data,
        updatedAtMs: getMillis(data.updatedAt) || getMillis(data.createdAt),
      };
    });
    items.sort((a, b) => (b.updatedAtMs || 0) - (a.updatedAtMs || 0));
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllStudentNotesForAdmin(): Promise<StudentNoteDoc[]> {
  const path = 'studentNotes';
  try {
    const q = query(collection(db, path), limit(200));
    const snap = await getDocs(q);
    const items: StudentNoteDoc[] = snap.docs.map((d) => {
      const data = d.data() as Omit<StudentNoteDoc, 'id' | 'updatedAtMs'>;
      return {
        id: d.id,
        ...data,
        updatedAtMs: getMillis(data.updatedAt) || getMillis(data.createdAt),
      };
    });
    items.sort((a, b) => (b.updatedAtMs || 0) - (a.updatedAtMs || 0));
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchStudentNotePages(noteId: string): Promise<MitschriftPage[]> {
  const path = `studentNotes/${noteId}/pages`;
  try {
    const q = query(collection(db, path), limit(BLUEPRINT_LIMITS.NOTE_PAGES_MAX));
    const snap = await getDocs(q);
    const pages: MitschriftPage[] = snap.docs.map((d) => {
      const data = d.data() as Partial<MitschriftPage> & { backgroundDataUrl?: string };
      return {
        pageNumber: Number(data.pageNumber) || 1,
        title: String(data.title || 'Seite 1'),
        template: data.template || 'lined',
        aspectRatio: Number(data.aspectRatio) || 1.414,
        backgroundDataUrl:
          typeof data.backgroundDataUrl === 'string' && data.backgroundDataUrl.length > 0
            ? data.backgroundDataUrl
            : null,
        strokes: Array.isArray(data.strokes) ? data.strokes : [],
        textBoxes: Array.isArray(data.textBoxes) ? data.textBoxes : [],
        images: Array.isArray(data.images) ? data.images : [],
      };
    });
    pages.sort((a, b) => a.pageNumber - b.pageNumber);
    return pages;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveStudentNoteWithPages(input: {
  noteId: string;
  ownerUid: string;
  ownerName: string;
  subject: SubjectId;
  title: string;
  pages: MitschriftPage[];
}): Promise<StudentNoteDoc> {
  const notePath = `studentNotes/${input.noteId}`;
  const noteRef = doc(db, 'studentNotes', input.noteId);
  const clampedPages = clampPagesForStorage(input.pages);
  const pageCount = Math.max(1, clampedPages.length);
  const cleanTitle = clampNoteTitle(input.title, 'Mitschrift');
  const cleanOwnerName = (input.ownerName.trim() || 'Schüler').slice(0, 32);

  try {
    const existingSnap = await getDoc(noteRef);
    if (existingSnap.exists()) {
      await updateDoc(noteRef, {
        title: cleanTitle,
        ownerName: cleanOwnerName,
        pageCount,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(noteRef, {
        ownerUid: input.ownerUid,
        ownerName: cleanOwnerName,
        subject: input.subject,
        title: cleanTitle,
        pageCount,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    // Read existing page docs so removed pages are cleaned up properly
    const existingPagesSnap = await getDocs(
      query(collection(db, `${notePath}/pages`), limit(BLUEPRINT_LIMITS.NOTE_PAGES_MAX))
    );
    const desiredIds = new Set(clampedPages.map((p) => `p_${p.pageNumber}`));

    await Promise.all([
      ...clampedPages.map(async (page) => {
        const pageDocId = `p_${page.pageNumber}`;
        const pageRef = doc(db, `${notePath}/pages`, pageDocId);
        const existingPage = existingPagesSnap.docs.find((d) => d.id === pageDocId);
        const pagePayload = {
          pageNumber: page.pageNumber,
          title: page.title,
          template: page.template,
          aspectRatio: page.aspectRatio,
          backgroundDataUrl: page.backgroundDataUrl || '',
          strokes: page.strokes,
          textBoxes: page.textBoxes,
          images: page.images,
          updatedAt: serverTimestamp(),
        };
        if (existingPage) {
          await updateDoc(pageRef, pagePayload);
        } else {
          await setDoc(pageRef, {
            ...pagePayload,
            createdAt: serverTimestamp(),
          });
        }
      }),
      ...existingPagesSnap.docs
        .filter((d) => !desiredIds.has(d.id))
        .map((d) => deleteDoc(d.ref)),
    ]);

    return {
      id: input.noteId,
      ownerUid: input.ownerUid,
      ownerName: cleanOwnerName,
      subject: input.subject,
      title: cleanTitle,
      pageCount,
      updatedAtMs: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, notePath);
  }
}

export async function deleteStudentNote(noteId: string): Promise<void> {
  const notePath = `studentNotes/${noteId}`;
  try {
    const pagesSnap = await getDocs(
      query(collection(db, `${notePath}/pages`), limit(BLUEPRINT_LIMITS.NOTE_PAGES_MAX))
    );
    await Promise.all(pagesSnap.docs.map((d) => deleteDoc(d.ref)));
    await deleteDoc(doc(db, 'studentNotes', noteId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, notePath);
  }
}

