import React, { useState } from 'react';
import { Camera, X } from 'lucide-react';
import { SUBJECTS, SUBJECT_MAP } from '../constants/subjects';
import type { DonationItem, SubjectId } from '../types';
import { compressImageFile } from '../utils/imageCompress';
import { BLUEPRINT_LIMITS, mapFirebaseAuthError, validateDonationInput } from '../utils/validation';
import { MascotAvatar } from './MascotAvatar';

interface DonateViewProps {
  ownDonations: DonationItem[];
  isEarlyAccess?: boolean;
  isTeacherSession?: boolean;
  onRequestLogin?: () => void;
  onLinkGoogle?: () => Promise<void> | void;
  onSubmitDonation: (payload: {
    subject: SubjectId;
    note: string;
    images: string[];
  }) => Promise<void>;
  onDeleteOwnDonation: (id: string) => Promise<void>;
  onOpenLightbox: (src: string) => void;
}

export function DonateView({
  ownDonations,
  isEarlyAccess = false,
  isTeacherSession = false,
  onRequestLogin,
  onLinkGoogle,
  onSubmitDonation,
  onDeleteOwnDonation,
  onOpenLightbox,
}: DonateViewProps) {
  const [subject, setSubject] = useState<string>('');
  const [note, setNote] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [linkingGoogle, setLinkingGoogle] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState(false);

  const handleLinkGoogleClick = async () => {
    if (!onLinkGoogle || linkingGoogle) return;
    setErrorMsg(null);
    setLinkingGoogle(true);
    try {
      await onLinkGoogle();
    } catch (err) {
      setErrorMsg(mapFirebaseAuthError(err));
    } finally {
      setLinkingGoogle(false);
    }
  };

  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setErrorMsg(null);
    setSuccessMsg(false);

    const remainingSlots = BLUEPRINT_LIMITS.DONATION_MAX_IMAGES - images.length;
    if (remainingSlots <= 0) {
      setErrorMsg(
        `Du kannst maximal ${BLUEPRINT_LIMITS.DONATION_MAX_IMAGES} Fotos pro Spende hochladen.`
      );
      e.target.value = '';
      return;
    }

    const nextImages = [...images];
    for (const file of files.slice(0, remainingSlots)) {
      if (!file.type.startsWith('image/')) continue;
      try {
        const compressed = await compressImageFile(file);
        nextImages.push(compressed);
      } catch (err) {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : 'Ein Bild konnte nicht verarbeitet werden.'
        );
      }
    }
    setImages(nextImages);
    e.target.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(false);

    const err = validateDonationInput({ subject, note, images });
    if (err) {
      setErrorMsg(err);
      return;
    }

    setSubmitting(true);
    try {
      await onSubmitDonation({
        subject: subject as SubjectId,
        note,
        images,
      });
      setSubject('');
      setNote('');
      setImages([]);
      setSuccessMsg(true);
    } catch (error) {
      setErrorMsg(
        error instanceof Error
          ? error.message
          : 'Spende konnte nicht gesendet werden.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section aria-label="Mitschriften spenden">
      <div className="bg-gradient-to-br from-[#0b2545] via-[#0d9488] to-[#16a34a] text-white p-6 sm:p-7 rounded-3xl mb-6 shadow-md">
        <h2 className="text-2xl font-bold mb-1.5">Mitschriften spenden</h2>
        <p className="text-sm text-white/90 max-w-2xl">
          Lade Fotos von deinen Hefteinträgen, Arbeitsblättern oder Tafelbildern
          hoch. Der Admin schaut sie sich an und erstellt daraus Zusammenfassungen
          für die ganze Klasse!
        </p>
      </div>

      <div className="max-w-2xl mx-auto bg-white rounded-3xl p-6 sm:p-8 border border-[#d8e6df] shadow-sm">
        {isEarlyAccess ? (
          <div className="text-center py-4 space-y-4">
            <div className="w-20 h-22 mx-auto flex items-center justify-center drop-shadow-[0_8px_14px_rgba(11,37,69,0.16)] animate-mascot-float">
              <MascotAvatar mood="happy" className="w-full h-full" />
            </div>
            <h3 className="font-display text-lg font-bold text-[#0b2545]">
              Early-Access ohne Account aktiv
            </h3>
            <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
              Alle Lernstudios, Folien, Karteikarten und Probetests kannst du sofort nutzen.
              Um eigene Mitschriften an die Klasse zu senden, melde dich kurz mit einem Account an.
            </p>
            {onRequestLogin && (
              <button
                type="button"
                onClick={onRequestLogin}
                className="inline-flex items-center justify-center min-h-[44px] px-6 rounded-xl bg-[#0b2545] hover:bg-[#133868] text-white text-sm font-semibold cursor-pointer"
              >
                Zur Anmeldung / Registrierung
              </button>
            )}
          </div>
        ) : isTeacherSession ? (
          <div className="text-center py-4 space-y-4">
            <div className="w-20 h-22 mx-auto flex items-center justify-center drop-shadow-[0_8px_14px_rgba(11,37,69,0.16)] animate-mascot-float">
              <MascotAvatar mood="happy" className="w-full h-full" />
            </div>
            <h3 className="font-display text-lg font-bold text-[#0b2545]">
              Materialien direkt im Bereich „MP3 &amp; Upload“ hochladen
            </h3>
            <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
              Als Lehrkraft kannst du MP3s, PDFs und PowerPoint-Dateien direkt unter{' '}
              <strong>MP3 &amp; Upload</strong> bereitstellen. Verbinde optional dein Google-Konto, damit dein Avatar &amp; deine Aktivität für den Admin sichtbar sind.
            </p>
            {errorMsg && (
              <div className="px-4 py-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm font-semibold">
                {errorMsg}
              </div>
            )}
            {onLinkGoogle && (
              <button
                type="button"
                disabled={linkingGoogle}
                onClick={() => void handleLinkGoogleClick()}
                className="inline-flex items-center justify-center min-h-[44px] px-6 rounded-xl bg-[#0b2545] hover:bg-[#133868] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
              >
                {linkingGoogle ? 'Verbinde...' : 'Mit Google-Konto verbinden'}
              </button>
            )}
          </div>
        ) : (
          <>
        {successMsg && (
          <div className="flex items-center gap-3 text-emerald-900 bg-emerald-50 border border-emerald-200 px-4 py-3 rounded-xl text-sm font-semibold mb-5">
            <div className="w-12 h-12 shrink-0 flex items-center justify-center">
              <MascotAvatar mood="excited" className="w-12 h-12" />
            </div>
            <span>
              Danke für deine Spende! Deine Fotos wurden direkt an den Admin
              gesendet.
            </span>
          </div>
        )}

        {errorMsg && (
          <div className="flex items-center gap-3 text-red-700 bg-red-50 border border-red-200 px-4 py-3 rounded-xl text-sm font-semibold mb-5">
            <div className="w-11 h-12 shrink-0 flex items-center justify-center">
              <MascotAvatar mood="shy" className="w-11 h-11" />
            </div>
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="donate-subject"
              className="block text-sm font-semibold text-[#0b2545] mb-1.5"
            >
              Für welches Fach möchtest du spenden?
            </label>
            <select
              id="donate-subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm bg-white focus:outline-none focus:border-[#0d9488]"
            >
              <option value="" disabled>
                Bitte Fach auswählen...
              </option>
              {SUBJECTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="donate-note"
              className="block text-sm font-semibold text-[#0b2545] mb-1.5"
            >
              Thema / Kommentar (optional)
            </label>
            <input
              id="donate-note"
              type="text"
              maxLength={BLUEPRINT_LIMITS.DONATION_NOTE_MAX}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="z.B. Mitschrift vom Dienstag – Nervensystem, 3 Seiten"
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm bg-white focus:outline-none focus:border-[#0d9488]"
            />
          </div>

          <div>
            <span className="block text-sm font-semibold text-[#0b2545] mb-1.5">
              Fotos auswählen (max. {BLUEPRINT_LIMITS.DONATION_MAX_IMAGES} Fotos)
            </span>
            <label
              htmlFor="donate-files"
              className="block border-2 border-dashed border-slate-300 hover:border-[#0d9488] rounded-2xl p-6 text-center bg-[#f4f7f6] cursor-pointer transition-colors"
            >
              <Camera className="w-8 h-8 mx-auto mb-2 text-[#0d9488]" />
              <div className="text-sm font-bold text-[#0b2545]">
                Hier tippen, um Fotos auszuwählen oder aufzunehmen
              </div>
              <div className="text-xs text-slate-500 mt-1">
                JPG, PNG oder Handy-Kamera (automatisch komprimiert)
              </div>
              <input
                id="donate-files"
                type="file"
                accept="image/*"
                multiple
                onChange={handleFiles}
                className="hidden"
              />
            </label>

            {images.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3.5">
                {images.map((src, idx) => (
                  <div
                    key={idx}
                    className="relative rounded-xl overflow-hidden border border-[#d8e6df] aspect-square bg-slate-100"
                  >
                    <img
                      src={src}
                      alt={`Vorschau ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setImages((prev) => prev.filter((_, i) => i !== idx))
                      }
                      aria-label={`Foto ${idx + 1} entfernen`}
                      className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-slate-900/80 text-white flex items-center justify-center cursor-pointer hover:bg-slate-900"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#0b2545] via-[#0d9488] to-[#16a34a] text-white font-semibold text-sm sm:text-base cursor-pointer hover:opacity-95 disabled:opacity-60"
          >
            {submitting ? 'Wird gesendet...' : 'Fotos an Admin senden'}
          </button>
        </form>
          </>
        )}
      </div>

      {ownDonations.length > 0 && (
        <div className="max-w-2xl mx-auto mt-8">
          <h3 className="text-base font-bold text-[#0b2545] mb-3">
            Deine gesendeten Spenden ({ownDonations.length})
          </h3>
          <div className="space-y-3">
            {ownDonations.map((item) => {
              const meta = SUBJECT_MAP[item.subject];
              return (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl p-4 border border-[#d8e6df] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-xs font-semibold text-slate-500 mb-1">
                      <span className="text-[#0d9488] uppercase">
                        {meta?.label || item.subject}
                      </span>
                      <span className="mx-1.5">·</span>
                      <span>{item.images.length} Foto(s)</span>
                    </div>
                    <p className="text-sm font-semibold text-[#0b2545]">
                      {item.note}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {item.images.map((img, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => onOpenLightbox(img)}
                        aria-label={`Eigenes Foto ${i + 1} vergrößern`}
                        className="w-12 h-12 rounded-lg overflow-hidden border border-slate-200 cursor-zoom-in shrink-0"
                      >
                        <img
                          src={img}
                          alt="Spende"
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                    {item.status === 'open' && (
                      <button
                        type="button"
                        onClick={() => onDeleteOwnDonation(item.id)}
                        className="ml-2 px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 text-red-700 text-xs font-semibold cursor-pointer hover:bg-red-100"
                      >
                        Zurückziehen
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
