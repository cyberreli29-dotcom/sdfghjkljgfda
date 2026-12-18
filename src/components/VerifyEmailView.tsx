import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { MascotAvatar } from './MascotAvatar';

export function VerifyEmailView() {
  const { user, refreshVerificationStatus, resendVerificationEmail, logout } =
    useAuth();
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleCheck = async () => {
    setBusy(true);
    setStatusMsg(null);
    try {
      const ok = await refreshVerificationStatus();
      if (!ok) {
        setStatusMsg(
          'Deine E-Mail wurde noch nicht bestätigt. Klicke bitte zuerst auf den Link in deinem Postfach.'
        );
      }
    } catch {
      setStatusMsg('Status konnte nicht geprüft werden. Bitte erneut versuchen.');
    } finally {
      setBusy(false);
    }
  };

  const handleResend = async () => {
    setBusy(true);
    setStatusMsg(null);
    try {
      await resendVerificationEmail();
      setStatusMsg('Bestätigungs-E-Mail wurde erneut versendet.');
    } catch {
      setStatusMsg('Bitte warte kurz, bevor du den Link erneut anforderst.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-5 py-12">
      <div className="w-full max-w-md bg-white rounded-3xl p-8 border border-[#d8e6df] shadow-lg text-center">
        <div className="w-24 h-28 mx-auto mb-4 flex items-center justify-center drop-shadow-[0_8px_14px_rgba(11,37,69,0.16)] animate-mascot-float">
          <MascotAvatar mood="thinking" className="w-full h-full" />
        </div>
        <h2 className="text-2xl font-bold text-[#0b2545] mb-2">
          E-Mail kurz bestätigen
        </h2>
        <p className="text-sm text-slate-600 leading-relaxed mb-5">
          Wir haben einen Bestätigungslink an{' '}
          <span className="font-semibold text-[#0b2545]">
            {user?.email || 'deine E-Mail'}
          </span>{' '}
          gesendet. Öffne den Link in deinem Postfach (ggf. Spam-Ordner) und
          klicke danach unten auf prüfen.
        </p>

        {statusMsg && (
          <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-sm font-medium">
            {statusMsg}
          </div>
        )}

        <div className="space-y-2.5">
          <button
            type="button"
            disabled={busy}
            onClick={handleCheck}
            className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#0b2545] via-[#0d9488] to-[#16a34a] text-white font-semibold text-sm cursor-pointer hover:opacity-95 disabled:opacity-60"
          >
            {busy ? 'Prüfe...' : 'Ich habe bestätigt – weiter'}
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={handleResend}
            className="w-full py-2.5 px-4 rounded-xl border border-slate-300 bg-white text-[#0b2545] font-semibold text-sm hover:bg-slate-50 cursor-pointer disabled:opacity-60"
          >
            Bestätigungs-E-Mail erneut senden
          </button>

          <button
            type="button"
            onClick={logout}
            className="w-full py-2 text-xs font-semibold text-slate-500 hover:text-[#0b2545] cursor-pointer"
          >
            Abmelden / Andere E-Mail nutzen
          </button>
        </div>
      </div>
    </div>
  );
}
