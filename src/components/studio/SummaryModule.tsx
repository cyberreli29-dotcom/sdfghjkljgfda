import React, { useEffect, useState } from 'react';
import { BookOpenCheck, Bone, Heart, Lightbulb, Maximize2, X } from 'lucide-react';
import type { SummarySection, SummaryVisualWidget } from '../../types';
import {
  FrequencyPeriodLab,
  HarmonicSineLab,
  MechanicalWaveLab,
  OscillationTypesLab,
  PendulumIntroLab,
  PhysicsFormulaAndSelfTestWidget,
  SpringAndThreadPendulumLabs,
  SpringPendulumLab,
  ThreadPendulumLab,
} from './PhysicsOscillationLabs';
import {
  TrigArcusLab,
  TrigEquationSolverLab,
  TrigFormulaAndSelfTestWidget,
  TrigGraphsLab,
  TrigIdentityExplorer,
  TrigUnitCircleLab,
  TrigWaveParamsLab,
} from './TrigonometryLabs';
import { RichMathText, WorkedExampleCard } from './MathDisplay';

interface SummaryModuleProps {
  intro: string;
  sections: SummarySection[];
  sourceNote: string;
  summaryKind?: 'bone' | 'connective_tissue' | 'vascular' | 'heart' | 'physics_oscillations' | 'math_trigonometry';
  summaryTitle?: string;
  summaryBadge?: string;
  heroImageUrl?: string;
  heroImageAlt?: string;
}

const IMG_BONE_HERO = '/src/assets/images/anatomy_bone_hero_1797007995497.jpg';

const BONE_TYPE_MATRIX = [
  {
    type: 'Röhrenknochen',
    features:
      'Hohl · 2 verdickte Enden · außen dicht (Kompakta) · innen locker (Spongiosa)',
    examples:
      'Humerus (Oberarm), Ulna (Elle), Radius (Speiche), Femur (Oberschenkel), Tibia (Schienbein), Fibula (Wadenbein)',
  },
  {
    type: 'Kurze Knochen',
    features:
      'Würfel- bis quaderförmig · dünnere Außenschicht · keine scharfe Grenze zu Spongiosa',
    examples:
      'Karpalknochen (Handwurzelknochen), Tarsalknochen (Fußwurzelknochen)',
  },
  {
    type: 'Platte Knochen',
    features: 'Flach, kompakt · feste Außenschicht · schmale Innenschicht',
    examples:
      'Sternum (Brustbein), Scapula (Schulterblatt), Costae (Rippen), Os ilium (Darmbeinschaufel)',
  },
  {
    type: 'Irreguläre Knochen',
    features: 'Unregelmäßig geformt · passen in kein Schema',
    examples: 'Wirbel der Wirbelsäule (Vertebrae)',
  },
  {
    type: 'Sesambeine',
    features:
      'Klein, in Muskelsehnen eingebettet · Anzahl variabel (Ausnahme: Kniescheiben)',
    examples: 'Patella (Kniescheibe)',
  },
];

const CONNECTIVE_TISSUE_MATRIX = [
  {
    type: 'Hyaliner Knorpel',
    features:
      'Bläulich-weiß, glatt, druckelastisch, durchscheinend · keine Blutgefäße (Ernährung per Diffusion über Synovia/Perichondrium)',
    examples:
      'Gelenkflächen, Rippenknorpel, Luftröhre (Trachea), Bronchien, Nasenscheidewand, kindliches Skelett',
  },
  {
    type: 'Elastischer Knorpel',
    features:
      'Gelblich, reich an elastischen Fasern · flexibel & biegeelastisch · kehrt in Ausgangsform zurück',
    examples: 'Ohrmuschel, äußerer Gehörgang, Kehldeckel (Epiglottis)',
  },
  {
    type: 'Faserknorpel',
    features:
      'Dichte Kollagenfaserbündel · extrem zug-, scher- und druckbelastbar',
    examples:
      'Bandscheiben (Anulus fibrosus), Menisken im Kniegelenk, Schambeinfuge (Symphyse)',
  },
  {
    type: 'Lockeres Bindegewebe',
    features:
      'Zellreich, viel Grundsubstanz, lockeres Netz aus Fasern · Verschiebe-, Polster- & Wasserspeicherfunktion',
    examples:
      'Zwischen Organen (Stroma), unter der Haut (Subcutis-Übergang), um Blutgefäße & Nerven',
  },
  {
    type: 'Straffes parallelfaseriges BG',
    features:
      'Extrem faserreich, zellarm · Kollagenfasern verlaufen parallel in Hauptzugrichtung',
    examples: 'Sehnen (Muskel → Knochen), Bänder (Knochen ↔ Knochen)',
  },
  {
    type: 'Straffes geflechtartiges BG',
    features:
      'Dichte, geflechtartig gekreuzte Kollagenfasern · hält Zugkräften aus verschiedenen Richtungen stand',
    examples:
      'Lederhaut (Dermis), Organkapseln, Gelenkkapseln, harte Hirnhaut (Dura mater), Sklera, Herzklappen',
  },
  {
    type: 'Retikuläres Bindegewebe',
    features:
      'Dreidimensionales Netzwerk aus Retikulumzellen & Gitterfasern · Bildungs- & Aufenthaltsort von Abwehrzellen',
    examples: 'Rotes Knochenmark, Lymphknoten, Milz, Mandeln',
  },
];

