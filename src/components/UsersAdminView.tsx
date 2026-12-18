import React, { useMemo, useState } from 'react';
import {
  Activity,
  Ban,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Eye,
  Inbox,
  LogIn,
  PenTool,
  RefreshCw,
  ShieldAlert,
  Timer,
  Users,
} from 'lucide-react';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  GLOW_STYLES,
  SUBJECT_MAP,
  TEACHER_SUBJECT_OPTIONS,
  TITLE_PRESETS,
} from '../constants/subjects';
import type {
  ActivityEventType,
  ActivityLogItem,
  AdminUserEntry,
  DonationItem,
  GlowStyleId,
  ModerationStatus,
  StudentNoteDoc,
  TeacherDirectoryMap,
} from '../types';
import {
  BLUEPRINT_LIMITS,
  formatDurationGerman,
  formatRelativeActivity,
  formatTimeoutRemaining,
} from '../utils/validation';
import { AvatarCanvas } from './AvatarCanvas';

interface UsersAdminViewProps {
  users: AdminUserEntry[];
  loading: boolean;
  activityLogs: ActivityLogItem[];
  logsLoading: boolean;
  donations?: DonationItem[];
  studentNotes?: StudentNoteDoc[];
  teacherDirectory?: TeacherDirectoryMap;
  currentUid: string;
  onRefresh: () => Promise<void>;
  onOpenUserDonations?: (senderUid: string, senderName: string) => void;
  onOpenStudentNote?: (note: StudentNoteDoc) => void;
  onOpenInbox?: () => void;
  onSaveUser: (
    targetUid: string,
    username: string,
    titleText: string,
    titleGlow: GlowStyleId,
    makeAdmin: boolean
  ) => Promise<void>;
  onModerateUser: (
    targetUid: string,
    targetName: string,
    status: ModerationStatus,
    timeoutMinutes: number | null,
    reason: string
  ) => Promise<void>;
}

const EVENT_LABELS: Record<
  ActivityEventType,
  { label: string; badgeClass: string }
