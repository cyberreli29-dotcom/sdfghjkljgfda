import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Film,
  FolderUp,
  Headphones,
  Image as ImageIcon,
  Link2,
  Loader2,
  Music,
  Presentation,
  RefreshCw,
  ShieldCheck,
  StickyNote,
  Trash2,
  Upload,
} from 'lucide-react';
import { SUBJECTS, SUBJECT_MAP } from '../constants/subjects';
import type { SubjectId, TeacherSubjectId, TestItem } from '../types';
import {
  canPreviewPowerPointMaterial,
  getHighlightedSubjectIds,
  inferSubjectFromUnitId,
  isPowerPointMaterial,
} from '../utils/teacherSubjects';
import { PowerPointMaterialModal } from './PowerPointMaterialModal';
import {
  deleteUnitAudio,
  saveUnitAudio,
} from '../utils/adminAudioStore';
import {
  createAdminMaterialNote,
  deleteAdminMaterial,
  fetchAdminMaterials,
  fetchAllUnitAudios,
  updateAdminMaterial,
  uploadAdminMaterialFile,
  type AdminMaterialItem,
  type MaterialVisibility,
  type ServerUnitAudioEntry,
} from '../utils/adminMaterialsStore';

interface AdminMediaHubViewProps {
  tests: TestItem[];
  isFullAdmin?: boolean;
  ownedTeacherSubjects?: TeacherSubjectId[];
  onMaterialsChanged?: () => Promise<void> | void;
}

