import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MessageCircle, Send, ShieldCheck, Trash2 } from 'lucide-react';
import {
  deleteClassChatMessage,
  sendClassChatMessage,
  subscribeClassChat,
} from '../services/firestoreService';
import type { ChatMessage, PublicProfile } from '../types';
import { BLUEPRINT_LIMITS, validateChatMessageInput } from '../utils/validation';
import { AvatarCanvas } from './AvatarCanvas';
import { MascotAvatar } from './MascotAvatar';
import { PublicProfileModal } from './PublicProfileModal';

interface ChatViewProps {
  userUid: string | null;
  profile: PublicProfile;
  isAdmin: boolean;
  isEarlyAccess: boolean;
  onRequestLogin: () => void;
}

function formatChatTime(ms: number | undefined): string {
  if (!ms) return 'Gerade eben';
  const date = new Date(ms);
  const now = new Date();
  const sameDay =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  if (sameDay) {
    return new Intl.DateTimeFormat('de-DE', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  }
  return new Intl.DateTimeFormat('de-DE', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function ChatView({
  userUid,
  profile,
  isAdmin,
  isEarlyAccess,
  onRequestLogin,
}: ChatViewProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(Boolean(userUid && !isEarlyAccess));
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [selectedProfileUser, setSelectedProfileUser] = useState<ChatMessage | null>(null);

  const feedEndRef = useRef<HTMLDivElement | null>(null);
  const prevCountRef = useRef(0);

  useEffect(() => {
    if (!userUid || isEarlyAccess) {
      setMessages([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    const unsubscribe = subscribeClassChat(
      (nextMessages) => {
        setMessages(nextMessages);
        setLoading(false);
      },
      () => {
        setErrorMsg('Der Klassen-Chat konnte gerade nicht aktualisiert werden.');
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [userUid, isEarlyAccess]);

  useEffect(() => {
    if (messages.length > prevCountRef.current) {
      feedEndRef.current?.scrollIntoView({ behavior: prevCountRef.current === 0 ? 'auto' : 'smooth' });
    }
    prevCountRef.current = messages.length;
  }, [messages.length]);

  const participantCount = useMemo(() => {
    const uids = new Set(messages.map((m) => m.uid));
    return uids.size;
  }, [messages]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!userUid || isEarlyAccess || sending) return;

    const validationError = validateChatMessageInput(text);
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    setSending(true);
    setErrorMsg(null);
    try {
      await sendClassChatMessage({
        profile,
        isAdmin,
        text,
      });
      setText('');
      window.requestAnimationFrame(() => {
        feedEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      });
    } catch {
      setErrorMsg('Nachricht konnte nicht gesendet werden. Bitte versuche es erneut.');
    } finally {
      setSending(false);
    }
  };

  const handleDelete = async (messageId: string) => {
    if (deletingId) return;
    setDeletingId(messageId);
    setErrorMsg(null);
    try {
      await deleteClassChatMessage(messageId);
    } catch {
      setErrorMsg('Nachricht konnte nicht gelöscht werden.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void handleSend();
    }
  };

  return (
    <section aria-label="Klassen-Chat">
      <div className="bg-gradient-to-br from-[#0b2545] via-[#0d9488] to-[#16a34a] text-white p-5 sm:p-7 rounded-3xl mb-4 sm:mb-6 shadow-md flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold mb-1 flex items-center gap-2">
            <MessageCircle className="w-6 h-6 shrink-0" />
            <span>Klassen-Chat 3BT1</span>
          </h2>
          <p className="text-xs sm:text-sm text-white/90 max-w-2xl">
            Tausche dich in Echtzeit mit allen angemeldeten Mitschülerinnen,
            Mitschülern und Admins über Tests, Fragen und Mitschriften aus.
          </p>
        </div>
        {userUid && !isEarlyAccess && (
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/15 border border-white/25 text-xs font-bold self-start sm:self-center shrink-0 tabular-nums">
            <span className="w-2 h-2 rounded-full bg-emerald-300" />
            <span>
              {messages.length} Nachrichten
              {participantCount > 0 ? ` · ${participantCount} aktiv` : ''}
            </span>
          </div>
        )}
      </div>

      {isEarlyAccess || !userUid ? (
        <div className="max-w-2xl mx-auto bg-white rounded-3xl p-6 sm:p-8 border border-[#d8e6df] shadow-sm text-center space-y-4">
          <div className="w-20 h-22 mx-auto flex items-center justify-center drop-shadow-[0_8px_14px_rgba(11,37,69,0.16)] animate-mascot-float">
            <MascotAvatar mood="happy" className="w-full h-full" />
          </div>
          <h3 className="font-display text-lg font-bold text-[#0b2545]">
            Anmeldung für den Klassen-Chat nötig
          </h3>
          <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
            Im Klassen-Chat schreiben nur angemeldete 3BT1-Accounts miteinander,
            damit man immer sieht, von wem eine Nachricht kommt. Melde dich kurz an,
            um mitzuschreiben!
          </p>
          <button
            type="button"
            onClick={onRequestLogin}
            className="inline-flex items-center justify-center min-h-[44px] px-6 rounded-xl bg-[#0b2545] hover:bg-[#133868] text-white text-sm font-semibold cursor-pointer"
          >
            Zur Anmeldung / Registrierung
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-[#d8e6df] shadow-sm flex flex-col h-[calc(100dvh-18.5rem)] min-h-[420px] max-h-[680px] overflow-hidden">
          <div
            className="flex-1 overflow-y-auto p-3.5 sm:p-5 space-y-3 bg-[#f7faf9]"
            aria-live="polite"
            aria-label="Nachrichtenverlauf"
          >
            {loading ? (
              <div className="py-12 text-center text-sm text-slate-500">
                Nachrichten werden geladen...
              </div>
            ) : messages.length === 0 ? (
              <div className="py-10 px-4 text-center">
                <div className="w-18 h-20 mx-auto mb-3 flex items-center justify-center animate-mascot-float">
                  <MascotAvatar mood="excited" className="w-full h-full" />
                </div>
                <h3 className="text-base font-bold text-[#0b2545] mb-1">
                  Noch keine Nachrichten im Klassen-Chat
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 max-w-sm mx-auto">
                  Schreib als Erste oder Erster hallo oder frag direkt nach einem
                  Testthema!
                </p>
              </div>
            ) : (
              messages.map((msg) => {
                const isOwn = msg.uid === userUid;
                const canDelete = isOwn || isAdmin;
                return (
                  <div
                    key={msg.id}
                    className={`flex items-end gap-2.5 ${
                      isOwn ? 'flex-row-reverse' : 'flex-row'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedProfileUser(msg)}
                      aria-label={`Profil von ${msg.authorName} öffnen`}
                      title={`Profil von ${msg.authorName} ansehen`}
                      className="rounded-full shrink-0 cursor-pointer hover:ring-2 hover:ring-[#0d9488] transition-all focus:outline-none focus:ring-2 focus:ring-[#0d9488]"
                    >
                      <AvatarCanvas
                        avatar={{
                          avatarMode: msg.avatarMode,
                          avatarOutfit: msg.avatarOutfit,
                          avatarHair: msg.avatarHair,
                          avatarEyes: msg.avatarEyes,
                          avatarMouth: msg.avatarMouth,
                          avatarPortraitId: msg.avatarPortraitId,
                        }}
                        className="w-8 h-8 sm:w-9 sm:h-9 shrink-0"
                      />
                    </button>

                    <div
                      className={`max-w-[82%] sm:max-w-[72%] flex flex-col ${
                        isOwn ? 'items-end' : 'items-start'
                      }`}
                    >
                      <div
                        className={`flex items-center gap-1.5 flex-wrap mb-1 px-1 ${
                          isOwn ? 'justify-end' : 'justify-start'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedProfileUser(msg)}
                          aria-label={`Profil von ${msg.authorName} öffnen`}
                          className="text-xs font-bold text-[#0b2545] hover:text-[#0d9488] hover:underline cursor-pointer text-left"
                        >
                          {msg.authorName}
                        </button>
                        {msg.authorIsAdmin && (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-[#0b2545] text-white text-[10px] font-bold">
                            <ShieldCheck className="w-2.5 h-2.5" />
                            Admin
                          </span>
                        )}
                        {msg.authorTitle && (
                          <span
                            className={`player-title text-[10px] py-0.5 px-2 ${
                              msg.authorTitleGlow || 'glow-cyber'
                            }`}
                          >
                            {msg.authorTitle}
                          </span>
                        )}
                      </div>

                      <div
                        className={`group relative px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed shadow-2xs border ${
                          isOwn
                            ? 'bg-[#0b2545] text-white border-[#0b2545] rounded-br-sm'
                            : 'bg-white text-[#0f172a] border-[#d8e6df] rounded-bl-sm'
                        }`}
                      >
                        <p className="whitespace-pre-wrap break-words">{msg.text}</p>
                        <div
                          className={`mt-1.5 flex items-center justify-between gap-3 text-[11px] ${
                            isOwn ? 'text-white/75' : 'text-slate-400'
                          }`}
                        >
                          <span className="tabular-nums">
                            {formatChatTime(msg.createdAtMs)}
                          </span>
                          {canDelete && (
                            <button
                              type="button"
                              onClick={() => handleDelete(msg.id)}
                              disabled={deletingId === msg.id}
                              aria-label="Nachricht löschen"
                              title="Nachricht löschen"
                              className={`inline-flex items-center justify-center min-w-[32px] min-h-[32px] -my-1 -mr-1 rounded-lg transition-colors cursor-pointer disabled:opacity-50 ${
                                isOwn
                                  ? 'text-white/80 hover:text-white hover:bg-white/15'
                                  : 'text-slate-400 hover:text-red-600 hover:bg-red-50'
                              }`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={feedEndRef} />
          </div>

          <form
            onSubmit={handleSend}
            className="border-t border-[#d8e6df] bg-white p-3 sm:p-4 space-y-2"
          >
            {errorMsg && (
              <div
                role="alert"
                className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2"
              >
                {errorMsg}
              </div>
            )}

            <div className="flex items-end gap-2">
              <div className="flex-1 relative">
                <label htmlFor="class-chat-input" className="sr-only">
                  Nachricht an die Klasse schreiben
                </label>
                <textarea
                  id="class-chat-input"
                  rows={1}
                  maxLength={BLUEPRINT_LIMITS.CHAT_TEXT_MAX}
                  value={text}
                  onChange={(e) => {
                    if (errorMsg) setErrorMsg(null);
                    setText(e.target.value);
                  }}
                  onKeyDown={handleKeyDown}
                  placeholder="Schreib etwas in den Klassen-Chat..."
                  className="w-full min-h-[44px] max-h-28 resize-y px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm bg-[#f9fbfa] focus:bg-white focus:outline-none focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20"
                />
              </div>

              <button
                type="submit"
                id="class-chat-send-btn"
                disabled={sending || !text.trim()}
                aria-label="Nachricht senden"
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] px-4 rounded-xl bg-gradient-to-r from-[#0b2545] via-[#0d9488] to-[#16a34a] text-white font-semibold text-sm cursor-pointer hover:opacity-95 disabled:opacity-50 shrink-0"
              >
                <Send className="w-4 h-4" />
                <span className="hidden sm:inline">
                  {sending ? 'Sendet...' : 'Senden'}
                </span>
              </button>
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-400 px-1">
              <span>Enter zum Senden · Shift+Enter für neue Zeile</span>
              <span className="tabular-nums">
                {text.trim().length}/{BLUEPRINT_LIMITS.CHAT_TEXT_MAX}
              </span>
            </div>
          </form>
        </div>
      )}

      <PublicProfileModal
        target={selectedProfileUser}
        onClose={() => setSelectedProfileUser(null)}
      />
    </section>
  );
}