> = {
  login: {
    label: 'Anmeldung',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  google_login: {
    label: 'Google-Login',
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
  },
  register: {
    label: 'Registrierung',
    badgeClass: 'bg-teal-50 text-teal-900 border-teal-200',
  },
  logout: {
    label: 'Abmeldung',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
  },
  donation_created: {
    label: 'Mitschrift',
    badgeClass: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  },
  profile_updated: {
    label: 'Profil',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
  },
  admin_timeout: {
    label: 'Timeout',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  admin_ban: {
    label: 'Gebannt',
    badgeClass: 'bg-red-50 text-red-700 border-red-200',
  },
  admin_unban: {
    label: 'Entsperrt',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  admin_role_change: {
    label: 'Admin-Recht',
    badgeClass: 'bg-purple-50 text-purple-800 border-purple-200',
  },
  admin_title_change: {
    label: 'Titel',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
  },
};

function formatDateTime(ms: number | null | undefined): string {
  if (!ms) return 'Noch nie';
  return new Intl.DateTimeFormat('de-DE', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(ms));
}

function UserAdminCard({
  entry,
  currentUid,
  userLogs,
  userDonations,
  userNotes,
  matchedTeacherSubjects,
  onOpenUserDonations,
  onOpenStudentNote,
  onSaveUser,
  onModerateUser,
}: {
  entry: AdminUserEntry;
  currentUid: string;
  userLogs: ActivityLogItem[];
  userDonations: DonationItem[];
  userNotes: StudentNoteDoc[];
  matchedTeacherSubjects: string[];
  onOpenUserDonations?: (senderUid: string, senderName: string) => void;
  onOpenStudentNote?: (note: StudentNoteDoc) => void;
  onSaveUser: UsersAdminViewProps['onSaveUser'];
  onModerateUser: UsersAdminViewProps['onModerateUser'];
}) {
  const [username, setUsername] = useState(entry.profile.username);
  const [titleText, setTitleText] = useState(entry.profile.titleText);
  const [titleGlow, setTitleGlow] = useState<GlowStyleId>(
    entry.profile.titleGlow
  );
  const [makeAdmin, setMakeAdmin] = useState(entry.isAdmin);
  const [reason, setReason] = useState(entry.moderationReason || '');
  const [saving, setSaving] = useState(false);
  const [modBusy, setModBusy] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [showNotes, setShowNotes] = useState(false);

  const isBootstrapped =
    entry.email.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();
  const isSelf = entry.profile.uid === currentUid;
  const canModerate = !isBootstrapped && !isSelf;
  const activity = formatRelativeActivity(entry.lastActiveAtMs);
  const latestLog = userLogs[0] || null;

  const handleSave = async () => {
    setSaving(true);
    setSavedNotice(null);
    try {
      await onSaveUser(
        entry.profile.uid,
        username,
        titleText,
        titleGlow,
        makeAdmin
      );
      setSavedNotice('Gespeichert');
    } finally {
      setSaving(false);
    }
  };

  const handleMod = async (
    status: ModerationStatus,
    minutes: number | null,
    noticeText: string
  ) => {
    setModBusy(true);
    setSavedNotice(null);
    try {
      await onModerateUser(
        entry.profile.uid,
        entry.profile.username,
        status,
        minutes,
        reason
      );
      setSavedNotice(noticeText);
    } finally {
      setModBusy(false);
    }
  };

  return (
    <article className="bg-white rounded-2xl p-4 sm:p-5 border border-[#d8e6df] shadow-xs flex flex-col gap-3.5">
      <div className="flex items-center gap-3.5">
        <AvatarCanvas avatar={entry.profile} className="w-15 h-15 sm:w-16 sm:h-16" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className="font-bold text-[#0b2545] text-base truncate">
              {username || entry.profile.username}
            </span>
            {matchedTeacherSubjects.length > 0 && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-teal-100 text-teal-900 text-[11px] font-bold">
                Lehrer ({matchedTeacherSubjects.join(', ')})
              </span>
            )}
            {entry.moderationStatus === 'banned' && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-red-100 text-red-800 text-[11px] font-bold">
                <Ban className="w-3 h-3" />
                Gebannt
              </span>
            )}
            {entry.moderationStatus === 'timeout' && entry.timeoutUntilMs && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 text-[11px] font-bold">
                <Timer className="w-3 h-3" />
                Timeout · {formatTimeoutRemaining(entry.timeoutUntilMs)}
              </span>
            )}
          </div>
          <div className="mb-1">
            {titleText ? (
              <span className={`player-title ${titleGlow || 'glow-cyber'}`}>
                {titleText}
              </span>
            ) : (
              <span className="text-xs text-slate-400">Kein Titel vergeben</span>
            )}
          </div>
          <div className="text-xs text-slate-500 break-all">
            {entry.isAdmin ? 'Admin · ' : ''}
            {entry.email || entry.profile.uid}
          </div>
        </div>
      </div>

      <div className="bg-[#f4f7f6] border border-[#d8e6df] rounded-xl p-3 text-xs text-slate-600 space-y-2">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#0b2545]">
            <span
              className={`w-2 h-2 rounded-full ${
                activity.isOnline ? 'bg-emerald-500' : 'bg-slate-400'
              }`}
            />
            {activity.label}
          </span>
          <span className="font-semibold text-[#0b2545] tabular-nums">
            {entry.loginCount}× Logins
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 flex-wrap text-slate-500">
          <span className="inline-flex items-center gap-1">
            <LogIn className="w-3.5 h-3.5 text-[#0d9488]" />
            Login: {formatDateTime(entry.lastLoginAtMs)}
          </span>
          <span className="inline-flex items-center gap-1 font-semibold text-[#0b2545] tabular-nums">
            <Clock className="w-3.5 h-3.5 text-[#0d9488]" />
            {formatDurationGerman(entry.totalSeconds)}
          </span>
        </div>

        {latestLog && (
          <div className="pt-1.5 border-t border-[#d8e6df]/80 text-[11px] text-slate-600">
            <span className="font-bold text-[#0b2545]">Letzte Aktion:</span>{' '}
            {latestLog.details}{' '}
            <span className="text-slate-400 tabular-nums">
              ({formatDateTime(latestLog.createdAtMs)})
            </span>
          </div>
        )}

        <div className="pt-1.5 border-t border-[#d8e6df]/80 flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setShowDetails((prev) => !prev)}
            className="inline-flex items-center gap-1 min-h-[38px] px-2.5 rounded-lg bg-white border border-[#d8e6df] text-[#0b2545] text-xs font-bold cursor-pointer hover:bg-emerald-50"
          >
            <Activity className="w-3.5 h-3.5 text-[#0d9488]" />
            <span>Verlauf ({userLogs.length})</span>
            {showDetails ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>

          {onOpenUserDonations && (
            <button
              type="button"
              disabled={userDonations.length === 0}
              onClick={() =>
                onOpenUserDonations(entry.profile.uid, entry.profile.username)
              }
              className="inline-flex items-center gap-1 min-h-[38px] px-2.5 rounded-lg bg-white border border-[#d8e6df] text-[#0b2545] text-xs font-bold cursor-pointer hover:bg-emerald-50 disabled:opacity-50 disabled:cursor-default"
            >
              <Inbox className="w-3.5 h-3.5 text-[#0d9488]" />
              <span>Gesendet ({userDonations.length})</span>
            </button>
          )}

          {onOpenStudentNote && (
            <button
              type="button"
              disabled={userNotes.length === 0}
              onClick={() => setShowNotes((prev) => !prev)}
              className="inline-flex items-center gap-1 min-h-[38px] px-2.5 rounded-lg bg-white border border-[#d8e6df] text-[#0b2545] text-xs font-bold cursor-pointer hover:bg-emerald-50 disabled:opacity-50 disabled:cursor-default"
            >
              <PenTool className="w-3.5 h-3.5 text-[#0d9488]" />
              <span>Mitschriften ({userNotes.length})</span>
              {userNotes.length > 0 &&
                (showNotes ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                ))}
            </button>
          )}
        </div>

        {showDetails && (
          <div className="pt-2 border-t border-[#d8e6df] space-y-1.5 max-h-48 overflow-y-auto">
            {userLogs.length === 0 ? (
              <p className="text-slate-400">Noch keine Aktionen gespeichert.</p>
            ) : (
              userLogs.slice(0, 6).map((log) => (
                <div
                  key={log.id}
                  className="bg-white rounded-lg px-2.5 py-1.5 border border-[#d8e6df]/70 text-[11px]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#0b2545]">
                      {EVENT_LABELS[log.eventType]?.label || log.eventType}
                    </span>
                    <span className="text-slate-400 tabular-nums">
                      {formatDateTime(log.createdAtMs)}
                    </span>
                  </div>
                  <p className="text-slate-600 mt-0.5 break-words">{log.details}</p>
                </div>
              ))
            )}
          </div>
        )}

        {showNotes && userNotes.length > 0 && (
          <div className="pt-2 border-t border-[#d8e6df] space-y-1.5 max-h-56 overflow-y-auto">
            {userNotes.map((note) => (
              <div
                key={`card-note-${note.id}`}
                className="bg-white rounded-lg px-2.5 py-2 border border-emerald-200 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="text-[10px] font-bold text-[#0d9488]">
                    {SUBJECT_MAP[note.subject]?.label || note.subject} · {note.pageCount}{' '}
                    {note.pageCount === 1 ? 'Seite' : 'Seiten'}
                  </div>
                  <div className="text-xs font-bold text-[#0b2545] truncate">
                    {note.title}
                  </div>
                  <div className="text-[10px] text-slate-400 tabular-nums">
                    {formatDateTime(note.updatedAtMs)}
                  </div>
                </div>
                {onOpenStudentNote && (
                  <button
                    type="button"
                    onClick={() => onOpenStudentNote(note)}
                    className="inline-flex items-center gap-1 min-h-[34px] px-2.5 rounded-lg bg-[#0b2545] hover:bg-[#133868] text-white text-[11px] font-bold cursor-pointer shrink-0"
                  >
                    <Eye className="w-3 h-3" />
                    <span>Ansehen</span>
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#0b2545] mb-1">
          Benutzername ändern
        </label>
        <input
          type="text"
          maxLength={BLUEPRINT_LIMITS.USERNAME_MAX}
          value={username}
          onChange={(e) => {
            setSavedNotice(null);
            setUsername(e.target.value);
          }}
          className="w-full min-h-[42px] px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#0b2545] mb-1">
          Spielertitel
        </label>
        <input
          type="text"
          maxLength={BLUEPRINT_LIMITS.TITLE_TEXT_MAX}
          value={titleText}
          onChange={(e) => {
            setSavedNotice(null);
            setTitleText(e.target.value);
          }}
          placeholder="z.B. Bio-Legende, Spenden-König..."
          className="w-full min-h-[42px] px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white"
        />
        <div className="flex flex-wrap gap-1.5 mt-2">
          {TITLE_PRESETS.map((preset) => (
            <button
              key={preset.text}
              type="button"
              onClick={() => {
                setSavedNotice(null);
                setTitleText(preset.text);
                setTitleGlow(preset.glow);
              }}
              className="min-h-[36px] text-xs font-semibold px-2.5 py-1 rounded-xl border border-[#d8e6df] bg-[#f4f7f6] text-[#0b2545] hover:bg-emerald-50 cursor-pointer"
            >
              {preset.text}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#0b2545] mb-1">
          Leuchteffekt
        </label>
        <select
          value={titleGlow}
          onChange={(e) => {
            setSavedNotice(null);
            setTitleGlow(e.target.value as GlowStyleId);
          }}
          className="w-full min-h-[42px] px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white"
        >
          {GLOW_STYLES.map((g) => (
            <option key={g.id} value={g.id}>
              {g.label}
            </option>
          ))}
        </select>
      </div>

      {canModerate && (
        <label className="flex items-center gap-2.5 min-h-[40px] text-xs font-semibold text-[#0b2545] cursor-pointer">
          <input
            type="checkbox"
            checked={makeAdmin}
            onChange={(e) => {
              setSavedNotice(null);
              setMakeAdmin(e.target.checked);
            }}
            className="w-4 h-4 rounded border-slate-300"
          />
          <span>Admin-Rechte gewähren</span>
        </label>
      )}

      <div className="flex items-center gap-3">
        <button
          type="button"
          disabled={saving || modBusy}
          onClick={handleSave}
          className="flex-1 min-h-[44px] py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#0b2545] via-[#0d9488] to-[#16a34a] text-white font-semibold text-sm cursor-pointer hover:opacity-95 disabled:opacity-60"
        >
          {saving ? 'Speichert...' : 'Speichern'}
        </button>
        {savedNotice && (
          <span className="text-xs font-bold text-emerald-700">{savedNotice}</span>
        )}
      </div>

      {canModerate && (
        <div className="pt-3 border-t border-slate-100 space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#0b2545]">
            <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
            <span>Moderation (Timeout &amp; Sperre)</span>
          </div>
          <input
            type="text"
            maxLength={BLUEPRINT_LIMITS.MODERATION_REASON_MAX}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Begründung (optional, wird dem Nutzer gezeigt)"
            className="w-full min-h-[40px] px-3 py-1.5 border border-slate-300 rounded-xl text-xs bg-white"
          />
          <div className="flex flex-wrap gap-1.5">
            {[
              { label: '15 Min.', mins: 15 },
              { label: '1 Std.', mins: 60 },
              { label: '24 Std.', mins: 60 * 24 },
              { label: '7 Tage', mins: 60 * 24 * 7 },
            ].map((t) => (
              <button
                key={t.label}
                type="button"
                disabled={modBusy}
                onClick={() =>
                  handleMod('timeout', t.mins, `Timeout (${t.label}) aktiv`)
                }
                className="inline-flex items-center gap-1 min-h-[40px] px-2.5 py-1.5 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                <Timer className="w-3 h-3" />
                {t.label}
              </button>
            ))}
            <button
              type="button"
              disabled={modBusy}
              onClick={() => handleMod('banned', null, 'Benutzer gebannt')}
              className="inline-flex items-center gap-1 min-h-[40px] px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
            >
              <Ban className="w-3 h-3" />
              Bannen
            </button>
            {entry.moderationStatus !== 'active' && (
              <button
                type="button"
                disabled={modBusy}
                onClick={() => handleMod('active', null, 'Entsperrt')}
                className="inline-flex items-center gap-1 min-h-[40px] px-3 py-1.5 rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                <CheckCircle2 className="w-3 h-3" />
                Aufheben
              </button>
            )}
          </div>
        </div>
      )}
    </article>
  );
}

export function UsersAdminView({
  users,
  loading,
  activityLogs,
  logsLoading,
  donations = [],
  studentNotes = [],
  teacherDirectory = {},
  currentUid,
  onRefresh,
  onOpenUserDonations,
  onOpenStudentNote,
  onOpenInbox,
  onSaveUser,
  onModerateUser,
}: UsersAdminViewProps) {
  const [subTab, setSubTab] = useState<'users' | 'activity'>('users');
  const [accountSearch, setAccountSearch] = useState('');
  const [accountFilter, setAccountFilter] = useState<'all' | 'teachers'>('all');
  const [logSearch, setLogSearch] = useState('');
  const [eventFilter, setEventFilter] = useState<
    'all' | 'logins' | 'actions' | 'moderation'
  >('all');
  const [refreshing, setRefreshing] = useState(false);

  const teacherSubjectsByEmail = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const opt of TEACHER_SUBJECT_OPTIONS) {
      const boundEmail = teacherDirectory[opt.id]?.email?.trim().toLowerCase();
      if (!boundEmail) continue;
      if (!map.has(boundEmail)) map.set(boundEmail, []);
      map.get(boundEmail)!.push(opt.label);
    }
    return map;
  }, [teacherDirectory]);

  const usersByEmail = useMemo(() => {
    const map = new Map<string, AdminUserEntry>();
    for (const entry of users) {
      const normalized = entry.email.trim().toLowerCase();
      if (!normalized) continue;
      const existing = map.get(normalized);
      if (
        !existing ||
        (entry.lastActiveAtMs ?? entry.lastLoginAtMs ?? 0) >
          (existing.lastActiveAtMs ?? existing.lastLoginAtMs ?? 0)
      ) {
        map.set(normalized, entry);
      }
    }
    return map;
  }, [users]);

  const logsByUid = useMemo(() => {
    const map = new Map<string, ActivityLogItem[]>();
    for (const log of activityLogs) {
      const uid = log.actorUid;
      if (!map.has(uid)) map.set(uid, []);
      map.get(uid)!.push(log);
    }
    return map;
  }, [activityLogs]);

  const donationsByUid = useMemo(() => {
    const map = new Map<string, DonationItem[]>();
    for (const d of donations) {
      if (!map.has(d.senderUid)) map.set(d.senderUid, []);
      map.get(d.senderUid)!.push(d);
    }
    return map;
  }, [donations]);

  const notesByUid = useMemo(() => {
    const map = new Map<string, StudentNoteDoc[]>();
    for (const n of studentNotes) {
      if (!map.has(n.ownerUid)) map.set(n.ownerUid, []);
      map.get(n.ownerUid)!.push(n);
    }
    return map;
  }, [studentNotes]);

  const onlineCount = useMemo(
    () =>
      users.filter((u) => formatRelativeActivity(u.lastActiveAtMs).isOnline).length,
    [users]
  );

  const filteredUsers = useMemo(() => {
    const q = accountSearch.trim().toLowerCase();
    return users.filter((u) => {
      if (accountFilter === 'teachers') {
        const matched = teacherSubjectsByEmail.get(u.email.trim().toLowerCase());
        if (!matched || matched.length === 0) return false;
      }
      if (!q) return true;
      return (
        u.profile.username.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.profile.titleText.toLowerCase().includes(q)
      );
    });
  }, [users, accountSearch, accountFilter, teacherSubjectsByEmail]);

  const filteredLogs = useMemo(() => {
    const q = logSearch.trim().toLowerCase();
    return activityLogs.filter((item) => {
      if (eventFilter === 'logins') {
        if (
          !['login', 'google_login', 'register', 'logout'].includes(
            item.eventType
          )
        ) {
          return false;
        }
      } else if (eventFilter === 'actions') {
        if (!['donation_created', 'profile_updated'].includes(item.eventType)) {
          return false;
        }
      } else if (eventFilter === 'moderation') {
        if (!item.eventType.startsWith('admin_')) {
          return false;
        }
      }

      if (!q) return true;
      return (
        item.actorName.toLowerCase().includes(q) ||
        item.actorEmail.toLowerCase().includes(q) ||
        item.details.toLowerCase().includes(q)
      );
    });
  }, [activityLogs, logSearch, eventFilter]);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await onRefresh();
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <section aria-label="Klassen-Accounts, Aktivität und Moderation">
      <div className="bg-gradient-to-br from-[#0b2545] via-[#0d9488] to-[#16a34a] text-white p-5 sm:p-7 rounded-3xl mb-5 shadow-md flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold mb-1">
            Accounts, Aktivität &amp; Moderation
          </h2>
          <p className="text-xs sm:text-sm text-white/90 max-w-2xl">
            Sieh auf einen Blick, wer online ist, was auf allen Accounts passiert
            und welche Mitschriften eingesendet wurden.
          </p>
        </div>
        <button
          type="button"
          onClick={handleRefresh}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl bg-white text-[#0b2545] font-bold text-sm shadow-sm hover:bg-emerald-50 cursor-pointer shrink-0 self-start sm:self-center disabled:opacity-60"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          <span>Aktualisieren</span>
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 mb-5">
        <button
          type="button"
          onClick={() => setSubTab('users')}
          className="text-left bg-white border border-[#d8e6df] rounded-2xl p-3.5 hover:border-[#0d9488] transition-colors cursor-pointer"
        >
          <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
            Accounts
          </div>
          <div className="text-xl font-extrabold text-[#0b2545] tabular-nums mt-0.5">
            {users.length}
          </div>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('users')}
          className="text-left bg-white border border-[#d8e6df] rounded-2xl p-3.5 hover:border-[#0d9488] transition-colors cursor-pointer"
        >
          <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
            Gerade online
          </div>
          <div className="text-xl font-extrabold text-emerald-700 tabular-nums mt-0.5">
            {onlineCount}
          </div>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('activity')}
          className="text-left bg-white border border-[#d8e6df] rounded-2xl p-3.5 hover:border-[#0d9488] transition-colors cursor-pointer"
        >
          <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
            Aktivitäten
          </div>
          <div className="text-xl font-extrabold text-[#0b2545] tabular-nums mt-0.5">
            {activityLogs.length}
          </div>
        </button>
        <button
          type="button"
          onClick={() => onOpenInbox?.()}
          className="text-left bg-white border border-[#d8e6df] rounded-2xl p-3.5 hover:border-[#0d9488] transition-colors cursor-pointer"
        >
          <div className="text-[11px] font-semibold text-[#0d9488] uppercase tracking-wide">
            Einsendungen →
          </div>
          <div className="text-xl font-extrabold text-[#0b2545] tabular-nums mt-0.5">
            {donations.length}
          </div>
        </button>
      </div>

      <div className="bg-white border border-[#d8e6df] rounded-2xl p-4 sm:p-5 mb-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 mb-3">
          <h3 className="text-sm font-bold text-[#0b2545]">
            Verknüpfte Lehrer-Zugänge &amp; Avatare
          </h3>
          <span className="text-[11px] text-slate-500">
            Zeigt verbundene Google-Konten mit Avatar &amp; Live-Aktivität
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {TEACHER_SUBJECT_OPTIONS.map((opt) => {
            const dirEntry = teacherDirectory[opt.id];
            const matchedUser = dirEntry?.email
              ? usersByEmail.get(dirEntry.email.trim().toLowerCase())
              : undefined;
            const activity = matchedUser
              ? formatRelativeActivity(matchedUser.lastActiveAtMs)
              : null;
            return (
              <div
                key={opt.id}
                className="rounded-xl border border-[#d8e6df] bg-[#f4f7f6]/70 px-3 py-2.5 flex items-center gap-3"
              >
                {matchedUser && (
                  <AvatarCanvas
                    avatar={matchedUser.profile}
                    className="w-10 h-10 shrink-0"
                  />
                )}
                <div className="min-w-0 flex-1 flex flex-col gap-0.5">
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-xs font-bold text-[#0b2545] truncate">
                      {opt.label}
                    </span>
                    {matchedUser && activity && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#0f766e] shrink-0">
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            activity.isOnline ? 'bg-emerald-500' : 'bg-slate-400'
                          }`}
                        />
                        <span>{activity.label}</span>
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-slate-600 break-all">
                    {dirEntry?.email ? (
                      <span className="font-semibold text-[#0f766e]">
                        {matchedUser
                          ? `${matchedUser.profile.username} · ${dirEntry.email}`
                          : dirEntry.email}
                      </span>
                    ) : (
                      <span className="text-slate-400">Noch keine E-Mail verknüpft</span>
                    )}
                  </div>
                  {dirEntry?.email && (
                    <div className="text-[10px] text-slate-500">
                      {matchedUser
                        ? `${matchedUser.loginCount}× Logins · ${formatDurationGerman(
                            matchedUser.totalSeconds
                          )}`
                        : 'Google-Konto noch nicht verbunden'}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:inline-flex gap-2 mb-5 w-full sm:w-auto" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'users'}
          onClick={() => setSubTab('users')}
          className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl text-xs sm:text-sm font-bold border transition-colors cursor-pointer ${
            subTab === 'users'
              ? 'bg-[#0b2545] text-white border-[#0b2545]'
              : 'bg-white text-[#0b2545] border-[#d8e6df] hover:bg-emerald-50'
          }`}
        >
          <Users className="w-4 h-4 shrink-0" />
          <span className="truncate">Accounts ({users.length})</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'activity'}
          onClick={() => setSubTab('activity')}
          className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl text-xs sm:text-sm font-bold border transition-colors cursor-pointer ${
            subTab === 'activity'
              ? 'bg-[#0b2545] text-white border-[#0b2545]'
              : 'bg-white text-[#0b2545] border-[#d8e6df] hover:bg-emerald-50'
          }`}
        >
          <Activity className="w-4 h-4 shrink-0" />
          <span className="truncate">Aktivität ({activityLogs.length})</span>
        </button>
      </div>

      {subTab === 'users' ? (
        loading ? (
          <div className="bg-white border border-[#d8e6df] rounded-2xl p-10 text-center text-slate-500 text-sm">
            Benutzer werden geladen...
          </div>
        ) : users.length === 0 ? (
          <div className="bg-white border-2 border-dashed border-[#d8e6df] rounded-2xl p-10 text-center text-slate-500">
            Noch keine registrierten Accounts.
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="search"
                value={accountSearch}
                onChange={(e) => setAccountSearch(e.target.value)}
                placeholder="Account nach Name, E-Mail oder Titel suchen..."
                className="flex-1 min-h-[44px] px-3.5 py-2 border border-slate-300 rounded-xl text-sm bg-white focus:outline-none focus:border-[#0d9488]"
              />
              <div className="flex gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setAccountFilter('all')}
                  className={`min-h-[44px] px-3.5 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
                    accountFilter === 'all'
                      ? 'bg-[#0b2545] text-white border-[#0b2545]'
                      : 'bg-white text-[#0b2545] border-[#d8e6df] hover:bg-emerald-50'
                  }`}
                >
                  Alle ({users.length})
                </button>
                <button
                  type="button"
                  onClick={() => setAccountFilter('teachers')}
                  className={`min-h-[44px] px-3.5 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
                    accountFilter === 'teachers'
                      ? 'bg-[#0d9488] text-white border-[#0d9488]'
                      : 'bg-white text-[#0b2545] border-[#d8e6df] hover:bg-emerald-50'
                  }`}
                >
                  Lehrkräfte
                </button>
              </div>
            </div>
            {filteredUsers.length === 0 ? (
              <div className="bg-white border-2 border-dashed border-[#d8e6df] rounded-2xl p-8 text-center text-slate-500 text-sm">
                Kein Account passend zu „{accountSearch}“ gefunden.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                {filteredUsers.map((entry) => (
                  <UserAdminCard
                    key={entry.profile.uid}
                    entry={entry}
                    currentUid={currentUid}
                    userLogs={logsByUid.get(entry.profile.uid) || []}
                    userDonations={donationsByUid.get(entry.profile.uid) || []}
                    userNotes={notesByUid.get(entry.profile.uid) || []}
                    matchedTeacherSubjects={
                      teacherSubjectsByEmail.get(entry.email.trim().toLowerCase()) || []
                    }
                    onOpenUserDonations={onOpenUserDonations}
                    onOpenStudentNote={onOpenStudentNote}
                    onSaveUser={onSaveUser}
                    onModerateUser={onModerateUser}
                  />
                ))}
              </div>
            )}
          </div>
        )
      ) : (
        <div className="bg-white rounded-3xl p-4 sm:p-6 border border-[#d8e6df] shadow-sm">
          <div className="flex flex-col sm:flex-row gap-3 mb-5">
            <input
              type="search"
              value={logSearch}
              onChange={(e) => setLogSearch(e.target.value)}
              placeholder="Nach Benutzer, E-Mail oder Ereignis suchen..."
              className="flex-1 min-h-[44px] px-3.5 py-2 border border-slate-300 rounded-xl text-sm bg-white focus:outline-none focus:border-[#0d9488]"
            />
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'all', label: 'Alle' },
                  { id: 'logins', label: 'Logins' },
                  { id: 'actions', label: 'Aktionen' },
                  { id: 'moderation', label: 'Moderation' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setEventFilter(f.id)}
                  className={`min-h-[40px] px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
                    eventFilter === f.id
                      ? 'bg-[#0b2545] text-white border-[#0b2545]'
                      : 'bg-[#f4f7f6] text-[#0b2545] border-[#d8e6df] hover:bg-emerald-50'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {logsLoading ? (
            <div className="py-10 text-center text-slate-500 text-sm">
              Aktivitäten werden geladen...
            </div>
          ) : filteredLogs.length === 0 ? (
            <div className="py-10 text-center text-slate-500 text-sm border-2 border-dashed border-[#d8e6df] rounded-2xl">
              Noch keine passenden Aktivitäten protokolliert.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredLogs.map((log) => {
                const badge = EVENT_LABELS[log.eventType] || {
                  label: log.eventType,
                  badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
                };
                return (
                  <div
                    key={log.id}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-0.5">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-md border text-[11px] font-bold ${badge.badgeClass}`}
                        >
                          {badge.label}
                        </span>
                        <span className="font-bold text-sm text-[#0b2545]">
                          {log.actorName}
                        </span>
                        {log.actorEmail && (
                          <span className="text-xs text-slate-500 break-all">
                            ({log.actorEmail})
                          </span>
                        )}
                      </div>
                      <p className="text-xs sm:text-sm text-slate-600 break-words">
                        {log.details}
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-slate-400 tabular-nums shrink-0">
                      {formatDateTime(log.createdAtMs)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