const VASCULAR_TYPE_MATRIX = [
  {
    type: 'Arterien (z. B. Aorta, A. pulmonalis)',
    features:
      'Führen vom Herzen weg · sehr dicke Tunica media (glatte Muskulatur + elastische Fasern) · Windkesselfunktion',
    examples:
      'Aorta (O₂-reich, Körperkreislauf) · A. pulmonalis (O₂-arm, Lungenkreislauf)',
  },
  {
    type: 'Venen (z. B. V. cava, Beinvenen)',
    features:
      'Führen zum Herzen hin · dünnere Tunica media · Venenklappen in der Intima · Muskelpumpe (Insuffizienz → Varikosis)',
    examples:
      'V. cava superior/inferior (O₂-arm) · V. pulmonalis (O₂-reich)',
  },
  {
    type: 'Kontinuierliche Kapillaren (Typ A)',
    features:
      'Geschlossenes Endothel (Tight & Adherens Junctions) · enger Interzellularspalt · durchgehende Basalmembran',
    examples:
      'Skelettmuskel, Herzmuskel, Lunge, Gehirn (Blut-Hirn-Schranke)',
  },
  {
    type: 'Fenestrierte Kapillaren (Typ B)',
    features:
      'Endothel mit großen Poren (Fenestrae) + Interzellularspalten · durchgehende Basalmembran',
    examples: 'Nierenglomeruli, Darmschleimhaut, endokrine Drüsen',
  },
  {
    type: 'Diskontinuierliche Kapillaren (Typ C)',
    features:
      'Lückenhafte Basalmembran · große inter- und intrazelluläre Lücken & breite Spalten',
    examples: 'Leber, Milz, rotes Knochenmark',
  },
  {
    type: 'Sonderschaltungen & Vasa Vasorum',
    features:
      'Pfortadersystem (2 Kapillarnetze) · AV-, arterielle & venöse Anastomosen · Wandversorgung über VVI, VVE & VVV',
    examples:
      'Darm → Leber (Pfortader) · Haut-AV-Anastomose · Wand großer Arterien/Venen',
  },
];

const HEART_VALVES_MATRIX = [
  {
    type: 'Trikuspidalklappe',
    features:
      'Segelklappe (AV-Klappe) · 3 Segel · verankert über Sehnenfäden (Chordae tendineae) am Papillarmuskel · öffnet in der Diastole (Füllungsphase)',
    examples: 'Zwischen Atrium dextrum (rechter Vorhof) & Ventriculus dexter (rechte Kammer)',
  },
  {
    type: 'Pulmonalklappe',
    features:
      'Taschenklappe (Semilunarklappe) · 3 halbmondförmige Taschen · keine Sehnenfäden · öffnet in der Systole (Austreibungsphase)',
    examples: 'Ausgang Ventriculus dexter → Pulmonalarterien Richtung Lunge',
  },
  {
    type: 'Mitralklappe (Bikuspidalklappe)',
    features:
      'Segelklappe (AV-Klappe) · 2 Segel („Bischofsmütze“) · stärkste Verankerung an Sehnenfäden & Papillarmuskeln · öffnet in der Diastole',
    examples: 'Zwischen Atrium sinistrum (linker Vorhof) & Ventriculus sinister (linke Kammer)',
  },
  {
    type: 'Aortenklappe',
    features:
      'Taschenklappe (Semilunarklappe) · 3 Taschen · direkt dahinter entspringen die beiden Herzkranzarterien · öffnet in der Systole',
    examples: 'Ausgang Ventriculus sinister → Aorta (Körperkreislauf)',
  },
];

const HEART_FLOW_RIGHT = [
  { label: 'Hohlvenen', detail: 'Vena cava superior & inferior bringen O₂-armes Blut aus oberem und unterem Körper.' },
  { label: 'Atrium dextrum', detail: 'Rechter Vorhof sammelt Körperblut (und venöses Herzblut aus dem Sinus coronarius).' },
  { label: 'Trikuspidalklappe', detail: 'Segelklappe mit 3 Segeln öffnet bei entspannter Kammer in den rechten Ventrikel.' },
  { label: 'Ventriculus dexter', detail: 'Rechte Kammer pumpt mit moderatem Druck (~25–32 mmHg) durch den Lungenkreislauf.' },
  { label: 'Pulmonalklappe', detail: 'Taschenklappe am Kammerausgang; verhindert Rückstrom aus der Lungenarterie in der Diastole.' },
  { label: 'Pulmonalarterien → Lunge', detail: 'Führen O₂-armes Blut vom Herzen weg zur Lunge — hier erfolgt der Gasaustausch.' },
];

const HEART_FLOW_LEFT = [
  { label: 'Pulmonalvenen', detail: 'Vier Lungenvenen führen frisch mit Sauerstoff angereichertes Blut aus der Lunge zum Herzen.' },
  { label: 'Atrium sinistrum', detail: 'Linker Vorhof nimmt das O₂-reiche Blut aus der Lunge auf.' },
  { label: 'Mitralklappe', detail: 'Zweizipflige Segelklappe (Bikuspidalklappe) öffnet während der Füllungsphase.' },
  { label: 'Ventriculus sinister', detail: 'Linke Kammer mit ~3× dickerem Myokard baut bis zu 125 mmHg Spitzendruck auf.' },
  { label: 'Aortenklappe', detail: 'Taschenklappe öffnet in der Austreibungsphase, sobald der Kammerdruck den Aortendruck übersteigt.' },
  { label: 'Aorta → Körper', detail: 'Über Aortenbogen (Kopf-Hals & Arme) und Bauchaorta gelangt O₂-reiches Blut in alle Organe.' },
];

