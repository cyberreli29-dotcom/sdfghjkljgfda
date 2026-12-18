import React, { useMemo, useState } from 'react';
import { CheckCircle2, RefreshCw, RotateCcw, Trash2, Upload, X } from 'lucide-react';
import { SUBJECTS, SUBJECT_MAP } from '../constants/subjects';
import type { DonationItem, SubjectId } from '../types';
import { filterDonationsBySubject } from '../utils/validation';
import { MascotAvatar } from './MascotAvatar';

interface InboxViewProps {
  donations: DonationItem[];
  loading: boolean;
  selectedSenderFilter?: { uid: string; name: string } | null;
  onClearSenderFilter?: () => void;
  onOpenUploadHub?: () => void;
  onRefresh?: () => Promise<void>;
  onToggleStatus?: (id: string, nextStatus: 'open' | 'done') => Promise<void>;
  onDeleteDonation: (id: string) => Promise<void>;
  onOpenLightbox: (src: string) => void;
}

function getCreatedAtMs(ts: unknown): number {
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

function formatSubmissionDate(ts: unknown): string {
  const ms = getCreatedAtMs(ts);
  if (!ms) return '';
  return new Intl.DateTimeFormat('de-DE', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(ms));
}

export function InboxView({
  donations,
  loading,
  selectedSenderFilter = null,
  onClearSenderFilter,
  onOpenUploadHub,
  onRefresh,
  onToggleStatus,
  onDeleteDonation,
  onOpenLightbox,
}: InboxViewProps) {
  const [selectedSubject, setSelectedSubject] = useState<SubjectId | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'open' | 'done'>('all');
  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const bySubject = filterDonationsBySubject(donations, selectedSubject);
    return bySubject.filter((item) => {
      if (selectedSenderFilter && item.senderUid !== selectedSenderFilter.uid) {
        return false;
      }
      if (statusFilter !== 'all' && item.status !== statusFilter) {
        return false;
      }
      return true;
    });
  }, [donations, selectedSubject, selectedSenderFilter, statusFilter]);

  const openCount = useMemo(
    () => donations.filter((d) => d.status === 'open').length,
    [donations]
  );

  const handleRefresh = async () => {
    if (!onRefresh || refreshing) return;
    setRefreshing(true);
    try {
      await onRefresh();
    } finally {
      setRefreshing(false);
    }
  };

  const handleToggle = async (item: DonationItem) => {
    if (!onToggleStatus || busyId) return;
    setBusyId(item.id);
    try {
      await onToggleStatus(item.id, item.status === 'open' ? 'done' : 'open');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (busyId) return;
    setBusyId(id);
    try {
      await onDeleteDonation(id);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section aria-label="Eingegangene Spenden">
      <div className="bg-gradient-to-br from-[#0b2545] via-[#0d9488] to-[#16a34a] text-white p-5 sm:p-7 rounded-3xl mb-5 shadow-md flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold mb-1">
            Eingegangene Einsendungen ({donations.length})
          </h2>
          <p className="text-xs sm:text-sm text-white/90 max-w-2xl">
            Hier siehst du alle Fotos und Mitschriften, die deine Klasse
            hochgeladen hat ({openCount} offen). Tippe auf ein Foto zum Vergrößern.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0 self-start sm:self-center">
          {onOpenUploadHub && (
            <button
              type="button"
              onClick={onOpenUploadHub}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl bg-[#0b2545] hover:bg-[#133868] text-white font-bold text-sm shadow-sm cursor-pointer"
            >
              <Upload className="w-4 h-4 text-emerald-300" />
              <span>MP3 &amp; Upload-Center</span>
            </button>
          )}
          {onRefresh && (
            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshing}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl bg-white text-[#0b2545] font-bold text-sm shadow-sm hover:bg-emerald-50 cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              <span>Aktualisieren</span>
            </button>
          )}
        </div>
      </div>

      {selectedSenderFilter && (
        <div className="mb-4 flex items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-sm">
          <span className="font-semibold text-[#0b2545]">
            Einsendungen von{' '}
            <strong className="text-[#0d9488]">{selectedSenderFilter.name}</strong>
          </span>
          {onClearSenderFilter && (
            <button
              type="button"
              onClick={onClearSenderFilter}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-xl bg-white border border-emerald-200 text-xs font-bold text-[#0b2545] hover:bg-emerald-100 cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
              <span>Alle Accounts</span>
            </button>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 mb-3">
        {(
          [
            { id: 'all', label: `Alle (${donations.length})` },
            { id: 'open', label: `Offen (${openCount})` },
            { id: 'done', label: `Erledigt (${donations.length - openCount})` },
          ] as const
        ).map((st) => (
          <button
            key={st.id}
            type="button"
            onClick={() => setStatusFilter(st.id)}
            className={`min-h-[44px] px-3.5 rounded-xl text-xs sm:text-sm font-bold border transition-colors cursor-pointer whitespace-nowrap ${
              statusFilter === st.id
                ? 'bg-[#0b2545] text-white border-[#0b2545]'
                : 'bg-white text-slate-600 border-[#d8e6df] hover:text-[#0b2545]'
            }`}
          >
            {st.label}
          </button>
        ))}
      </div>

      <div
        className="flex items-center gap-2 mb-5 overflow-x-auto no-scrollbar sm:flex-wrap pb-1 -mx-4 px-4 sm:mx-0 sm:px-0"
        role="group"
        aria-label="Spenden nach Fach filtern"
      >
        <button
          type="button"
          onClick={() => setSelectedSubject('all')}
          className={`min-h-[44px] px-3.5 rounded-xl text-xs sm:text-sm font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            selectedSubject === 'all'
              ? 'bg-[#0d9488] text-white border-transparent'
              : 'bg-white text-slate-600 border-[#d8e6df] hover:text-[#0b2545]'
          }`}
        >
          Alle Fächer
        </button>
        {SUBJECTS.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setSelectedSubject(s.id)}
            className={`min-h-[44px] px-3.5 rounded-xl text-xs sm:text-sm font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              selectedSubject === s.id
                ? 'bg-[#0d9488] text-white border-transparent'
                : 'bg-white text-slate-600 border-[#d8e6df] hover:text-[#0b2545]'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="bg-white border border-[#d8e6df] rounded-2xl p-10 text-center text-slate-500 text-sm">
          Einsendungen werden geladen...
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white border-2 border-dashed border-[#d8e6df] rounded-2xl p-10 text-center">
          <div className="w-20 h-24 mx-auto mb-3 flex items-center justify-center drop-shadow-[0_8px_14px_rgba(11,37,69,0.16)] animate-mascot-float">
            <MascotAvatar mood="neutral" className="w-full h-full" />
          </div>
          <h3 className="text-lg font-bold text-[#0b2545] mb-1">
            Keine passenden Einsendungen
          </h3>
          <p className="text-sm text-slate-500">
            Sobald Mitschüler Fotos hochladen, erscheinen sie direkt hier.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {filtered.map((item) => {
            const meta = SUBJECT_MAP[item.subject];
            const dateStr = formatSubmissionDate(item.createdAt);
            const isDone = item.status === 'done';
            return (
              <article
                key={item.id}
                className="bg-white rounded-2xl p-4 sm:p-5 border border-[#d8e6df] shadow-xs flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5 flex-wrap">
                    <div className="text-xs font-semibold text-slate-500">
                      <span className="text-[#0d9488] uppercase tracking-wide font-bold">
                        {meta?.label || item.subject}
                      </span>
                      <span className="mx-1.5">·</span>
                      <span>{item.images.length} Foto(s)</span>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-md text-[11px] font-bold border ${
                        isDone
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-amber-50 text-amber-800 border-amber-200'
                      }`}
                    >
                      {isDone ? 'Erledigt' : 'Offen'}
                    </span>
                  </div>
                  <h3 className="font-bold text-[#0b2545] text-base mb-1 break-words">
                    {item.note}
                  </h3>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 flex-wrap">
                    <span>
                      Von: <strong className="text-[#0b2545]">{item.senderName}</strong>
                    </span>
                    {dateStr && <span className="tabular-nums">{dateStr}</span>}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {item.images.map((src, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => onOpenLightbox(src)}
                      aria-label={`Foto ${idx + 1} von ${item.senderName} vergrößern`}
                      className="aspect-square rounded-xl overflow-hidden border border-[#d8e6df] cursor-zoom-in"
                    >
                      <img
                        src={src}
                        alt="Mitschriften"
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>

                <div className="flex items-center justify-end gap-2 flex-wrap pt-1 border-t border-slate-100">
                  {onToggleStatus && (
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => handleToggle(item)}
                      className={`inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-xl border text-xs font-bold cursor-pointer disabled:opacity-50 ${
                        isDone
                          ? 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                          : 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                      }`}
                    >
                      {isDone ? (
                        <>
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Wieder öffnen</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Als erledigt</span>
                        </>
                      )}
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={busyId === item.id}
                    onClick={() => handleDelete(item.id)}
                    className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-xl border border-red-200 bg-red-50 text-red-700 text-xs font-bold cursor-pointer hover:bg-red-100 disabled:opacity-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Löschen</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
