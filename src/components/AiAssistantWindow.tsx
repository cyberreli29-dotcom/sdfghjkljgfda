import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Check,
  Copy,
  Download,
  ExternalLink,
  ImageOff,
  Info,
  Sparkles,
  X,
} from 'lucide-react';

interface AiAssistantWindowProps {
  open: boolean;
  onClose: () => void;
  onCaptureContextImage?: (() => string | null) | null;
}

const GEMINI_WEB_URL = 'https://gemini.google.com/app';

const QUICK_PROMPTS = [
  'Erkläre mir diese Mitschrift-Seite einfach und Schritt für Schritt.',
  'Erstelle 5 passende Prüfungsfragen mit kurzen Lösungen dazu.',
  'Prüfe meinen Rechenweg oder meine Stichpunkte auf Fehler.',
];

async function dataUrlToPngBlob(dataUrl: string): Promise<Blob> {
  const res = await fetch(dataUrl);
  const rawBlob = await res.blob();
  if (rawBlob.type === 'image/png') return rawBlob;

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Bild konnte nicht geladen werden.'));
    el.src = dataUrl;
  });

  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth || 1200;
  canvas.height = img.naturalHeight || 900;
  const ctx = canvas.getContext('2d');
  if (!ctx) return rawBlob;
  ctx.drawImage(img, 0, 0);

  return await new Promise<Blob>((resolve) => {
    canvas.toBlob((blob) => resolve(blob || rawBlob), 'image/png');
  });
}