const HEART_CYCLE_PHASES = [
  {
    id: 'anspannung',
    phaseGroup: 'Systole (Anspannung)',
    title: '1. Anspannungsphase',
    myocardium: 'Myokard spannt sich stark an (Druck steigt links rasant auf ~80 mmHg)',
    avValves: 'Geschlossen (1. Herzton · Sehnenfäden gespannt)',
    semiValves: 'Noch geschlossen',
    pressureNote: 'Linker Ventrikel steigt steil an · Aorta bleibt bei ~80 mmHg',
    summary: 'Alle 4 Herzklappen sind kurzzeitig gleichzeitig geschlossen, bis der Kammerdruck die Taschenklappen aufdrückt.',
  },
  {
    id: 'austreibung',
    phaseGroup: 'Systole (Auswurf)',
    title: '2. Austreibungsphase',
    myocardium: 'Myokard kontrahiert maximal',
    avValves: 'Geschlossen (Papillarmuskeln sichern Segel)',
    semiValves: 'Geöffnet (Pulmonal- & Aortenklappe)',
    pressureNote: 'Linker Ventrikel ~125 mmHg · Aorta ~120 mmHg · Rechte Kammer ~25–32 mmHg',
    summary: 'Blut strömt aus beiden Kammern gleichzeitig in Lungenarterie und Aorta.',
  },
  {
    id: 'entspannung',
    phaseGroup: 'Diastole (Entspannung)',
    title: '3. Entspannungsphase',
    myocardium: 'Myokard erschlafft — Kammerdruck fällt steil ab',
    avValves: 'Noch geschlossen',
    semiValves: 'Geschlossen (2. Herzton)',
    pressureNote: 'Aorta fällt dank Windkessel nur auf ~80 mmHg · Kammer sinkt Richtung 0–5 mmHg',
    summary: 'Taschenklappen schlagen zu; erst kurz danach öffnet der sinkende Kammerdruck die Segelklappen.',
  },
  {
    id: 'fuellung',
    phaseGroup: 'Diastole (Füllung)',
    title: '4. Füllungsphase',
    myocardium: 'Kammermyokard weitgehend entspannt; Vorhöfe werfen am Ende nach',
    avValves: 'Geöffnet (Trikuspidal- & Mitralklappe · Sehnenfäden locker)',
    semiValves: 'Geschlossen',
    pressureNote: 'Linker Vorhof ~8–12 mmHg > Kammer ~2–8 mmHg · Koronargefäße optimal durchblutet',
    summary: 'Blut fließt aus beiden Vorhöfen in die Kammern und füllt das Schlagvolumen für den nächsten Zyklus.',
  },
] as const;

const HEART_CONDUCTION_CHAIN = [
  { step: '01', name: 'Sinusknoten', detail: 'Primärer Schrittmacher im rechten Vorhof (autonomer Grundtakt).' },
  { step: '02', name: 'AV-Knoten', detail: 'Kurze Verzögerung am Vorhofboden, damit sich Kammern erst füllen.' },
  { step: '03', name: 'His-Bündel', detail: 'Einzige elektrische Brücke durch die bindegewebige Klappenebene.' },
  { step: '04', name: 'Rechter & Linker Kammerschenkel', detail: 'Leiten Erregung entlang des Septums bis zur Herzspitze.' },
  { step: '05', name: 'Purkinje-Fasern', detail: 'Verteilen Impuls von unten nach oben an die Kammermuskulatur.' },
];

function HeartFlowPathwayWidget() {
  const [circuit, setCircuit] = useState<'right' | 'left'>('right');
  const [activeIdx, setActiveIdx] = useState(0);
  const steps = circuit === 'right' ? HEART_FLOW_RIGHT : HEART_FLOW_LEFT;
  const activeStep = steps[activeIdx] || steps[0];

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div>
          <p className="text-xs font-semibold text-[#0d9488]">
            Interaktiver Blutweg · Folie 7 &amp; 8
          </p>
          <h5 className="font-display text-base font-bold text-[#0b2545] mt-0.5">
            Durchgangsstationen im rechten &amp; linken Herzen
          </h5>
        </div>
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => {
              setCircuit('right');
              setActiveIdx(0);
            }}
            className={`px-3 min-h-[36px] rounded-lg text-xs font-bold cursor-pointer transition-colors ${
              circuit === 'right'
                ? 'bg-[#0284c7] text-white'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            Rechtsweg (O₂-arm)
          </button>
          <button
            type="button"
            onClick={() => {
              setCircuit('left');
              setActiveIdx(0);
            }}
            className={`px-3 min-h-[36px] rounded-lg text-xs font-bold cursor-pointer transition-colors ${
              circuit === 'left'
                ? 'bg-[#b91c1c] text-white'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            Linksweg (O₂-reich)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
        {steps.map((st, idx) => {
          const isSelected = idx === activeIdx;
          return (
            <button
              key={st.label}
              type="button"
              onClick={() => setActiveIdx(idx)}
              className={`text-left rounded-xl border p-2.5 min-h-[56px] cursor-pointer transition-colors ${
                isSelected
                  ? circuit === 'right'
                    ? 'bg-sky-50 border-sky-500 text-sky-950'
                    : 'bg-rose-50 border-rose-500 text-rose-950'
                  : 'bg-white border-slate-200 text-slate-700 hover:border-[#0d9488]'
              }`}
            >
              <div className="font-mono text-[11px] font-bold text-slate-400 tabular-nums">
                0{idx + 1}
              </div>
              <div className="font-display text-xs font-bold leading-snug mt-0.5">
                {st.label}
              </div>
            </button>
          );
        })}
      </div>

      <div
        className={`rounded-xl border p-3.5 text-xs sm:text-sm ${
          circuit === 'right'
            ? 'border-sky-200 bg-sky-50/70 text-sky-950'
            : 'border-rose-200 bg-rose-50/70 text-rose-950'
        }`}
      >
        <strong className="font-display font-bold">{activeStep.label}: </strong>
        <span>{activeStep.detail}</span>
      </div>
    </div>
  );
}