function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function formatIsoDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('de-DE', {
      day: '2-digit',
      month: '2-digit',
      year: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function AdminMediaHubView({
  tests,
  isFullAdmin = false,
  ownedTeacherSubjects = [],
  onMaterialsChanged,
}: AdminMediaHubViewProps) {
  const allowedSubjectIds = useMemo(
    () => Array.from(getHighlightedSubjectIds(ownedTeacherSubjects)),
    [ownedTeacherSubjects]
  );
  const allowedSubjectSet = useMemo(
    () => new Set<SubjectId>(allowedSubjectIds),
    [allowedSubjectIds]
  );
  const isScopedTeacher = !isFullAdmin && allowedSubjectIds.length > 0;
  const scopedSubjectLabels = useMemo(
    () => allowedSubjectIds.map((id) => SUBJECT_MAP[id]?.label || id).join(', '),
    [allowedSubjectIds]
  );

  const unitOptions = useMemo(() => {
    const allUnits = tests.filter((t) => Boolean(t.unit || t.worksheet));
    if (!isScopedTeacher) return allUnits;
    return allUnits.filter((t) => allowedSubjectSet.has(t.subject));
  }, [tests, isScopedTeacher, allowedSubjectSet]);

  // Unit MP3 override state
  const [selectedUnitId, setSelectedUnitId] = useState<string>(
    () => unitOptions[0]?.id || ''
  );
  const [unitAudios, setUnitAudios] = useState<Record<string, ServerUnitAudioEntry>>({});
  const [unitAudioUploading, setUnitAudioUploading] = useState(false);
  const [unitAudioProgress, setUnitAudioProgress] = useState(0);
  const [unitAudioMsg, setUnitAudioMsg] = useState<string | null>(null);
  const [unitAudioErr, setUnitAudioErr] = useState<string | null>(null);
  const [dragAudioOver, setDragAudioOver] = useState(false);
  const unitAudioInputRef = useRef<HTMLInputElement | null>(null);

  // Admin Material Vault state
  const [materials, setMaterials] = useState<AdminMaterialItem[]>([]);
  const [materialsLoading, setMaterialsLoading] = useState(true);
  const [materialTab, setMaterialTab] = useState<'file' | 'note'>('file');
  const [matTitle, setMatTitle] = useState('');
  const [matDescription, setMatDescription] = useState('');
  const [matExternalUrl, setMatExternalUrl] = useState('');
  const [matSubject, setMatSubject] = useState<SubjectId | ''>(() =>
    isScopedTeacher ? allowedSubjectIds[0] || '' : ''
  );
  const [matUnitId, setMatUnitId] = useState<string>('');
  const [matVisibility, setMatVisibility] = useState<MaterialVisibility>('public');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [matBusy, setMatBusy] = useState(false);
  const [matProgress, setMatProgress] = useState(0);
  const [matMsg, setMatMsg] = useState<string | null>(null);
  const [matErr, setMatErr] = useState<string | null>(null);
  const [dragMatOver, setDragMatOver] = useState(false);
  const [busyItemId, setBusyItemId] = useState<string | null>(null);
  const [previewPptxMaterial, setPreviewPptxMaterial] = useState<AdminMaterialItem | null>(
    null
  );
  const materialFileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (unitOptions.length === 0) {
      if (selectedUnitId) setSelectedUnitId('');
      return;
    }
    if (!unitOptions.some((u) => u.id === selectedUnitId)) {
      setSelectedUnitId(unitOptions[0].id);
    }
  }, [unitOptions, selectedUnitId]);

  useEffect(() => {
    if (!isScopedTeacher) return;
    if (!matSubject || !allowedSubjectSet.has(matSubject)) {
      setMatSubject(allowedSubjectIds[0] || '');
      setMatUnitId('');
    }
  }, [isScopedTeacher, allowedSubjectSet, allowedSubjectIds, matSubject]);

  const materialUnitOptions = useMemo(() => {
    if (!matSubject) return unitOptions;
    return unitOptions.filter((u) => u.subject === matSubject);
  }, [unitOptions, matSubject]);

  useEffect(() => {
    if (matUnitId && !materialUnitOptions.some((u) => u.id === matUnitId)) {
      setMatUnitId('');
    }
  }, [materialUnitOptions, matUnitId]);

  const visibleMaterials = useMemo(() => {
    if (!isScopedTeacher) return materials;
    return materials.filter((item) => {
      const effective = item.subject || inferSubjectFromUnitId(item.unitId, tests);
      return Boolean(effective && allowedSubjectSet.has(effective));
    });
  }, [materials, isScopedTeacher, allowedSubjectSet, tests]);

  const loadAll = useCallback(async () => {
    setMaterialsLoading(true);
    try {
      const [audios, adminItems] = await Promise.all([
        fetchAllUnitAudios(),
        fetchAdminMaterials(),
      ]);
      setUnitAudios(audios);
      setMaterials(adminItems);
    } catch (err) {
      setMatErr(
        err instanceof Error ? err.message : 'Admin-Medien konnten nicht geladen werden.'
      );
    } finally {
      setMaterialsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleUnitAudioUpload = async (file: File) => {
    setUnitAudioUploading(true);
    setUnitAudioProgress(0);
    setUnitAudioMsg(null);
    setUnitAudioErr(null);
    try {
      const saved = await saveUnitAudio(selectedUnitId, file, (pct) =>
        setUnitAudioProgress(pct)
      );
      const refreshed = await fetchAllUnitAudios();
      setUnitAudios(refreshed);
      const unitLabel =
        unitOptions.find((u) => u.id === selectedUnitId)?.title || selectedUnitId;
      setUnitAudioMsg(
        saved.storageScope === 'server'
          ? `MP3 „${saved.fileName}“ für „${unitLabel}“ hochgeladen und sofort für alle Schüler freigeschaltet.`
          : `MP3 „${saved.fileName}“ lokal für „${unitLabel}“ gespeichert.`
      );
    } catch (err) {
      setUnitAudioErr(
        err instanceof Error ? err.message : 'MP3-Upload fehlgeschlagen.'
      );
    } finally {
      setUnitAudioUploading(false);
    }
  };

  const handleDeleteUnitAudio = async (unitId: string) => {
    setUnitAudioMsg(null);
    setUnitAudioErr(null);
    try {
      await deleteUnitAudio(unitId);
      const refreshed = await fetchAllUnitAudios();
      setUnitAudios(refreshed);
      setUnitAudioMsg(`Benutzerdefinierte MP3 für ${unitId} entfernt.`);
    } catch (err) {
      setUnitAudioErr(
        err instanceof Error ? err.message : 'Audiodatei konnte nicht entfernt werden.'
      );
    }
  };

  const handleMaterialSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMatMsg(null);
    setMatErr(null);

    const effectiveSubject: SubjectId | null =
      matSubject ||
      (matUnitId ? tests.find((u) => u.id === matUnitId)?.subject || null : null) ||
      (isScopedTeacher ? allowedSubjectIds[0] || null : null);

    if (materialTab === 'file') {
      if (!selectedFile) {
        setMatErr('Bitte wähle zuerst eine Datei aus oder ziehe sie ins Upload-Feld.');
        return;
      }
      setMatBusy(true);
      setMatProgress(0);
      try {
        const created = await uploadAdminMaterialFile(
          {
            file: selectedFile,
            title: matTitle.trim() || selectedFile.name,
            description: matDescription.trim(),
            subject: effectiveSubject,
            unitId: matUnitId || null,
            visibility: matVisibility,
          },
          (pct) => setMatProgress(pct)
        );
        setMaterials((prev) => [created, ...prev]);
        setMatTitle('');
        setMatDescription('');
        setSelectedFile(null);
        setMatMsg(
          created.visibility === 'public'
            ? `„${created.title}“ hochgeladen und unter „Tests & Material“ für alle zugänglich gemacht.`
            : `„${created.title}“ sicher im Material-Tresor abgelegt.`
        );
        await onMaterialsChanged?.();
      } catch (err) {
        setMatErr(
          err instanceof Error ? err.message : 'Datei konnte nicht hochgeladen werden.'
        );
      } finally {
        setMatBusy(false);
      }
      return;
    }

    // Note / Link drop
    if (!matTitle.trim()) {
      setMatErr('Bitte gib einen Titel ein.');
      return;
    }
    if (!matDescription.trim() && !matExternalUrl.trim()) {
      setMatErr('Bitte gib einen Link oder eine Beschreibung ein.');
      return;
    }

    setMatBusy(true);
    try {
      const created = await createAdminMaterialNote({
        title: matTitle.trim(),
        description: matDescription.trim(),
        externalUrl: matExternalUrl.trim(),
        subject: effectiveSubject,
        unitId: matUnitId || null,
        visibility: matVisibility,
      });
      setMaterials((prev) => [created, ...prev]);
      setMatTitle('');
      setMatDescription('');
      setMatExternalUrl('');
      setMatMsg(
        created.visibility === 'public'
          ? `„${created.title}“ gespeichert und für alle zugänglich gemacht.`
          : `„${created.title}“ im Material-Tresor gespeichert.`
      );
      await onMaterialsChanged?.();
    } catch (err) {
      setMatErr(
        err instanceof Error ? err.message : 'Eintrag konnte nicht gespeichert werden.'
      );
    } finally {
      setMatBusy(false);
    }
  };

  const handleToggleVisibility = async (item: AdminMaterialItem) => {
    if (busyItemId) return;
    setBusyItemId(item.id);
    setMatErr(null);
    const nextVis: MaterialVisibility =
      item.visibility === 'public' ? 'admin_only' : 'public';
    try {
      const updated = await updateAdminMaterial(item.id, { visibility: nextVis });
      setMaterials((prev) => prev.map((m) => (m.id === item.id ? updated : m)));
      await onMaterialsChanged?.();
    } catch (err) {
      setMatErr(
        err instanceof Error ? err.message : 'Sichtbarkeit konnte nicht geändert werden.'
      );
    } finally {
      setBusyItemId(null);
    }
  };

  const handleDeleteMaterial = async (id: string) => {
    if (busyItemId) return;
    setBusyItemId(id);
    setMatErr(null);
    try {
      await deleteAdminMaterial(id);
      setMaterials((prev) => prev.filter((m) => m.id !== id));
      await onMaterialsChanged?.();
    } catch (err) {
      setMatErr(
        err instanceof Error ? err.message : 'Eintrag konnte nicht gelöscht werden.'
      );
    } finally {
      setBusyItemId(null);
    }
  };

  const activeUnitAudio = unitAudios[selectedUnitId];

  return (
    <section aria-label="Admin MP3 und Material-Hub" className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-br from-[#0b2545] via-[#0d9488] to-[#16a34a] text-white p-5 sm:p-7 rounded-3xl shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-200 uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4" />
            <span>
              {isScopedTeacher
                ? `Lehrkraft-Upload · ${scopedSubjectLabels}`
                : 'Admin Medien- & Upload-Center'}
            </span>
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-bold">
            {isScopedTeacher
              ? `Unterlagen für ${scopedSubjectLabels} hochladen`
              : 'MP3s, Folien & Materialien direkt hochladen'}
          </h2>
          <p className="text-xs sm:text-sm text-white/90 max-w-2xl leading-relaxed">
            {isScopedTeacher
              ? `Lade hier Unterlagen, Audios, Folien und Hinweise direkt für dein Unterrichtsfach (${scopedSubjectLabels}) hoch.`
              : 'Lade hier MP3-Audiodateien direkt für Lerneinheiten hoch oder lege Dateien, Links und Hinweise ab — wahlweise für alle Schüler sichtbar oder als Admin-Übergabe.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadAll()}
          disabled={materialsLoading}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl bg-white text-[#0b2545] font-bold text-sm shadow-sm hover:bg-emerald-50 cursor-pointer shrink-0 self-start sm:self-center disabled:opacity-60"
        >
          <RefreshCw className={`w-4 h-4 ${materialsLoading ? 'animate-spin' : ''}`} />
          <span>Aktualisieren</span>
        </button>
      </div>

      {/* SECTION 1: Unit MP3 Audio Broadcaster */}
      <div className="bg-white rounded-3xl border border-[#d8e6df] p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-200 text-[#0d9488] flex items-center justify-center shrink-0">
              <Headphones className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-[#0b2545]">
                1. Lerneinheits-Audio (MP3) für alle freischalten
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                {unitOptions.length > 0
                  ? 'Wähle die Lerneinheit aus und lade deine MP3-Datei hoch. Sie ersetzt sofort das Audio der gewählten Einheit für alle Nutzer.'
                  : `Für ${scopedSubjectLabels || 'dieses Fach'} sind aktuell keine vorgegebenen Podcast-Lerneinheiten hinterlegt. Lade deine MP3s und Unterlagen direkt unten in Abschnitt 2 hoch.`}
              </p>
            </div>
          </div>
          {unitOptions.length > 0 && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#f4f7f6] border border-[#d8e6df] text-xs font-mono font-bold text-[#0b2545] tabular-nums shrink-0 self-start sm:self-center">
              {unitOptions.filter((u) => Boolean(unitAudios[u.id])).length} aktive Uploads
            </span>
          )}
        </div>

        {unitOptions.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-5 space-y-3">
            <label
              htmlFor="admin-audio-unit-select"
              className="block text-xs font-bold text-[#0b2545]"
            >
              Ziel-Lerneinheit
            </label>
            <select
              id="admin-audio-unit-select"
              value={selectedUnitId}
              onChange={(e) => setSelectedUnitId(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 bg-[#f9fbfa] text-sm font-semibold text-[#0b2545] focus:bg-white focus:outline-none focus:border-[#0d9488]"
            >
              {unitOptions.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.title} ({u.unit?.unitCode || u.worksheet?.worksheetCode || u.id})
                </option>
              ))}
            </select>

            {activeUnitAudio ? (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-[11px] font-bold text-[#0f766e] uppercase tracking-wide">
                      Aktives Server-MP3
                    </span>
                    <p className="text-sm font-bold text-[#0b2545] truncate">
                      {activeUnitAudio.fileName}
                    </p>
                    <p className="text-[11px] font-mono text-slate-600 tabular-nums mt-0.5">
                      {formatFileSize(activeUnitAudio.fileSize)} ·{' '}
                      {formatIsoDate(activeUnitAudio.uploadedAtIso)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleDeleteUnitAudio(selectedUnitId)}
                    aria-label="Benutzerdefinierte MP3 entfernen"
                    className="inline-flex items-center gap-1 min-h-[38px] px-2.5 rounded-xl border border-red-200 bg-white hover:bg-red-50 text-red-700 text-xs font-bold cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Löschen</span>
                  </button>
                </div>
                <audio
                  key={activeUnitAudio.uploadedAtIso}
                  src={`${activeUnitAudio.url}?v=${encodeURIComponent(
                    activeUnitAudio.uploadedAtIso
                  )}`}
                  controls
                  preload="metadata"
                  className="w-full h-10"
                />
              </div>
            ) : (
              <div className="rounded-2xl border border-slate-200 bg-[#f7faf9] p-4 text-xs text-slate-600 leading-relaxed">
                Für diese Einheit läuft aktuell noch das Standard-Audio (falls vorhanden). Sobald du hier eine MP3 hochlädst, wird sie auf dem Server gespeichert und für alle Schüler abgespielt.
              </div>
            )}
          </div>

          <div className="lg:col-span-7 space-y-3">
            <input
              ref={unitAudioInputRef}
              type="file"
              accept="audio/*,.mp3,.m4a,.wav,.ogg,.aac,.opus"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                if (file) void handleUnitAudioUpload(file);
              }}
            />
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragAudioOver(true);
              }}
              onDragLeave={() => setDragAudioOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragAudioOver(false);
                const file = e.dataTransfer.files?.[0];
                if (file) void handleUnitAudioUpload(file);
              }}
              onClick={() => !unitAudioUploading && unitAudioInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if ((e.key === 'Enter' || e.key === ' ') && !unitAudioUploading) {
                  e.preventDefault();
                  unitAudioInputRef.current?.click();
                }
              }}
              className={`rounded-2xl border-2 border-dashed p-6 sm:p-8 text-center transition-colors cursor-pointer ${
                dragAudioOver
                  ? 'border-[#0d9488] bg-emerald-50/70'
                  : 'border-[#c5dbd2] bg-[#f8fbfa] hover:border-[#0d9488] hover:bg-emerald-50/40'
              }`}
            >
              <div className="w-12 h-12 mx-auto mb-3 rounded-2xl bg-white border border-[#d8e6df] text-[#0d9488] flex items-center justify-center shadow-2xs">
                {unitAudioUploading ? (
                  <Loader2 className="w-6 h-6 animate-spin" />
                ) : (
                  <Music className="w-6 h-6" />
                )}
              </div>
              <p className="font-display text-sm sm:text-base font-bold text-[#0b2545]">
                {unitAudioUploading
                  ? `MP3 wird auf den Server geladen (${unitAudioProgress}%)...`
                  : 'MP3-Datei hier ablegen oder zum Auswählen tippen'}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Unterstützt MP3, M4A, WAV, OGG, AAC (bis 150 MB) · Sofort für die gesamte Klasse aktiv
              </p>

              {unitAudioUploading && (
                <div className="mt-4 max-w-sm mx-auto h-2 rounded-full bg-slate-200 overflow-hidden">
                  <div
                    className="h-full bg-[#0d9488] transition-all duration-150"
                    style={{ width: `${unitAudioProgress}%` }}
                  />
                </div>
              )}
            </div>

            {unitAudioMsg && (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-semibold text-emerald-900 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#16a34a] shrink-0" />
                <span>{unitAudioMsg}</span>
              </div>
            )}
            {unitAudioErr && (
              <div
                role="alert"
                className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-semibold text-red-700"
              >
                {unitAudioErr}
              </div>
            )}
          </div>
        </div>
        )}
      </div>

      {/* SECTION 2: General Admin Material Vault ("Sachen reinmachen damit du sie bekommst") */}
      <div className="bg-white rounded-3xl border border-[#d8e6df] p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#0b2545] text-white flex items-center justify-center shrink-0">
              <FolderUp className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-[#0b2545]">
                2. Material-Tresor &amp; Datei-Übergabe
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                Lade beliebige MP3s, PowerPoints, PDFs, Bilder, Videos oder NotebookLM-Links hoch — wahlweise für alle Schüler sichtbar oder als Admin-Übergabe gespeichert.
              </p>
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Materialtyp wählen"
            className="grid grid-cols-2 sm:inline-flex gap-1 p-1 rounded-xl bg-slate-100 border border-slate-200 shrink-0"
          >
            <button
              type="button"
              role="tab"
              aria-selected={materialTab === 'file'}
              onClick={() => setMaterialTab('file')}
              className={`min-h-[40px] px-3 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                materialTab === 'file'
                  ? 'bg-white text-[#0b2545] shadow-2xs'
                  : 'text-slate-600 hover:text-[#0b2545]'
              }`}
            >
              Datei / MP3 hochladen
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={materialTab === 'note'}
              onClick={() => setMaterialTab('note')}
              className={`min-h-[40px] px-3 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                materialTab === 'note'
                  ? 'bg-white text-[#0b2545] shadow-2xs'
                  : 'text-slate-600 hover:text-[#0b2545]'
              }`}
            >
              Link / Hinweis ablegen
            </button>
          </div>
        </div>

        <form onSubmit={handleMaterialSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <label
                htmlFor="admin-mat-title"
                className="block text-xs font-bold text-[#0b2545] mb-1.5"
              >
                Titel
              </label>
              <input
                id="admin-mat-title"
                type="text"
                maxLength={120}
                value={matTitle}
                onChange={(e) => setMatTitle(e.target.value)}
                placeholder={
                  materialTab === 'file'
                    ? 'z. B. Skript, PDF, PowerPoint oder Audio'
                    : 'z. B. Hinweis oder Link für das Fach'
                }
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 bg-[#f9fbfa] text-sm focus:bg-white focus:outline-none focus:border-[#0d9488]"
              />
            </div>

            <div>
              <label
                htmlFor="admin-mat-subject"
                className="block text-xs font-bold text-[#0b2545] mb-1.5"
              >
                Fach
              </label>
              <select
                id="admin-mat-subject"
                value={matSubject}
                disabled={isScopedTeacher && allowedSubjectIds.length <= 1}
                onChange={(e) => {
                  setMatSubject(e.target.value as SubjectId | '');
                  setMatUnitId('');
                }}
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 bg-[#f9fbfa] text-sm font-semibold text-[#0b2545] focus:bg-white focus:outline-none focus:border-[#0d9488] disabled:opacity-80"
              >
                {!isScopedTeacher && <option value="">Allgemein / Alle Fächer</option>}
                {(isScopedTeacher
                  ? SUBJECTS.filter((s) => allowedSubjectSet.has(s.id))
                  : SUBJECTS
                ).map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="admin-mat-unit"
                className="block text-xs font-bold text-[#0b2545] mb-1.5"
              >
                Lerneinheit (optional)
              </label>
              <select
                id="admin-mat-unit"
                value={matUnitId}
                onChange={(e) => setMatUnitId(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 bg-[#f9fbfa] text-sm font-medium text-[#0b2545] focus:bg-white focus:outline-none focus:border-[#0d9488]"
              >
                <option value="">Allgemein im Fach</option>
                {materialUnitOptions.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {materialTab === 'file' ? (
            <div>
              <input
                ref={materialFileInputRef}
                type="file"
                accept=".mp3,.m4a,.wav,.ogg,.aac,.pdf,.pptx,.ppt,.docx,.png,.jpg,.jpeg,.webp,.mp4,.txt,.md"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0] || null;
                  setSelectedFile(file);
                  if (file && !matTitle.trim()) {
                    setMatTitle(file.name.replace(/\.[a-z0-9]+$/i, ''));
                  }
                }}
              />
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragMatOver(true);
                }}
                onDragLeave={() => setDragMatOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragMatOver(false);
                  const file = e.dataTransfer.files?.[0] || null;
                  setSelectedFile(file);
                  if (file && !matTitle.trim()) {
                    setMatTitle(file.name.replace(/\.[a-z0-9]+$/i, ''));
                  }
                }}
                onClick={() => materialFileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    materialFileInputRef.current?.click();
                  }
                }}
                className={`rounded-2xl border-2 border-dashed p-5 text-center cursor-pointer transition-colors ${
                  dragMatOver
                    ? 'border-[#0d9488] bg-emerald-50/70'
                    : 'border-[#d8e6df] bg-[#f8fbfa] hover:border-[#0d9488]'
                }`}
              >
                {selectedFile ? (
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-2 text-sm font-bold text-[#0b2545]">
                    <CheckCircle2 className="w-5 h-5 text-[#16a34a] shrink-0" />
                    <span className="truncate max-w-full">{selectedFile.name}</span>
                    <span className="font-mono text-xs text-slate-500 tabular-nums">
                      ({formatFileSize(selectedFile.size)})
                    </span>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <Upload className="w-6 h-6 text-[#0d9488] mx-auto" />
                    <p className="text-sm font-bold text-[#0b2545]">
                      Datei auswählen oder hierher ziehen
                    </p>
                    <p className="text-xs text-slate-500">
                      MP3, M4A, PDF, PPTX, DOCX, PNG, JPG, MP4 oder TXT (bis 150 MB)
                    </p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div>
              <label
                htmlFor="admin-mat-url"
                className="block text-xs font-bold text-[#0b2545] mb-1.5"
              >
                Link / URL (z. B. NotebookLM, YouTube, Drive)
              </label>
              <input
                id="admin-mat-url"
                type="url"
                value={matExternalUrl}
                onChange={(e) => setMatExternalUrl(e.target.value)}
                placeholder="https://notebooklm.link.google/..."
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 bg-[#f9fbfa] text-sm focus:bg-white focus:outline-none focus:border-[#0d9488]"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="admin-mat-desc"
              className="block text-xs font-bold text-[#0b2545] mb-1.5"
            >
              Beschreibung oder Notiz (optional)
            </label>
            <textarea
              id="admin-mat-desc"
              rows={2}
              maxLength={600}
              value={matDescription}
              onChange={(e) => setMatDescription(e.target.value)}
              placeholder="Hinweise zur Datei, worum es geht oder was damit gemacht werden soll..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-[#f9fbfa] text-sm focus:bg-white focus:outline-none focus:border-[#0d9488]"
            />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setMatVisibility('public')}
                className={`inline-flex items-center gap-1.5 min-h-[42px] px-3.5 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                  matVisibility === 'public'
                    ? 'bg-emerald-50 border-[#0d9488] text-[#0f766e]'
                    : 'bg-white border-slate-200 text-slate-600 hover:text-[#0b2545]'
                }`}
              >
                <Eye className="w-4 h-4" />
                <span>Für alle zugänglich</span>
              </button>
              <button
                type="button"
                onClick={() => setMatVisibility('admin_only')}
                className={`inline-flex items-center gap-1.5 min-h-[42px] px-3.5 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                  matVisibility === 'admin_only'
                    ? 'bg-[#0b2545] border-[#0b2545] text-white'
                    : 'bg-white border-slate-200 text-slate-600 hover:text-[#0b2545]'
                }`}
              >
                <EyeOff className="w-4 h-4" />
                <span>Nur Admin-Übergabe</span>
              </button>
            </div>

            <button
              type="submit"
              disabled={matBusy}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-xl bg-gradient-to-r from-[#0b2545] via-[#0d9488] to-[#16a34a] text-white text-sm font-bold cursor-pointer hover:opacity-95 disabled:opacity-60"
            >
              {matBusy ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span className="tabular-nums">
                    {materialTab === 'file' ? `Lädt hoch ${matProgress}%` : 'Speichert...'}
                  </span>
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  <span>
                    {materialTab === 'file' ? 'Datei speichern' : 'Eintrag speichern'}
                  </span>
                </>
              )}
            </button>
          </div>

          {matMsg && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-semibold text-emerald-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#16a34a] shrink-0" />
              <span>{matMsg}</span>
            </div>
          )}
          {matErr && (
            <div
              role="alert"
              className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-semibold text-red-700"
            >
              {matErr}
            </div>
          )}
        </form>

        {/* Uploaded Materials List */}
        <div className="pt-4 border-t border-slate-100 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h4 className="font-display text-base font-bold text-[#0b2545]">
              Abgelegte Dateien &amp; Materialien ({visibleMaterials.length})
            </h4>
          </div>

          {materialsLoading ? (
            <div className="py-8 text-center text-sm text-slate-500">
              Material-Tresor wird geladen...
            </div>
          ) : visibleMaterials.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#d8e6df] bg-[#f7faf9] p-6 text-center text-xs sm:text-sm text-slate-500">
              {isScopedTeacher
                ? `Noch keine Unterlagen in ${scopedSubjectLabels} abgelegt. Lade oben deine erste Datei oder Notiz hoch.`
                : 'Noch keine Dateien oder Hinweise abgelegt. Lade oben deine erste MP3, PowerPoint oder Notiz hoch.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {visibleMaterials.map((item) => {
                const isPptx = isPowerPointMaterial(item);
                const canPreviewPptx = canPreviewPowerPointMaterial(item);
                const CategoryIcon = isPptx
                  ? Presentation
                  : item.category === 'audio'
                  ? Music
                  : item.category === 'video'
                  ? Film
                  : item.category === 'image'
                  ? ImageIcon
                  : item.category === 'note'
                  ? StickyNote
                  : FileText;

                return (
                  <article
                    key={item.id}
                    className="rounded-2xl border border-[#d8e6df] bg-[#f9fbfa] p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className={`w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 ${
                              isPptx
                                ? 'bg-amber-50 border-amber-200 text-amber-700'
                                : 'bg-white border-[#d8e6df] text-[#0d9488]'
                            }`}
                          >
                            <CategoryIcon className="w-4 h-4" />
                          </span>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <h5 className="font-display font-bold text-sm text-[#0b2545] truncate">
                                {item.title}
                              </h5>
                              {isPptx && (
                                <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 text-[10px] font-extrabold uppercase tracking-wide shrink-0">
                                  PowerPoint
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] font-mono text-slate-500 tabular-nums">
                              {formatIsoDate(item.createdAtIso)}
                              {item.fileSize > 0
                                ? ` · ${formatFileSize(item.fileSize)}`
                                : ''}
                            </p>
                          </div>
                        </div>

                        <span
                          className={`px-2 py-0.5 rounded-md text-[11px] font-bold border shrink-0 ${
                            item.visibility === 'public'
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : 'bg-[#0b2545] text-white border-[#0b2545]'
                          }`}
                        >
                          {item.visibility === 'public' ? 'Für alle' : 'Nur Admin'}
                        </span>
                      </div>

                      {item.description && (
                        <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
                          {item.description}
                        </p>
                      )}

                      {item.url && item.category === 'audio' && (
                        <audio
                          src={item.url}
                          controls
                          preload="metadata"
                          className="w-full h-10 mt-1"
                        />
                      )}

                      {item.url && item.category === 'video' && (
                        <video
                          src={item.url}
                          controls
                          playsInline
                          preload="metadata"
                          className="w-full max-h-48 rounded-xl bg-slate-950 border border-slate-200 mt-1"
                        />
                      )}

                      {item.url && item.category === 'image' && (
                        <img
                          src={item.url}
                          alt={item.title}
                          className="w-full max-h-48 object-contain rounded-xl bg-white border border-[#d8e6df]"
                        />
                      )}
                    </div>

                    <div className="pt-2.5 border-t border-slate-200/70 flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2 flex-wrap">
                        {canPreviewPptx && (
                          <button
                            type="button"
                            onClick={() => setPreviewPptxMaterial(item)}
                            className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-xl bg-[#0b2545] hover:bg-[#133868] text-white text-xs font-bold cursor-pointer transition-colors"
                          >
                            <Presentation className="w-3.5 h-3.5 text-amber-300" />
                            <span>Folien ansehen</span>
                          </button>
                        )}
                        {item.url && (
                          <a
                            href={item.url}
                            download={item.fileName || undefined}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-xl bg-white border border-slate-200 hover:border-[#0d9488] text-xs font-bold text-[#0b2545]"
                          >
                            <Download className="w-3.5 h-3.5 text-[#0d9488]" />
                            <span>{isPptx ? '.pptx laden' : 'Öffnen'}</span>
                          </a>
                        )}
                        {item.externalUrl && (
                          <a
                            href={item.externalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-xl bg-white border border-slate-200 hover:border-[#0d9488] text-xs font-bold text-[#0b2545]"
                          >
                            <Link2 className="w-3.5 h-3.5 text-[#0d9488]" />
                            <span>Link öffnen</span>
                            <ExternalLink className="w-3 h-3 text-slate-400" />
                          </a>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={busyItemId === item.id}
                          onClick={() => void handleToggleVisibility(item)}
                          className="inline-flex items-center gap-1 min-h-[38px] px-2.5 rounded-xl bg-white border border-slate-200 hover:border-[#0d9488] text-xs font-bold text-[#0b2545] cursor-pointer disabled:opacity-50"
                        >
                          {item.visibility === 'public' ? (
                            <>
                              <EyeOff className="w-3.5 h-3.5 text-slate-500" />
                              <span>Privat</span>
                            </>
                          ) : (
                            <>
                              <Eye className="w-3.5 h-3.5 text-[#0d9488]" />
                              <span>Freigeben</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          disabled={busyItemId === item.id}
                          onClick={() => void handleDeleteMaterial(item.id)}
                          aria-label={`${item.title} löschen`}
                          className="inline-flex items-center justify-center min-w-[38px] min-h-[38px] px-2.5 rounded-xl bg-red-50 border border-red-200 hover:bg-red-100 text-red-700 text-xs font-bold cursor-pointer disabled:opacity-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
      <PowerPointMaterialModal
        material={previewPptxMaterial}
        onClose={() => setPreviewPptxMaterial(null)}
      />
    </section>
  );
}