export function AiAssistantWindow({
  open,
  onClose,
  onCaptureContextImage,
}: AiAssistantWindowProps) {
  const [promptText, setPromptText] = useState(QUICK_PROMPTS[0]);
  const [attachedPreview, setAttachedPreview] = useState<string | null>(null);
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [copiedImage, setCopiedImage] = useState(false);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const frame = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleCapturePage = () => {
    if (!onCaptureContextImage) return;
    const dataUrl = onCaptureContextImage();
    if (!dataUrl) {
      setStatusNote('Aktuelle Seite konnte gerade nicht erfasst werden.');
      return;
    }
    setStatusNote(null);
    setCopiedImage(false);
    setAttachedPreview(dataUrl);
  };

  const handleCopyPrompt = async () => {
    const trimmed = promptText.trim();
    if (!trimmed) return;
    try {
      await navigator.clipboard.writeText(trimmed);
      setCopiedPrompt(true);
      setStatusNote('Frage kopiert – einfach in Gemini einfügen (Strg+V / Tippen → Einfügen).');
      window.setTimeout(() => setCopiedPrompt(false), 2200);
    } catch {
      setStatusNote('Bitte Text markieren und manuell kopieren.');
    }
  };

  const handleCopyImage = async () => {
    if (!attachedPreview) return;
    try {
      if (typeof ClipboardItem === 'undefined' || !navigator.clipboard?.write) {
        throw new Error('ClipboardItem nicht unterstützt');
      }
      const pngBlob = await dataUrlToPngBlob(attachedPreview);
      await navigator.clipboard.write([
        new ClipboardItem({ 'image/png': pngBlob }),
      ]);
      setCopiedImage(true);
      setStatusNote('Seite als Bild kopiert – direkt in Gemini einfügen (Strg+V).');
      window.setTimeout(() => setCopiedImage(false), 2200);
    } catch {
      setStatusNote(
        'Direktes Bild-Kopieren wird von diesem Browser blockiert – nutze „PNG speichern“ daneben.'
      );
    }
  };

  const handleDownloadImage = () => {
    if (!attachedPreview) return;
    const link = document.createElement('a');
    link.href = attachedPreview;
    link.download = `mitschrift-seite-${Date.now()}.png`;
    link.click();
  };

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-slate-900/20 sm:bg-transparent"
        onClick={onClose}
        aria-hidden="true"
      />

      <section
        role="dialog"
        aria-label="Gemini direkt öffnen (ohne API)"
        className="fixed inset-x-3 bottom-3 top-16 sm:inset-x-auto sm:top-auto sm:right-5 sm:bottom-5 z-50 sm:w-[410px] sm:max-h-[82vh] bg-white border border-[#d8e6df] rounded-2xl shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="px-4 py-3 bg-[#0b2545] text-white flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4 text-emerald-200" />
            </span>
            <div className="min-w-0">
              <h2 className="font-display font-bold text-sm leading-tight truncate">
                Google Gemini (ohne API)
              </h2>
              <p className="text-[10px] text-emerald-100/90 truncate">
                Kostenlos über dein Google-Konto
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fenster schließen"
            className="w-9 h-9 sm:w-8 sm:h-8 rounded-lg bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-white">
          {/* Primary direct connection CTA */}
          <div className="rounded-2xl border border-teal-200 bg-teal-50/60 p-3.5 space-y-2.5">
            <a
              href={GEMINI_WEB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl bg-[#0d9488] hover:bg-[#0f766e] text-white text-sm font-bold shadow-xs transition-colors"
            >
              <span>Gemini direkt öffnen</span>
              <ExternalLink className="w-4 h-4" />
            </a>

            <div className="flex items-start gap-2 text-[11px] leading-relaxed text-slate-600">
              <Info className="w-3.5 h-3.5 text-[#0d9488] shrink-0 mt-0.5" />
              <p>
                Es wird keine kostenpflichtige API genutzt. Google verbietet aus
                Sicherheitsgründen das direkte Einbetten von{' '}
                <span className="font-semibold text-[#0b2545]">gemini.google.com</span>{' '}
                in ein Fenster – deshalb öffnet sich dein eigenes Gemini kostenlos im
                neuen Tab.
              </p>
            </div>
          </div>

          {/* Optional Mitschrift page capture & copy */}
          {onCaptureContextImage && (
            <div className="rounded-2xl border border-[#d8e6df] bg-[#f8fbfa] p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#0b2545]">
                  Aktuelle Mitschrift-Seite mitnehmen
                </span>
                <button
                  type="button"
                  onClick={handleCapturePage}
                  className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg bg-white border border-teal-200 hover:border-[#0d9488] text-[#0b2545] text-xs font-bold cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5 text-[#0d9488]" />
                  <span>{attachedPreview ? 'Neu erfassen' : 'Seite erfassen'}</span>
                </button>
              </div>

              {attachedPreview && (
                <div className="space-y-2">
                  <div className="relative rounded-xl border border-emerald-200 bg-white overflow-hidden">
                    <img
                      src={attachedPreview}
                      alt="Erfasste Mitschrift-Seite"
                      className="w-full max-h-40 object-contain bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => setAttachedPreview(null)}
                      aria-label="Bild entfernen"
                      className="absolute top-2 right-2 w-7 h-7 rounded-lg bg-white/95 border border-slate-200 text-slate-600 hover:text-red-600 flex items-center justify-center cursor-pointer shadow-xs"
                    >
                      <ImageOff className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => void handleCopyImage()}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-2.5 rounded-xl bg-[#0b2545] hover:bg-[#133868] text-white text-xs font-bold cursor-pointer"
                    >
                      {copiedImage ? (
                        <Check className="w-3.5 h-3.5 text-emerald-300" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedImage ? 'Kopiert!' : 'Bild kopieren'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadImage}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-2.5 rounded-xl bg-white border border-slate-200 hover:border-[#0d9488] text-[#0b2545] text-xs font-bold cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5 text-[#0d9488]" />
                      <span>PNG speichern</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Prompt builder & clipboard copy */}
          <div className="space-y-2">
            <label
              htmlFor="assistant-free-prompt"
              className="block text-xs font-bold text-[#0b2545]"
            >
              Frage vorbereiten (optional zum Einfügen in Gemini)
            </label>
            <textarea
              id="assistant-free-prompt"
              ref={inputRef}
              rows={3}
              value={promptText}
              onChange={(e) => setPromptText(e.target.value)}
              placeholder="Schreibe deine Frage hier vor..."
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm text-[#0b2545] resize-none focus:outline-none focus:border-[#0d9488]"
            />

            <div className="flex flex-wrap gap-1.5">
              {QUICK_PROMPTS.map((qp, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setPromptText(qp)}
                  className="px-2.5 py-1.5 rounded-lg border border-[#d8e6df] bg-[#f8fbfa] hover:border-[#0d9488] text-[11px] font-semibold text-[#0b2545] text-left cursor-pointer transition-colors"
                >
                  {idx === 0
                    ? 'Einfach erklären'
                    : idx === 1
                    ? '5 Prüfungsfragen'
                    : 'Fehler prüfen'}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                disabled={!promptText.trim()}
                onClick={() => void handleCopyPrompt()}
                className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 rounded-xl border border-[#d8e6df] bg-white hover:border-[#0d9488] text-xs font-bold text-[#0b2545] cursor-pointer disabled:opacity-45"
              >
                {copiedPrompt ? (
                  <Check className="w-3.5 h-3.5 text-[#0d9488]" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-[#0d9488]" />
                )}
                <span>{copiedPrompt ? 'Text kopiert' : 'Text kopieren'}</span>
              </button>

              <a
                href={GEMINI_WEB_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  if (promptText.trim()) {
                    void navigator.clipboard?.writeText(promptText.trim()).catch(() => {});
                  }
                }}
                className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 rounded-xl bg-[#0b2545] hover:bg-[#133868] text-white text-xs font-bold transition-colors"
              >
                <span>Kopieren &amp; Gemini</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {statusNote && (
            <p className="px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-[#0b2545] text-xs font-medium">
              {statusNote}
            </p>
          )}
        </div>
      </section>
    </>
  );
}
