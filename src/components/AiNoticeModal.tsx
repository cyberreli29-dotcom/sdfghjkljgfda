import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BookOpenCheck,
  ChevronDown,
  ChevronUp,
  Info,
  Scale,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';

interface AiNoticeModalProps {
  open: boolean;
  onClose: () => void;
}

interface ComplianceSection {
  number: string;
  articleRef: string;
  title: string;
  paragraphs: string[];
}

const EU_AI_COMPLIANCE_SECTIONS: ComplianceSection[] = [
  {
    number: '01',
    articleRef: 'Verordnung (EU) 2024/1689 · Überblick & Einordnung',
    title: 'Rechtsrahmen des Europäischen Gesetzes über künstliche Intelligenz (EU AI Act)',
    paragraphs: [
      'Die Europäische Union hat mit der Verordnung (EU) 2024/1689 („Gesetz über künstliche Intelligenz“ bzw. EU AI Act) weltweit den ersten umfassenden Rechtsrahmen für Entwicklung, Bereitstellung und Nutzung von KI-Systemen geschaffen. Ziel dieser Richtlinien und Verordnungen ist es, Grundrechte, Transparenz, Sicherheit, Datenschutz und menschliche Selbstbestimmung innerhalb der Union verbindlich zu schützen.',
      'Der EU AI Act stuft KI-Anwendungen nach einem risikobasierten Ansatz ein (unannehmbares Risiko, hohes Risiko, begrenztes Risiko mit Transparenzpflichten und minimales Risiko). Die Lernplattform 3BT1 orientiert sich vollumfänglich an diesen europäischen Vorgaben: Es werden ausdrücklich keine verbotenen Praktiken (Artikel 5) wie manipulative Verhaltenssteuerung, Emotionserkennung zur Leistungsbewertung oder Social Scoring eingesetzt. Zudem treffen auf dieser Plattform keine KI-Systeme verbindliche Prüfungs-, Zulassungs- oder Versetzungsentscheidungen im Sinne von Anhang III (Hochrisiko-KI im Bildungsbereich).',
    ],
  },
  {
    number: '02',
    articleRef: 'Artikel 50 EU AI Act · Transparenzpflichten',
    title: 'Klare Kennzeichnung KI-generierter und KI-gestützter Lerninhalte',
    paragraphs: [
      'Gemäß Artikel 50 der Verordnung (EU) 2024/1689 besteht eine ausdrückliche Transparenzpflicht, sobald Nutzerinnen und Nutzer mit synthetisch erzeugten oder mithilfe künstlicher Intelligenz generierten Texten, Bildern, Audio- oder Lernhilfen interagieren.',
      'Auf der Lernplattform 3BT1 kennzeichnen und legen wir deshalb offen, dass der überwiegende Teil der aufbereiteten Lernzusammenfassungen, Mindmap-Strukturen, Karteikarten, Probetest-Fragen, offenen Bewertungs-Hinweise sowie ausgewählte Illustrationen mithilfe generativer KI-Modelle erstellt, strukturiert oder sprachlich ausgearbeitet wurde. Davon klar abgegrenzt bleiben hochgeladene Original-Unterrichtsfolien (1:1), Original-Audioaufnahmen aus dem Unterricht sowie von Lehrpersonen bereitgestellte Primärdokumente.',
    ],
  },
  {
    number: '03',
    articleRef: 'Artikel 4 EU AI Act · KI-Kompetenz (AI Literacy)',
    title: 'Förderung von KI-Kompetenz und kritischem Prüfen im Schulalltag',
    paragraphs: [
      'Artikel 4 des EU AI Act verpflichtet Betreiber und Anbieter von KI-gestützten Anwendungen dazu, ein angemessenes Maß an KI-Kompetenz zu fördern. Für unsere Klasse 3BT1 bedeutet das: KI ist ein starkes Werkzeug zur Strukturierung und Wiederholung von Lernstoff, ersetzt aber niemals eigenständiges Verstehen, fachliches Nachdenken und den Abgleich mit verlässlichen Quellen.',
      'Sprachmodelle und generative KI-Systeme berechnen Wahrscheinlichkeiten für Wort- und Bildfolgen und besitzen kein echtes Weltverständnis. Daher können selbst bei sorgfältig geprüften Eingaben sachliche Ungenauigkeiten, verwechselte Fachbegriffe, unvollständige Herleitungen oder sogenannte „Halluzinationen“ auftreten. Prüfe prüfungsrelevante Definitionen, Formeln, lateinische Fachbegriffe und Diagramm-Beschriftungen immer zusätzlich anhand der Original-PowerPoint-Folien und der Vorgaben aus dem Unterricht.',
    ],
  },
  {
    number: '04',
    articleRef: 'Artikel 14 & Qualitätssicherung · Menschliche Aufsicht',
    title: 'Menschliche Kontrolle (Human-in-the-Loop) bei Probetests & Notenschätzungen',
    paragraphs: [
      'Alle Bewertungen in Probetests, automatische Auswertungen offener Antwortfelder über Schlüsselbegriffe sowie geschätzte Orientierungsnoten (Notenskala 1 bis 5) und Rückmeldungen des Maskottchens dienen ausschließlich der unverbindlichen Selbstkontrolle beim Üben.',
      'Im Sinne von Artikel 14 (Menschliche Aufsicht) behält stets der Mensch das letzte Wort: Offizielle Leistungsfeststellungen, Schularbeiten, Tests und Zeugnisnoten werden ausschließlich von den zuständigen Lehrkräften beurteilt. Solltest du innerhalb einer Lerneinheit einen fachlichen Fehler in einem Text, einer Frage oder einer Abbildung entdecken, verlasse dich auf das Originalmaterial und melde den Hinweis gerne weiter, damit der Inhalt manuell korrigiert werden kann.',
    ],
  },
  {
    number: '05',
    articleRef: 'Verordnung (EU) 2016/679 · DSGVO & Datensparsamkeit',
    title: 'Europäischer Datenschutz, Zweckbindung und Schutz von Schülerdaten',
    paragraphs: [
      'Die Einhaltung der EU-KI-Richtlinien geht Hand in Hand mit der Datenschutz-Grundverordnung (DSGVO / Verordnung (EU) 2016/679). Auf dieser Plattform werden nur die für den Klassenbetrieb notwendigen Profildaten (Anmeldename, Lernfortschritt, freiwillige Klassen-Chat-Beiträge und Spenden-Uploads) verarbeitet.',
      'Es findet kein Profiling zu kommerziellen Zwecken und kein Verkauf personenbezogener Daten statt. Lernstände, Testergebnisse und Chat-Nachrichten werden nicht verwendet, um öffentliche KI-Modelle mit privaten Schülerdaten zu trainieren.',
    ],
  },
  {
    number: '06',
    articleRef: 'Richtlinie (EU) 2019/790 · Urheberrecht & Quellenachtung',
    title: 'Umgang mit Unterrichtsmaterialien, Originalfolien und geistigem Eigentum',
    paragraphs: [
      'Im Einklang mit den europäischen Urheberrechtsvorgaben (Richtlinie (EU) 2019/790 sowie dem Prinzip der Quellentransparenz für Trainings- und Arbeitsmaterialien) wird die Plattform ausschließlich im geschützten schulischen Klassenrahmen zu nicht-kommerziellen Lernzwecken genutzt.',
      'Alle eingebundenen Unterrichtsfolien, verlinkten NotebookLM-Sets und Audioaufnahmen stammen aus dem Unterrichtskontext der Klasse 3BT1 und bleiben in ihrer Originalform als Referenz erhalten, während KI-erzeugte Zusammenfassungen, Übungsaufgaben und Visualisierungen ergänzend darauf aufbauen.',
    ],
  },
  {
    number: '07',
    articleRef: 'Chancengleichheit, Fairness & laufende Aktualisierung',
    title: 'Nichtdiskriminierung, Verlässlichkeit und kontinuierliche Nachbesserung',
    paragraphs: [
      'Die Vorgaben der Europäischen Union verlangen faire, barrierearme und verlässliche digitale Werkzeuge ohne diskriminierende Verzerrungen. Inhalte auf 3BT1 werden laufend überarbeitet, fachlich nachgeschärft und an neue Unterrichtseinheiten angepasst.',
      'Mit der Nutzung dieser Lernplattform erkennst du an, dass KI-generierte Lernhilfen lediglich unterstützenden Charakter besitzen und eine eigenverantwortliche Prüfung anhand der Originalunterlagen nicht ersetzen. Bei Fragen zu Inhalten oder Korrekturen wende dich bitte jederzeit direkt an das Admin-/Ersteller-Team der Plattform.',
    ],
  },
];