function HeartCycleConductionWidget() {
  const [phaseId, setPhaseId] = useState<(typeof HEART_CYCLE_PHASES)[number]['id']>('austreibung');
  const current =
    HEART_CYCLE_PHASES.find((p) => p.id === phaseId) || HEART_CYCLE_PHASES[0];

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5 space-y-4">
      <div>
        <p className="text-xs font-semibold text-[#0d9488]">
          Interaktiver Zyklus- &amp; Takt-Explorer · Folie 9 &amp; 10
        </p>
        <h5 className="font-display text-base font-bold text-[#0b2545] mt-0.5">
          Herzzyklus (Klappen &amp; Druck) + Erregungsleitung
        </h5>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        {HEART_CYCLE_PHASES.map((phase) => {
          const active = phase.id === current.id;
          return (
            <button
              key={phase.id}
              type="button"
              onClick={() => setPhaseId(phase.id)}
              className={`text-left rounded-xl border p-3 min-h-[56px] cursor-pointer transition-colors ${
                active
                  ? 'bg-[#0b2545] text-white border-[#0b2545] shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-[#0d9488]'
              }`}
            >
              <div
                className={`text-[11px] font-semibold ${
                  active ? 'text-emerald-300' : 'text-[#0d9488]'
                }`}
              >
                {phase.phaseGroup}
              </div>
              <div className="font-display text-xs sm:text-sm font-bold mt-0.5">
                {phase.title}
              </div>
            </button>
          );
        })}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
        <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
          {current.summary}
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
          <div className="rounded-lg bg-slate-50 border border-slate-200/80 p-2.5">
            <span className="font-semibold text-slate-500 block">Herzmuskel (Myokard)</span>
            <span className="font-semibold text-[#0b2545]">{current.myocardium}</span>
          </div>
          <div className="rounded-lg bg-slate-50 border border-slate-200/80 p-2.5">
            <span className="font-semibold text-slate-500 block">Druckwerte (Folie 9)</span>
            <span className="font-mono font-semibold text-[#0b2545] tabular-nums">
              {current.pressureNote}
            </span>
          </div>
          <div className="rounded-lg bg-emerald-50/70 border border-emerald-200 p-2.5">
            <span className="font-semibold text-emerald-800 block">Segelklappen (Trikuspidal &amp; Mitral)</span>
            <span className="font-bold text-emerald-950">{current.avValves}</span>
          </div>
          <div className="rounded-lg bg-amber-50/70 border border-amber-200 p-2.5">
            <span className="font-semibold text-amber-800 block">Taschenklappen (Pulmonal &amp; Aorta)</span>
            <span className="font-bold text-amber-950">{current.semiValves}</span>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-3.5 space-y-2">
        <div className="text-xs font-bold text-amber-950">
          Reihenfolge der elektrischen Erregungsleitung (Folie 10):
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
          {HEART_CONDUCTION_CHAIN.map((node) => (
            <div
              key={node.step}
              className="rounded-lg bg-white border border-amber-200/80 p-2.5 space-y-0.5"
            >
              <div className="font-mono text-[11px] font-bold text-[#0d9488] tabular-nums">
                {node.step}
              </div>
              <div className="font-display text-xs font-bold text-[#0b2545]">
                {node.name}
              </div>
              <p className="text-[11px] text-slate-600 leading-snug">{node.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

interface MatrixRow {
  type: string;
  features: string;
  examples: string;
}

function ChapterMatrixTable({
  eyebrow,
  title,
  colHeadType,
  colHeadExamples,
  rows,
}: {
  eyebrow: string;
  title: string;
  colHeadType: string;
  colHeadExamples: string;
  rows: MatrixRow[];
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5 space-y-4">
      <div>
        <p className="text-xs font-semibold text-[#0d9488]">{eyebrow}</p>
        <h5 className="font-display text-base sm:text-lg font-bold text-[#0b2545] mt-0.5">
          {title}
        </h5>
      </div>

      {/* Mobile Cards */}
      <div className="grid grid-cols-1 gap-3 md:hidden">
        {rows.map((row, idx) => (
          <div
            key={row.type}
            className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-1.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-display font-bold text-sm text-[#0b2545]">
                {row.type}
              </span>
              <span className="font-mono text-xs font-bold text-[#0d9488] tabular-nums">
                0{idx + 1}
              </span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">{row.features}</p>
            <p className="text-xs font-semibold text-[#0b2545] pt-1 border-t border-slate-100">
              Vorkommen / Beispiele: {row.examples}
            </p>
          </div>
        ))}
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto bg-white rounded-xl border border-slate-200 px-4">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
              <th className="py-3 pr-4">{colHeadType}</th>
              <th className="py-3 px-4">Merkmale</th>
              <th className="py-3 pl-4">{colHeadExamples}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {rows.map((row) => (
              <tr key={row.type} className="align-top">
                <td className="py-3 pr-4 font-display font-bold text-[#0b2545] whitespace-nowrap">
                  {row.type}
                </td>
                <td className="py-3 px-4 text-slate-700 leading-relaxed">
                  {row.features}
                </td>
                <td className="py-3 pl-4 text-slate-800 font-medium leading-relaxed">
                  {row.examples}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ChapterVisualWidget({ widget }: { widget: SummaryVisualWidget }) {
  switch (widget) {
    case 'bone_bkb_ksmk':
      return (
        <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5 space-y-3">
          <div>
            <p className="text-xs font-semibold text-[#0d9488]">
              Eselsbrücken &amp; Schemata
            </p>
            <h5 className="font-display text-base font-bold text-[#0b2545] mt-0.5">
              Bänder &amp; Sehnen sicher unterscheiden
            </h5>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2">
              <svg
                viewBox="0 0 180 48"
                className="w-full h-11"
                role="img"
                aria-label="Schema Knochen Band Knochen"
              >
                <rect
                  x="6"
                  y="10"
                  width="44"
                  height="28"
                  rx="8"
                  fill="#e2d9c8"
                  stroke="#0b2545"
                  strokeWidth="1.8"
                />
                <line
                  x1="50"
                  y1="24"
                  x2="130"
                  y2="24"
                  stroke="#0d9488"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                <rect
                  x="130"
                  y="10"
                  width="44"
                  height="28"
                  rx="8"
                  fill="#e2d9c8"
                  stroke="#0b2545"
                  strokeWidth="1.8"
                />
                <text
                  x="28"
                  y="28"
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill="#0b2545"
                >
                  K
                </text>
                <text
                  x="90"
                  y="15"
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="700"
                  fill="#0d9488"
                >
                  BAND
                </text>
                <text
                  x="152"
                  y="28"
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill="#0b2545"
                >
                  K
                </text>
              </svg>
              <div className="font-mono text-base font-extrabold text-[#0b2545] tracking-wider">
                B-K-B
              </div>
              <div className="text-xs font-semibold text-[#0d9488]">
                Knochen – Band – Knochen
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Straffe Bindegewebsstränge, die zwei Knochen verbinden und Gelenke stabilisieren.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2">
              <svg
                viewBox="0 0 180 48"
                className="w-full h-11"
                role="img"
                aria-label="Schema Knochen Sehne Muskel Sehne Knochen"
              >
                <rect
                  x="4"
                  y="12"
                  width="30"
                  height="24"
                  rx="6"
                  fill="#e2d9c8"
                  stroke="#0b2545"
                  strokeWidth="1.6"
                />
                <line
                  x1="34"
                  y1="24"
                  x2="58"
                  y2="24"
                  stroke="#0d9488"
                  strokeWidth="3.5"
                />
                <ellipse
                  cx="90"
                  cy="24"
                  rx="32"
                  ry="13"
                  fill="#fca5a5"
                  stroke="#b91c1c"
                  strokeWidth="1.6"
                />
                <line
                  x1="122"
                  y1="24"
                  x2="146"
                  y2="24"
                  stroke="#0d9488"
                  strokeWidth="3.5"
                />
                <rect
                  x="146"
                  y="12"
                  width="30"
                  height="24"
                  rx="6"
                  fill="#e2d9c8"
                  stroke="#0b2545"
                  strokeWidth="1.6"
                />
                <text
                  x="90"
                  y="28"
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="700"
                  fill="#7f1d1d"
                >
                  MUSKEL
                </text>
              </svg>
              <div className="font-mono text-base font-extrabold text-[#0b2545] tracking-wider">
                K-S-M-S-K
              </div>
              <div className="text-xs font-semibold text-[#0d9488]">
                Knochen–Sehne–Muskel–Sehne–Knochen
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Übertragen Muskelkraft gezielt auf das Skelett (z. B. Quadrizepssehne mit Patella).
              </p>
            </div>
          </div>
        </div>
      );

    case 'bone_types_matrix':
      return (
        <ChapterMatrixTable
          eyebrow="Vergleichsmatrix · Skelettsystem"
          title="Alle 5 Knochentypen im Überblick"
          colHeadType="Knochentyp"
          colHeadExamples="Lateinische & deutsche Beispiele"
          rows={BONE_TYPE_MATRIX}
        />
      );

    case 'ct_steel_concrete':
      return (
        <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5 space-y-3">
          <div>
            <p className="text-xs font-semibold text-[#0d9488]">
              Aufbauprinzip · Interzellularsubstanz
            </p>
            <h5 className="font-display text-base font-bold text-[#0b2545] mt-0.5">
              Das Stahlbeton-Prinzip der Gewebematrix
            </h5>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-3.5">
            <svg
              viewBox="0 0 360 72"
              className="w-full h-16"
              role="img"
              aria-label="Schema Grundsubstanz als Beton plus Fasern als Zugstahl"
            >
              <rect
                x="6"
                y="10"
                width="136"
                height="52"
                rx="10"
                fill="#e0f2fe"
                stroke="#0284c7"
                strokeWidth="1.6"
              />
              <text
                x="74"
                y="32"
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fill="#0c4a6e"
              >
                Grundsubstanz
              </text>
              <text
                x="74"
                y="48"
                textAnchor="middle"
                fontSize="9.5"
                fill="#0369a1"
              >
                Gel („Beton“) · Druckfest
              </text>

              <text
                x="157"
                y="41"
                textAnchor="middle"
                fontSize="16"
                fontWeight="800"
                fill="#0b2545"
              >
                +
              </text>

              <rect
                x="172"
                y="10"
                width="182"
                height="52"
                rx="10"
                fill="#d1fae5"
                stroke="#0d9488"
                strokeWidth="1.6"
              />
              <line
                x1="184"
                y1="22"
                x2="342"
                y2="22"
                stroke="#0d9488"
                strokeWidth="2.5"
                strokeDasharray="5 3"
              />
              <text
                x="263"
                y="39"
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fill="#065f46"
              >
                3 Faser-Arten („Stahl“)
              </text>
              <text
                x="263"
                y="53"
                textAnchor="middle"
                fontSize="9.5"
                fill="#047857"
              >
                Kollagen · Elastisch · Retikulär
              </text>
            </svg>
          </div>
        </div>
      );

    case 'ct_tissue_matrix':
      return (
        <ChapterMatrixTable
          eyebrow="Vergleichsmatrix · Histologie"
          title="Alle 3 Knorpeltypen &amp; 4 Bindegewebsarten im Überblick"
          colHeadType="Gewebeart"
          colHeadExamples="Typisches Vorkommen im Körper"
          rows={CONNECTIVE_TISSUE_MATRIX}
        />
      );

    case 'vascular_mechanisms':
      return (
        <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5 space-y-3">
          <div>
            <p className="text-xs font-semibold text-[#0d9488]">
              Kernmechanismen · Hämodynamik
            </p>
            <h5 className="font-display text-base font-bold text-[#0b2545] mt-0.5">
              Windkesselfunktion &amp; Venen-Muskelpumpe im Vergleich
            </h5>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-3.5 space-y-1">
              <div className="text-xs sm:text-sm font-bold text-rose-950">
                Arterien · Windkessel
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                <strong>Systole:</strong> Elastische Tunica media dehnt sich und speichert Druck.{' '}
                <strong>Diastole:</strong> Aortenklappe schließt, Wand zieht sich elastisch zusammen →{' '}
                <strong>kontinuierlicher Fluss</strong>.
              </p>
            </div>
            <div className="rounded-xl border border-sky-200 bg-sky-50/80 p-3.5 space-y-1">
              <div className="text-xs sm:text-sm font-bold text-sky-950">
                Venen · Muskelpumpe &amp; Varikosis
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                <strong>Kontraktion:</strong> Obere Klappe auf, untere zu.{' '}
                <strong>Entspannung:</strong> Obere zu gegen Rückfluss. Sinkt die{' '}
                <strong>Wandspannung ↓</strong> → Insuffizienz / schwere Varikosis.
              </p>
            </div>
          </div>
        </div>
      );

    case 'vascular_capillaries':
      return (
        <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5 space-y-3">
          <div>
            <p className="text-xs font-semibold text-[#0d9488]">
              Schnellvergleich · Mikrozirkulation
            </p>
            <h5 className="font-display text-base font-bold text-[#0b2545] mt-0.5">
              Die 3 Kapillartypen nach Durchlässigkeit
            </h5>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
              <div className="text-xs font-bold text-emerald-950">
                A · Kontinuierlich
              </div>
              <p className="text-xs text-slate-700 mt-1 leading-relaxed">
                Tight &amp; Adherens Junctions, <strong>durchgehende Basalmembran</strong> (Muskel, Lunge, Gehirn).
              </p>
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3">
              <div className="text-xs font-bold text-amber-950">
                B · Fenestriert
              </div>
              <p className="text-xs text-slate-700 mt-1 leading-relaxed">
                <strong>Fenestrae (Poren)</strong> + weiterhin durchgehende Basalmembran (Niere, Darm, Drüsen).
              </p>
            </div>
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-3">
              <div className="text-xs font-bold text-indigo-950">
                C · Diskontinuierlich
              </div>
              <p className="text-xs text-slate-700 mt-1 leading-relaxed">
                <strong>Lückenhafte Basalmembran</strong> + große Endothel-Lücken (Leber, Milz, Knochenmark).
              </p>
            </div>
          </div>
        </div>
      );

    case 'vascular_matrix':
      return (
        <ChapterMatrixTable
          eyebrow="Gesamtübersicht · Gefäßsystem"
          title="Alle Blutgefäße, Kapillartypen &amp; Vasa Vasorum"
          colHeadType="Gefäß / Typ"
          colHeadExamples="Beispiele / Organvorkommen"
          rows={VASCULAR_TYPE_MATRIX}
        />
      );

    case 'heart_flow_pathway':
      return <HeartFlowPathwayWidget />;

    case 'heart_valves_matrix':
      return (
        <div className="space-y-4">
          <ChapterMatrixTable
            eyebrow="Vergleichsmatrix · Klappenebene (Folie 5 &amp; 6)"
            title="Alle 4 Herzklappen im Überblick"
            colHeadType="Herzklappe"
            colHeadExamples="Anatomische Lage"
            rows={HEART_VALVES_MATRIX}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 space-y-1">
              <div className="text-xs sm:text-sm font-bold text-emerald-950">
                Geöffnete Segelklappe (Diastole)
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                Sehnenfäden (Chordae tendineae) und Papillarmuskel sind{' '}
                <strong>erschlafft</strong> — Blut strömt frei aus dem Vorhof in die Herzkammer.
              </p>
            </div>
            <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-3.5 space-y-1">
              <div className="text-xs sm:text-sm font-bold text-rose-950">
                Geschlossene Segelklappe (Systole)
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                Kammerdruck drückt Segel zusammen; <strong>Sehnenfäden &amp; Papillarmuskel spannen an</strong>{' '}
                und verhindern ein Zurückschlagen in den Vorhof.
              </p>
            </div>
          </div>
        </div>
      );

    case 'heart_cycle_conduction':
      return <HeartCycleConductionWidget />;

    case 'phys_pendulum_intro':
      return <PendulumIntroLab />;

    case 'phys_freq_calculator':
      return <FrequencyPeriodLab />;

    case 'phys_types_compare':
      return <OscillationTypesLab />;

    case 'phys_harmonic_sine_lab':
      return <HarmonicSineLab />;

    case 'phys_spring_pendulum_lab':
      return <SpringPendulumLab />;

    case 'phys_thread_pendulum_lab':
      return <ThreadPendulumLab />;

    case 'phys_spring_thread_labs':
      return <SpringAndThreadPendulumLabs />;

    case 'phys_wave_lab':
      return <MechanicalWaveLab />;

    case 'phys_formulas_and_quiz':
      return <PhysicsFormulaAndSelfTestWidget />;

    case 'trig_unit_circle_lab':
      return <TrigUnitCircleLab />;

    case 'trig_graphs_lab':
      return <TrigGraphsLab />;

    case 'trig_wave_params_lab':
      return <TrigWaveParamsLab />;

    case 'trig_arcus_lab':
      return <TrigArcusLab />;

    case 'trig_identity_explorer':
      return <TrigIdentityExplorer />;

    case 'trig_equation_solver_lab':
      return <TrigEquationSolverLab />;

    case 'trig_formulas_and_quiz':
      return <TrigFormulaAndSelfTestWidget />;
  }
}

export function SummaryModule({
  intro,
  sections,
  sourceNote,
  summaryKind,
  summaryTitle = 'Aufbau & Funktion unserer Knochen',
  summaryBadge,
  heroImageUrl,
  heroImageAlt,
}: SummaryModuleProps) {
  const [heroErr, setHeroErr] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [zoomedImage, setZoomedImage] = useState<{
    url: string;
    alt: string;
    caption: string;
  } | null>(null);

  const resolvedHeroUrl = heroImageUrl || IMG_BONE_HERO;
  const resolvedHeroAlt =
    heroImageAlt || 'Anatomischer Längsschnitt eines Röhrenknochens';
  const resolvedBadge =
    summaryBadge || `Lernzusammenfassung · ${sections.length} Kapitel`;

  useEffect(() => {
    if (!zoomedImage) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setZoomedImage(null);
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [zoomedImage]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(`summary-${id}`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Visual Intro Split Hero */}
      <div className="bg-white border border-slate-200 rounded-2xl sm:rounded-3xl overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-5 sm:p-8 flex flex-col justify-between gap-5">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-[#0d9488] mb-2">
                <BookOpenCheck className="w-4 h-4 shrink-0" />
                <span>{resolvedBadge}</span>
              </div>
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#0b2545] text-balance leading-tight">
                {summaryTitle}
              </h3>
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed mt-3 max-w-2xl">
                <RichMathText text={intro} />
              </p>
            </div>

            {/* Sequential Chapter Quick Navigation */}
            <div>
              <p className="text-xs font-semibold text-slate-500 mb-2">
                Direkt zum Kapitel springen:
              </p>
              <div className="flex flex-wrap gap-2">
                {sections.map((sec) => (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => scrollToSection(sec.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[40px] rounded-xl border border-slate-200 bg-slate-50 hover:bg-emerald-50 hover:border-[#0d9488] text-xs font-semibold text-[#0b2545] text-left cursor-pointer transition-colors"
                  >
                    <span className="font-mono text-[#0d9488] shrink-0">{sec.number}</span>
                    <span>{sec.title}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#f4f7f6] border-t lg:border-t-0 lg:border-l border-slate-200 relative min-h-[200px] sm:min-h-[260px]">
            {!heroErr ? (
              <img
                src={resolvedHeroUrl}
                alt={resolvedHeroAlt}
                referrerPolicy="no-referrer"
                onError={() => setHeroErr(true)}
                className="w-full h-full object-cover object-center"
              />
            ) : (
              <div className="w-full h-full min-h-[220px] flex flex-col items-center justify-center p-6 text-[#0b2545]">
                {summaryKind === 'heart' ? (
                  <Heart className="w-12 h-12 text-[#0d9488] mb-2" />
                ) : (
                  <Bone className="w-12 h-12 text-[#0d9488] mb-2" />
                )}
                <span className="font-display font-bold text-sm">
                  {summaryTitle}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Sequential Chapters (Images, Key Points, Diagrams & Exam Tips Inside Each Chapter) */}
      <div className="space-y-5 sm:space-y-6">
        {sections.map((section) => (
          <article
            id={`summary-${section.id}`}
            key={section.id}
            data-testid={`summary-chapter-${section.number}`}
            className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-7 space-y-5 scroll-mt-24"
          >
            <div className="border-b border-slate-100 pb-3.5 sm:pb-4">
              <div className="text-xs font-mono font-bold text-[#0d9488] tabular-nums mb-1">
                Kapitel {section.number}
              </div>
              <h4 className="font-display text-lg sm:text-xl font-bold text-[#0b2545]">
                {section.title}
              </h4>
              <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                <RichMathText text={section.lead} />
              </p>
            </div>

            {section.images && section.images.length > 0 && (
              <div
                className={`grid gap-4 ${
                  section.images.length > 1
                    ? 'grid-cols-1 md:grid-cols-2'
                    : 'grid-cols-1'
                }`}
              >
                {section.images.map((img) => {
                  const hasFailed = Boolean(failedImages[img.url]);
                  return (
                    <figure
                      key={img.url}
                      className="rounded-2xl border border-slate-200 bg-[#f8fafc] overflow-hidden"
                    >
                      {!hasFailed ? (
                        <div className="relative group bg-white">
                          <img
                            src={img.url}
                            alt={img.alt}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setFailedImages((prev) => ({
                                ...prev,
                                [img.url]: true,
                              }))
                            }
                            className="w-full max-h-[340px] object-contain mx-auto block"
                          />
                          <button
                            type="button"
                            onClick={() => setZoomedImage(img)}
                            aria-label={`Abbildung vergrößern: ${img.alt}`}
                            className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#0b2545]/85 hover:bg-[#0b2545] text-white text-xs font-semibold opacity-90 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition-opacity cursor-pointer"
                          >
                            <Maximize2 className="w-3.5 h-3.5" />
                            <span>Vergrößern</span>
                          </button>
                        </div>
                      ) : (
                        <div className="w-full min-h-[180px] flex flex-col items-center justify-center p-6 text-slate-500">
                          <Bone className="w-8 h-8 text-[#0d9488] mb-2" />
                          <span className="text-xs text-center max-w-sm">
                            {img.alt}
                          </span>
                        </div>
                      )}
                      <figcaption className="px-4 py-2.5 text-xs text-slate-600 border-t border-slate-200/80 leading-relaxed">
                        <RichMathText text={img.caption} />
                      </figcaption>
                    </figure>
                  );
                })}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
              {section.keyPoints.map((kp, idx) => (
                <div
                  key={idx}
                  className="rounded-xl bg-slate-50/80 border border-slate-200/80 p-4"
                >
                  <h5 className="font-display text-sm font-bold text-[#0b2545]">
                    <RichMathText text={kp.term} />
                  </h5>
                  <div className="text-sm text-slate-700 leading-relaxed mt-1">
                    <RichMathText text={kp.detail} />
                  </div>
                </div>
              ))}
            </div>

            {section.workedExamples && section.workedExamples.length > 0 && (
              <div className="space-y-4">
                {section.workedExamples.map((example) => (
                  <WorkedExampleCard key={example.id} example={example} />
                ))}
              </div>
            )}

            {section.visualWidget && (
              <ChapterVisualWidget widget={section.visualWidget} />
            )}

            {section.examTip && (
              <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 px-4 py-3 flex items-start gap-2.5 text-xs sm:text-sm text-emerald-950">
                <Lightbulb className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <strong className="font-semibold">Prüfungstipp: </strong>
                  <RichMathText text={section.examTip} />
                </div>
              </div>
            )}
          </article>
        ))}
      </div>

      {/* Concise Footer Source Note */}
      <div className="bg-white border border-slate-200 rounded-2xl px-5 py-3.5">
        <p className="text-xs text-slate-500">{sourceNote}</p>
      </div>

      {/* Chapter Illustration Zoom Lightbox */}
      {zoomedImage && (
        <div
          data-no-studio-swipe="true"
          data-testid="summary-image-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={zoomedImage.alt}
          className="fixed inset-0 z-[70] bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setZoomedImage(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-4xl w-full overflow-hidden shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-slate-100">
              <span className="text-xs sm:text-sm font-semibold text-[#0b2545] truncate">
                {zoomedImage.alt}
              </span>
              <button
                type="button"
                onClick={() => setZoomedImage(null)}
                aria-label="Bildansicht schließen"
                className="w-9 h-9 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 flex items-center justify-center text-slate-700 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="bg-[#f8fafc] p-3 sm:p-5 flex items-center justify-center">
              <img
                src={zoomedImage.url}
                alt={zoomedImage.alt}
                className="max-h-[72vh] w-auto object-contain rounded-lg"
              />
            </div>
            <div className="px-4 py-3 border-t border-slate-100 text-xs text-slate-600 leading-relaxed">
              {zoomedImage.caption}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
