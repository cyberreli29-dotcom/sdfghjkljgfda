import React, { useState } from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  compact = false,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        aria-label="App auf Home-Bildschirm speichern"
        title="App auf Home-Bildschirm speichern"
        className={`inline-flex items-center justify-center gap-1.5 rounded-full border border-teal-300 bg-teal-50/90 text-[#0b2545] text-xs font-bold hover:bg-teal-100 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
          compact
            ? 'min-w-[44px] min-h-[44px] sm:min-h-0 px-2.5 sm:px-3 sm:py-1.5'
            : 'px-3.5 py-2 shadow-xs'
        }`}
      >
        <Download className="w-3.5 h-3.5 text-[#0d9488] shrink-0" />
        <span className={compact ? 'hidden sm:inline' : ''}>App speichern</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          aria-label="Auf Home-Bildschirm speichern"
          title="Auf Home-Bildschirm speichern"
          className={`inline-flex items-center justify-center gap-1.5 rounded-full border border-teal-300 bg-teal-50/90 text-[#0b2545] text-xs font-bold hover:bg-teal-100 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            compact
              ? 'min-w-[44px] min-h-[44px] sm:min-h-0 px-2.5 sm:px-3 sm:py-1.5'
              : 'px-3.5 py-2 shadow-xs'
          }`}
        >
          <Smartphone className="w-3.5 h-3.5 text-[#0d9488] shrink-0" />
          <span className={compact ? 'hidden sm:inline' : ''}>Zum Home-Bildschirm</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Auf Home-Bildschirm speichern"
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowIOSGuide(false);
            }}
          >
            <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl border border-slate-200 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src="/apple-touch-icon.png"
                    alt="3BT1 App-Icon"
                    className="w-12 h-12 rounded-2xl shadow-sm border border-teal-200 shrink-0"
                  />
                  <div>
                    <h3 className="font-display text-base font-bold text-[#0b2545]">
                      Auf den Home-Bildschirm
                    </h3>
                    <p className="text-xs text-slate-500">
                      So bekommst du dieses Icon aufs Handy
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Anleitung schließen"
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <ol className="space-y-2.5 text-sm text-slate-700 bg-slate-50 rounded-2xl p-4 border border-slate-200">
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-xs font-bold text-[#0d9488] mt-0.5">
                    01
                  </span>
                  <span>
                    Tippe unten in Safari auf das{' '}
                    <strong className="inline-flex items-center gap-1 text-[#0b2545]">
                      <Share className="w-3.5 h-3.5 text-[#0d9488]" /> Teilen
                    </strong>
                    -Symbol.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-xs font-bold text-[#0d9488] mt-0.5">
                    02
                  </span>
                  <span>
                    Scrolle etwas nach unten und wähle{' '}
                    <strong className="text-[#0b2545]">
                      „Zum Home-Bildschirm“
                    </strong>
                    .
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-xs font-bold text-[#0d9488] mt-0.5">
                    03
                  </span>
                  <span>
                    Tippe oben rechts auf{' '}
                    <strong className="text-[#0b2545]">„Hinzufügen“</strong> —
                    fertig!
                  </span>
                </li>
              </ol>

              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full min-h-[44px] rounded-xl bg-[#0b2545] hover:bg-[#133868] text-white text-sm font-semibold cursor-pointer transition-colors"
              >
                Verstanden
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="fixed bottom-20 md:bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl bg-amber-500 px-3 py-1.5 text-xs font-semibold text-white shadow-lg">
      <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
      <span>Offline-Modus – Zwischengespeicherte Inhalte aktiv</span>
    </div>
  );
};