export function AiNoticeModal({ open, onClose }: AiNoticeModalProps) {
  const [showFullPolicy, setShowFullPolicy] = useState(false);

  useEffect(() => {
    if (!open) {
      setShowFullPolicy(false);
      return;
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-xs p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-notice-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`w-full bg-white rounded-3xl border border-[#d8e6df] shadow-2xl flex flex-col max-h-[90vh] transition-all duration-200 ${
          showFullPolicy ? 'max-w-2xl' : 'max-w-lg'
        }`}
      >
        {/* Sticky Header */}
        <div className="px-5 sm:px-6 pt-5 pb-4 border-b border-slate-100 flex items-start justify-between gap-3 shrink-0">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center shrink-0">
              <Info className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#0d9488]">
                <Sparkles className="w-3 h-3" />
                Transparenz-Hinweis · 3BT1
              </span>
              <h2
                id="ai-notice-title"
                className="font-display text-lg sm:text-xl font-bold text-[#0b2545] leading-snug"
              >
                Hinweis zu KI-generierten Inhalten
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Hinweis schließen"
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="px-5 sm:px-6 py-4 overflow-y-auto space-y-4 text-sm text-slate-700 leading-relaxed">
          {/* Compact Disclaimer */}
          <div className="rounded-2xl border border-amber-200 bg-amber-50/75 p-4 space-y-2.5">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <p className="text-sm font-semibold text-[#0b2545]">
                Der Großteil der Lernmaterialien auf dieser Plattform ist KI-generiert oder KI-gestützt aufbereitet.
              </p>
            </div>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              Zusammenfassungen, Karteikarten, Probetest-Fragen, Auswertungshinweise, Mindmaps und einzelne Illustrationen wurden mithilfe Künstlicher Intelligenz erstellt.{' '}
              <strong className="text-[#0b2545]">
                KIs können Fehler machen
              </strong>{' '}
              – etwa ungenaue Formulierungen, fehlende Details oder inhaltliche Verwechslungen.
            </p>
          </div>

          <div className="rounded-2xl border border-[#d8e6df] bg-[#f7faf9] p-4 space-y-2 text-xs sm:text-sm text-slate-700">
            <div className="flex items-center gap-2 font-bold text-[#0b2545]">
              <BookOpenCheck className="w-4 h-4 text-[#0d9488] shrink-0" />
              <span>Wichtig für Tests &amp; Schularbeiten</span>
            </div>
            <p>
              Vergleiche prüfungsrelevante Fakten immer mit den{' '}
              <strong className="text-[#0b2545]">1:1 Original-Unterrichtsfolien</strong>, den Audio-Aufnahmen aus dem Unterricht und den Angaben deiner Lehrperson. Geschätzte Noten und Testpunkte sind nur unverbindliche Lernhilfen.
            </p>
          </div>

          {/* Long EU AI Act Compliance Details */}
          {showFullPolicy && (
            <section
              aria-label="Ausführliche Informationen zu den EU-Richtlinien für KI"
              className="pt-2 border-t border-slate-200 space-y-4"
            >
              <div className="rounded-2xl bg-[#0b2545] text-white p-4 sm:p-5 space-y-2">
                <div className="flex items-center gap-2 text-emerald-300 text-xs font-bold uppercase tracking-wider">
                  <Scale className="w-4 h-4 shrink-0" />
                  <span>EU-KI-Verordnung (EU AI Act) &amp; Transparenzerklärung</span>
                </div>
                <h3 className="font-display text-base sm:text-lg font-bold leading-snug">
                  Einhaltung der europäischen Richtlinien und Verordnungen für Künstliche Intelligenz
                </h3>
                <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                  Nachfolgend findest du die vollständige rechtliche und fachliche Einordnung darüber, wie die 3BT1 Lernplattform die Vorgaben der Europäischen Union – insbesondere die{' '}
                  <strong className="text-white">Verordnung (EU) 2024/1689 (EU AI Act)</strong>, die{' '}
                  <strong className="text-white">DSGVO (Verordnung (EU) 2016/679)</strong> sowie die{' '}
                  <strong className="text-white">Urheberrechtsrichtlinie (EU) 2019/790</strong> – konsequent berücksichtigt und einhält.
                </p>
              </div>

              <div className="space-y-3">
                {EU_AI_COMPLIANCE_SECTIONS.map((sec) => (
                  <article
                    key={sec.number}
                    className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 font-mono text-[11px] font-bold text-[#0f766e] tabular-nums">
                        § {sec.number}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500">
                        {sec.articleRef}
                      </span>
                    </div>
                    <h4 className="font-display text-sm sm:text-base font-bold text-[#0b2545]">
                      {sec.title}
                    </h4>
                    <div className="space-y-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {sec.paragraphs.map((p, idx) => (
                        <p key={idx}>{p}</p>
                      ))}
                    </div>
                  </article>
                ))}
              </div>

              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 flex items-start gap-2.5 text-xs text-slate-700">
                <ShieldCheck className="w-4 h-4 text-[#0d9488] shrink-0 mt-0.5" />
                <p>
                  <strong className="text-[#0b2545]">Stand &amp; Verpflichtung:</strong> Diese Plattform hält sich laufend an die geltenden europäischen Transparenz-, Datenschutz- und Sorgfaltsstandards für digitale Bildungsangebote und wird bei inhaltlichen Rückmeldungen oder Gesetzesanpassungen fortlaufend aktualisiert.
                </p>
              </div>
            </section>
          )}
        </div>

        {/* Sticky Footer */}
        <div className="px-5 sm:px-6 py-4 border-t border-slate-100 bg-slate-50/70 rounded-b-3xl flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowFullPolicy((prev) => !prev)}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 rounded-xl border border-[#d8e6df] bg-white hover:border-[#0d9488] hover:bg-emerald-50/50 text-xs sm:text-sm font-semibold text-[#0b2545] cursor-pointer transition-colors"
          >
            {showFullPolicy ? (
              <>
                <ChevronUp className="w-4 h-4 text-[#0d9488]" />
                <span>Weniger anzeigen</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-4 h-4 text-[#0d9488]" />
                <span>Mehr erfahren (EU-Richtlinien für KI)</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-xl bg-[#0b2545] hover:bg-[#133868] text-white text-xs sm:text-sm font-semibold cursor-pointer transition-colors"
          >
            Verstanden
          </button>
        </div>
      </div>
    </div>
  );
}
