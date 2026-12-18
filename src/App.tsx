/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Dashboard } from './components/Dashboard';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LoginView, type AuthMode } from './components/LoginView';
import { MascotAvatar } from './components/MascotAvatar';
import { TourOverlay } from './components/TourOverlay';
import { VerifyEmailView } from './components/VerifyEmailView';
import { formatTimeoutRemaining } from './utils/validation';
import type { TourStep } from './types';

const LOGIN_TOUR_SEEN_KEY = '3bt1_tour_login_seen';

function AppShell() {
  const {
    authReady,
    user,
    isEarlyAccess,
    isTeacher,
    isVerified,
    isAdmin,
    profile,
    sanction,
    logout,
  } = useAuth();
  const [loginTourActive, setLoginTourActive] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const [tourJump, setTourJump] = useState<{ index: number; key: number } | null>(
    null
  );
  const loginTourMode: 'login' | 'register' =
    authMode === 'register' ? 'register' : 'login';

  useEffect(() => {
    if (!authReady) return;
    if (user || isEarlyAccess || isTeacher) {
      setLoginTourActive(false);
      setAuthMode('login');
      return;
    }

    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') return;

    if (localStorage.getItem(LOGIN_TOUR_SEEN_KEY) === '1') return;

    setLoginTourActive(true);
  }, [authReady, user, isEarlyAccess, isTeacher]);

  const loginTourSteps: TourStep[] = useMemo(() => {
    const steps: TourStep[] = [
      {
        target: null,
        mood: 'excited',
        title: 'Hey! Willkommen bei 3BT1!',
        text: 'Ich begleite dich komplett durch Registrierung und Anmeldung. Das Tutorial bleibt aktiv, bis du eingeloggt bist oder auf „Überspringen“ klickst.',
      },
      {
        target: '#login-role-tabs',
        sideAvoidTarget: '#login-card',
        prefer: 'top',
        mood: 'happy',
        title: 'Anmelden oder neu registrieren',
        text: 'Wähle „Mit E-Mail anmelden“, wenn du schon ein Konto hast, oder „Registrieren“ für einen neuen Klassen-Account.',
      },
    ];

    if (loginTourMode === 'register') {
      steps.push(
        {
          target: '#username-group',
          sideAvoidTarget: '#login-card',
          prefer: 'top',
          mood: 'thinking',
          title: 'Dein Benutzername',
          text: 'Gib hier deinen Spitznamen oder Vornamen ein. Du kannst ihn später jederzeit im Profil ändern.',
        },
        {
          target: '#email-group',
          sideAvoidTarget: '#login-card',
          prefer: 'top',
          mood: 'neutral',
          title: 'Deine E-Mail-Adresse',
          text: 'Nach dem Erstellen deines Kontos bekommst du automatisch einen Bestätigungslink per E-Mail.',
        },
        {
          target: '#password-group',
          sideAvoidTarget: '#login-card',
          prefer: 'top',
          mood: 'worried',
          title: 'Sicheres Passwort',
          text: 'Wähle mindestens 6 Zeichen für deinen Account.',
        },
        {
          target: '#login-submit-btn',
          sideAvoidTarget: '#login-card',
          prefer: 'top',
          mood: 'excited',
          title: 'Account erstellen & danach anmelden',
          text: 'Klicke auf „Account erstellen“, bestätige den Link in deinem Postfach – und melde dich danach direkt im Bereich „Mit E-Mail anmelden“ an!',
        }
      );
      return steps;
    }

    steps.push(
      {
        target: '#email-group',
        sideAvoidTarget: '#login-card',
        prefer: 'top',
        mood: 'neutral',
        title: 'Deine E-Mail-Adresse',
        text: 'Gib hier deine Schul- oder Privat-E-Mail ein. Nach einer Registrierung bitte zuerst den Bestätigungslink im Postfach anklicken.',
      },
      {
        target: '#password-group',
        sideAvoidTarget: '#login-card',
        prefer: 'top',
        mood: 'worried',
        title: 'Dein Passwort',
        text: 'Mindestens 6 Zeichen. Falls du es einmal vergisst, kannst du über „Passwort vergessen?“ einen Reset-Link anfordern.',
      },
      {
        target: '#login-submit-btn',
        sideAvoidTarget: '#login-card',
        prefer: 'top',
        mood: 'excited',
        title: 'Anmelden oder mit Google starten',
        text: 'Melde dich hier mit E-Mail oder direkt darunter mit Google an – danach startet sofort deine Klassen-Tour!',
      },
      {
        target: '#mascot-login-btn',
        prefer: 'bottom',
        mood: 'shy',
        title: 'Immer für dich da!',
        text: 'Wenn du Hilfe brauchst, findest du mich immer hier oben rechts. Klick auf „Von vorn ↺“ oder starte deine Anmeldung.',
      }
    );

    return steps;
  }, [loginTourMode]);

  const closeLoginTour = () => {
    localStorage.setItem(LOGIN_TOUR_SEEN_KEY, '1');
    setLoginTourActive(false);
  };

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="bg-white rounded-3xl px-8 py-7 border border-[#d8e6df] shadow-sm text-center">
          <div className="w-18 h-20 mx-auto mb-3 flex items-center justify-center drop-shadow-[0_8px_14px_rgba(11,37,69,0.16)] animate-mascot-float">
            <MascotAvatar mood="happy" className="w-full h-full" />
          </div>
          <p className="text-sm font-semibold text-[#0b2545]">
            Lernplattform 3BT1 wird geladen...
          </p>
        </div>
      </div>
    );
  }

  if (!user && !isEarlyAccess && !isTeacher) {
    return (
      <>
        <LoginView
          mode={authMode}
          onModeChange={(nextMode) => setAuthMode(nextMode)}
          onStartTour={(mode) => {
            setAuthMode(mode);
            setTourJump({ index: 0, key: Date.now() });
            setLoginTourActive(true);
          }}
          onSkipTour={closeLoginTour}
          onRegisterSuccess={() => {
            if (loginTourActive) {
              setTourJump({ index: 2, key: Date.now() });
            }
          }}
        />
        <TourOverlay
          steps={loginTourSteps}
          active={loginTourActive}
          loopOnFinish
          finishLabel={loginTourMode === 'register' ? 'Zum Anmelden →' : undefined}
          onFinishAction={
            loginTourMode === 'register'
              ? () => {
                  setAuthMode('login');
                  setTourJump({ index: 2, key: Date.now() });
                }
              : undefined
          }
          jumpToStep={tourJump}
          onClose={closeLoginTour}
        />
      </>
    );
  }

  if (user && !isVerified) {
    return <VerifyEmailView />;
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="bg-white rounded-3xl px-8 py-7 border border-[#d8e6df] shadow-sm text-center">
          <div className="w-18 h-20 mx-auto mb-3 flex items-center justify-center drop-shadow-[0_8px_14px_rgba(11,37,69,0.16)] animate-mascot-float">
            <MascotAvatar mood="thinking" className="w-full h-full" />
          </div>
          <p className="text-sm font-semibold text-[#0b2545]">
            Dein Klassenprofil wird vorbereitet...
          </p>
        </div>
      </div>
    );
  }

  if (!isAdmin && sanction.status !== 'active') {
    const isBan = sanction.status === 'banned';
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-white rounded-3xl p-7 border border-red-200 shadow-lg text-center animate-card-enter">
          <div className="w-22 h-24 mx-auto mb-3 flex items-center justify-center drop-shadow-[0_8px_14px_rgba(11,37,69,0.18)] animate-mascot-float">
            <MascotAvatar mood={isBan ? 'angry' : 'worried'} className="w-full h-full" />
          </div>
          <span className="inline-block px-3 py-1 rounded-full bg-red-100 text-red-800 text-xs font-extrabold uppercase mb-2">
            {isBan ? 'Account dauerhaft gesperrt' : 'Vorübergehender Timeout'}
          </span>
          <h2 className="text-xl font-bold text-[#0b2545] mb-2">
            {isBan
              ? 'Dein Zugang wurde gesperrt'
              : 'Dein Zugang ist pausiert'}
          </h2>
          {!isBan && sanction.timeoutUntilMs && (
            <p className="text-sm font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2 mb-3">
              Verbleibende Zeit: {formatTimeoutRemaining(sanction.timeoutUntilMs)}
            </p>
          )}
          {sanction.reason && (
            <p className="text-sm text-slate-600 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 mb-4">
              <strong className="text-[#0b2545]">Begründung:</strong> {sanction.reason}
            </p>
          )}
          <p className="text-xs text-slate-500 mb-5">
            Wende dich bei Fragen direkt an deinen Klassen-Admin.
          </p>
          <button
            type="button"
            onClick={logout}
            className="w-full py-2.5 px-4 rounded-xl bg-[#0b2545] text-white text-sm font-semibold cursor-pointer hover:opacity-95"
          >
            Abmelden
          </button>
        </div>
      </div>
    );
  }

  return <Dashboard />;
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <AppShell />
      </AuthProvider>
    </ErrorBoundary>
  );
}
