import type {
  LearningUnitContent,
  MindmapNode,
  OpenQuestion,
  PracticeTestVariant,
  SummarySection,
} from '../types';
import { createRandomizedVariantFromPool } from '../utils/practiceVariantGenerator';

const HERO_IMAGE = '/src/assets/images/physics_oscillation_hero_1797192713144.jpg';

export const PHYSICS_SUMMARY_SECTIONS: SummarySection[] = [
  {
    id: 'grundbegriffe',
    number: '01',
    title: 'Was ist eine Schwingung? & Grundbegriffe',
    lead: 'Eine mechanische Schwingung ist eine periodische (sich regelmäßig wiederholende) Bewegung eines Körpers um eine stabile Gleichgewichtslage (Ruhelage). Typische Alltags- und Laborbeispiele sind Kinderschaukel, Federpendel und Fadenpendel.',
    images: [
      {
        url: HERO_IMAGE,
        alt: 'Übersicht: Fadenpendel, Federpendel und harmonische Sinuskurve',
        caption:
          'Mechanische Oszillatoren im Vergleich: Fadenpendel um seine Ruhelage, vertikales Federpendel und zeitlicher Sinusverlauf s(t).',
      },
    ],
    keyPoints: [
      {
        term: 'Ruhelage (Gleichgewichtslage)',
        detail:
          'Mittlere Lage des Körpers, in der keine resultierende Rückstellkraft wirkt (s = 0). In dieser Lage erreicht die Geschwindigkeit ihren Maximalwert.',
      },
      {
        term: 'Auslenkung s & Amplitude ŝ',
        detail:
          's ist der momentane Abstand zur Ruhelage zu einem Zeitpunkt t. Die Amplitude ŝ (sprich: „s Dach“) ist die maximale Auslenkung bis zu einem der beiden Umkehrpunkte.',
      },
      {
        term: 'Periodendauer T',
        detail:
          'Die Zeit in Sekunden (s), die für genau eine vollständige Hin- und Herschwingung (z. B. von Ruhelage → rechts → links → Ruhelage) benötigt wird.',
      },
      {
        term: 'Frequenz f',
        detail:
          'Anzahl der vollständigen Schwingungen pro Sekunde in Hertz (1 Hz = 1/s). Ein schwingender Körper mit f = 2 Hz schafft zwei volle Zyklen in jeder Sekunde.',
      },
    ],
    visualWidget: 'phys_pendulum_intro',
    examTip:
      'Verwechsle in Rechnungen niemals Auslenkung s(t) und Amplitude ŝ: Die Amplitude ist immer konstant und positiv, während s(t) je nach Seite und Zeitpunkt zwischen −ŝ und +ŝ wechselt.',
  },
  {
    id: 'frequenz-periodendauer',
    number: '02',
    title: 'Frequenz f, Periodendauer T & Kreisfrequenz ω',
    lead: 'Frequenz und Periodendauer sind direkte Kehrwerte voneinander. Je kürzer eine einzelne Schwingung dauert, desto mehr Schwingungen passen in eine Sekunde.',
    keyPoints: [
      {
        term: 'Zusammenhang f = 1 / T und T = 1 / f',
        detail:
          'Frequenz f in Hertz (Hz), Periodendauer T in Sekunden (s). Rechenbeispiel: Dauert eine Schwingung T = 2 s, dann beträgt die Frequenz f = 1 / 2 s = 0,5 Hz.',
      },
      {
        term: 'Kreisfrequenz ω = 2π / T = 2π · f',
        detail:
          'Die Kreisfrequenz ω (Omega) wird in Radiant pro Sekunde (rad/s) angegeben. Sie verknüpft die Periodendauer direkt mit dem Vollwinkel 2π der Sinusfunktion.',
      },
    ],
    visualWidget: 'phys_freq_calculator',
    examTip:
      'Stelle bei Frequenz-Aufgaben sofort deinen Taschenrechner auf RAD (Bogenmaß), sobald ω · t in sin(...) oder cos(...) eingesetzt wird — niemals im DEG-Modus rechnen!',
  },
  {
    id: 'arten-schwingungen',
    number: '03',
    title: 'Arten von Schwingungen (Dämpfung, Form & Anregung)',
    lead: 'In der Natur treten Schwingungen selten völlig verlustfrei auf. Je nach Reibung, Kraftgesetz und äußerer Energiezufuhr unterscheidet die Physik drei klassische Gegensatzpaare.',
    keyPoints: [
      {
        term: 'Gedämpft vs. Ungedämpft',
        detail:
          'Bei der gedämpften Schwingung nimmt die Amplitude durch Reibung/Luftwiderstand ab (Energie geht an die Umgebung über, z. B. Auto-Stoßdämpfer). Ungedämpft bleibt ŝ idealerweise konstant.',
      },
      {
        term: 'Harmonisch vs. Nicht harmonisch',
        detail:
          'Eine harmonische Schwingung folgt exakt einer Sinus- oder Kosinuskurve (lineares Rückstellgesetz F_R ∝ −s). Nicht harmonische Bewegungen (z. B. Prellball) haben eine andere Kurvenform.',
      },
      {
        term: 'Frei vs. Erzwungen (und Resonanz)',
        detail:
          'Freie Schwingungen überlässt man nach einmaligem Anstoß sich selbst. Erzwungene Schwingungen erhalten fortlaufend Takt-Energie von außen (z. B. Anschieben einer Schaukel; bei f_Erreger = f_0 entsteht Resonanz).',
      },
    ],
    visualWidget: 'phys_types_compare',
  },
  {
    id: 'harmonische-kinematik',
    number: '04',
    title: 'Harmonische Schwingung: s(t), v(t), a(t) & Interaktives Sinus-Labor',
    lead: 'Bei einer harmonischen Schwingung verlaufen Ort s(t), Geschwindigkeit v(t) und Beschleunigung a(t) alle sinus- bzw. kosinusförmig — allerdings zueinander phasenverschoben.',
    keyPoints: [
      {
        term: 'Zeit-Ort-Gesetz s(t) = ŝ · sin(ω · t)',
        detail:
          'Gibt die momentane Auslenkung an. Nach genau einer Periodendauer T wiederholt sich der Wert exakt, weil ω · T = 2π.',
      },
      {
        term: 'Geschwindigkeit v(t) = ŝ · ω · cos(ω · t)',
        detail:
          'Ableitung der Auslenkung nach der Zeit. Maximalbetrag in der Ruhelage: v_max = ŝ · ω. An den beiden Umkehrpunkten ist v = 0.',
      },
      {
        term: 'Beschleunigung a(t) = −ω² · s(t)',
        detail:
          'Immer entgegengesetzt zur Auslenkung s gerichtet (Minuszeichen!). In der Ruhelage (s = 0) gilt a = 0; an den Umkehrpunkten (s = ±ŝ) erreicht |a| das Maximum a_max = ŝ · ω².',
      },
      {
        term: 'Merktabelle Ruhelage vs. Umkehrpunkt',
        detail:
          'Ruhelage: s = 0, |v| maximal, a = 0. Umkehrpunkt: |s| = ŝ maximal, v = 0 (kurzer Stillstand bei Richtungsumkehr), |a| maximal.',
      },
    ],
    visualWidget: 'phys_harmonic_sine_lab',
    examTip:
      'Klasische Prüfungsfalle: Viele denken am Umkehrpunkt wäre auch a = 0, weil v = 0 ist. Falsch! Gerade am Umkehrpunkt zieht die Rückstellkraft am stärksten — dort ist |a| maximal!',
  },
  {
    id: 'federpendel',
    number: '05',
    title: 'Das Federpendel (Hookesches Gesetz & Schwingungsdauer)',
    lead: 'Beim Federpendel schwingt eine Masse m an einer elastischen Schraubenfeder mit Federkonstante D. Entscheidend für die Rückstellkraft ist das Hookesche Gesetz.',
    keyPoints: [
      {
        term: 'Hookesches Gesetz: F_R = −D · s',
        detail:
          'D ist die Federkonstante in N/m (Federhärte) und s die Auslenkung in m. Das Minuszeichen bedeutet: Die Rückstellkraft wirkt stets entgegen der Auslenkung zurück zur Ruhelage.',
      },
      {
        term: 'Periodendauer T = 2π · √(m / D)',
        detail:
          'Eine größere Masse m vergrößert die Trägheit → größere Periodendauer T (schwingt langsamer). Eine härtere Feder (größeres D) zieht stärker zurück → kleinere Periodendauer T (schwingt schneller).',
      },
      {
        term: 'Unabhängigkeit von Amplitude & Schwerkraft g',
        detail:
          'Solange die Feder im Hookeschen Bereich bleibt, hängt T weder von der Amplitude ŝ noch vom Planeten (Erde/Mond) ab!',
      },
    ],
    visualWidget: 'phys_spring_pendulum_lab',
  },
  {
    id: 'fadenpendel',
    number: '06',
    title: 'Das Fadenpendel (Mathematisches Pendel & Planeten-Vergleich)',
    lead: 'Ein Körper der Masse m hängt an einem Faden der Länge l und schwingt auf einem Kreisbogen. Bei kleinen Winkeln verhält sich auch das Fadenpendel wie ein harmonischer Oszillator.',
    keyPoints: [
      {
        term: 'Rückstellkraft & Kleinwinkelnäherung',
        detail:
          'Die tangentiale Rückstellkraft beträgt F_R = −m · g · sin(θ). Für kleine Auslenkwinkel gilt sin(θ) ≈ θ und s = l · θ, also F_R ≈ −(m·g / l) · s (lineares Gesetz wie bei der Feder mit D_ersatz = m·g/l).',
      },
      {
        term: 'Periodendauer T = 2π · √(l / g)',
        detail:
          'Wichtig: Die Masse m kürzt sich heraus! Schwerere Kugeln schwingen bei gleicher Fadenlänge l nicht schneller als leichte.',
      },
      {
        term: 'Einfluss von Fadenlänge l & Ort g',
        detail:
          'Verdoppelt man g oder geht auf Jupiter, sinkt T. Vervierfacht man die Fadenlänge l, dann verdoppelt sich T (√4 = 2). Auf dem Mond (g = 1,62 m/s²) schwingt eine Pendeluhr deutlich langsamer.',
      },
    ],
    visualWidget: 'phys_thread_pendulum_lab',
  },
  {
    id: 'mechanische-wellen',
    number: '07',
    title: 'Mechanische Wellen (Seilwelle: Energie vs. Materie)',
    lead: 'Koppelt man viele schwingungsfähige Teilchen elastisch aneinander (z. B. ein gespanntes Seil oder Wasseroberfläche), entsteht eine fortschreitende mechanische Welle.',
    keyPoints: [
      {
        term: 'Grundprinzip: Energie wandert, Materie bleibt vor Ort',
        detail:
          'Eine mechanische Welle transportiert Energie und Information durch den Raum, aber KEINE Materie als Ganzes in Ausbreitungsrichtung.',
      },
      {
        term: 'Lokale Teilchenschwingung & Wellengeschwindigkeit',
        detail:
          'Bei einer Seilwelle (Transversalwelle) schwingt jedes einzelne Seilteilchen nur lokal auf und ab um seine Ruhelage, während das Wellenmuster mit c = λ · f weiterwandert.',
      },
    ],
    visualWidget: 'phys_wave_lab',
  },
  {
    id: 'formelsammlung-selbsttest',
    number: '08',
    title: 'Mini-Formelsammlung & Kleiner Selbsttest',
    lead: 'Alle wichtigen Gleichungen für Schwingungen kompakt auf einen Blick — inklusive direktem 3-Fragen-Selbsttest zur sofortigen Lernkontrolle.',
    keyPoints: [
      {
        term: 'Lerntipp zur Vorbereitung',
        detail:
          'Formeln nie nur stumm auswendig lernen: Überlege immer, was passiert, wenn eine Größe größer wird (z. B. größere Masse m → träger → größeres T; größeres D → stärkere Rückstellkraft → kleineres T).',
      },
      {
        term: 'Rechnen mit SI-Basiseinheiten',
        detail:
          'Wandle bei T = 2π√(m/D) und T = 2π√(l/g) Massen immer in kg, Längen in m und Auslenkungen bei Hooke (F_R = −D·s) immer in m um, bevor du einsetzt.',
      },
    ],
    visualWidget: 'phys_formulas_and_quiz',
    examTip:
      'Checke nach dem 3-Fragen-Selbsttest unbedingt den großen Probetest im Tab „Probetests“ — dort warten Rechenaufgaben, Theoriefragen, Alltagsbeispiele und interaktive Physik-Grafiken mit Notenauswertung.',
  },
];

export const PHYSICS_MINDMAP: MindmapNode = {
  id: 'phys-root',
  title: 'Mechanische Schwingungen & Wellen',
  summary:
    'Periodische Bewegungen um eine stabile Gleichgewichtslage sowie deren räumliche Ausbreitung als mechanische Welle.',
  children: [
    {
      id: 'm-funktion',
      title: 'Grundgrößen & Formeln',
      summary:
        'Basisgrößen zur Beschreibung jeder Schwingung inklusive Einheiten und Kehrwertbeziehung.',
      children: [
        {
          id: 'pm-1',
          title: 'Ruhelage & Umkehrpunkte',
          summary:
            'Ruhelage: Gleichgewicht s = 0 (v maximal, a = 0). Umkehrpunkte: maximaler Abstand ±ŝ (v = 0, |a| maximal).',
        },
        {
          id: 'pm-2',
          title: 'Auslenkung s & Amplitude ŝ',
          summary:
            's(t) ist der momentane Abstand zur Ruhelage; Amplitude ŝ ist der konstante Maximalwert der Auslenkung.',
        },
        {
          id: 'pm-3',
          title: 'Periodendauer T & Frequenz f',
          summary:
            'f = 1 / T (in Hz = 1/s) und T = 1 / f (in s). Beispiel: T = 2 s → f = 0,5 Hz.',
        },
        {
          id: 'pm-4',
          title: 'Kreisfrequenz ω = 2πf',
          summary:
            'ω = 2π / T = 2π · f in rad/s (RAD-Modus am Taschenrechner nutzen!).',
        },
      ],
    },
    {
      id: 'm-roehre',
      title: 'Arten & Harmonische Kinematik',
      summary:
        'Klassifizierung nach Energieverlauf, Form und Anregung sowie das Zeit-Verhalten von s(t), v(t) und a(t).',
      children: [
        {
          id: 'pk-1',
          title: 'Gedämpft vs. Ungedämpft',
          summary:
            'Gedämpft: Amplitude nimmt durch Reibung ab. Ungedämpft: Amplitude bleibt idealerweise konstant.',
        },
        {
          id: 'pk-2',
          title: 'Frei vs. Erzwungen (Resonanz)',
          summary:
            'Frei ohne Dauerantrieb; erzwungen durch periodische Energiezufuhr von außen (Resonanz bei f = f₀).',
        },
        {
          id: 'pk-3',
          title: 's(t), v(t) & a(t)',
          summary:
            's(t) = ŝ sin(ωt), v(t) = ŝω cos(ωt), a(t) = −ω² s(t).',
        },
      ],
    },
    {
      id: 'm-baender',
      title: 'Federpendel & Fadenpendel',
      summary:
        'Die zwei wichtigsten Schul-Oszillatoren im direkten Vergleich ihrer Periodendauern.',
      children: [
        {
          id: 'pp-1',
          title: 'Hooke & Federpendel',
          summary:
            'F_R = −D·s und T = 2π√(m/D). Mehr Masse m → größeres T; härtere Feder D → kleineres T.',
        },
        {
          id: 'pp-2',
          title: 'Fadenpendel & Kleinwinkel',
          summary:
            'F_R = −m·g·sin(θ) ≈ −(mg/l)·s für kleine Winkel. T = 2π√(l/g) — Masse m kürzt sich heraus!',
        },
        {
          id: 'pp-3',
          title: 'Wurzel-Skalierung (4× Regel)',
          summary:
            '4× Fadenlänge l oder 4× Masse m (Federpendel) bewirkt genau 2× Periodendauer T.',
        },
      ],
    },
    {
      id: 'm-typen',
      title: 'Mechanische Wellen',
      summary:
        'Räumliche Ausbreitung gekoppelter Schwingungen — sichtbar z. B. auf einem schwingenden Seil.',
      children: [
        {
          id: 'pw-1',
          title: 'Energie vs. Materietransport',
          summary:
            'Die Welle transportiert Energie entlang des Seils, aber einzelne Teilchen schwingen nur lokal auf und ab.',
        },
        {
          id: 'pw-2',
          title: 'Ausbreitungsgeschwindigkeit c',
          summary: 'c = λ · f (Wellenlänge mal Frequenz) in m/s.',
        },
      ],
    },
  ],
};

const VARIANT_A_OPEN: OpenQuestion[] = [
  // --- SEKTION 1: RECHNUNGEN (5 Aufgaben) ---
  {
    id: 'ph-a-calc-1',
    section: 'rechnungen',
    prompt:
      'Eine mechanische Schwingung hat die Periodendauer T = 0,50 s. Berechne die Frequenz f sowie die Kreisfrequenz ω (mit Formel, Ansatz und Einheit).',
    sampleAnswer:
      'f = 1 / T = 1 / 0,50 s = 2,0 Hz. Kreisfrequenz: ω = 2π · f = 2π · 2,0 Hz = 4π ≈ 12,57 rad/s.',
    keywords: [
      { label: 'Frequenz f = 2,0 Hz (über f = 1/T)', patterns: ['2 hz', '2,0 hz', '2.0 hz', 'f = 2'], points: 2 },
      { label: 'Kreisfrequenz ω = 2π·f ≈ 12,57 rad/s', patterns: ['12,57', '12.57', '12,6', '4pi'], points: 2 },
    ],
    maxPoints: 4,
  },
  {
    id: 'ph-a-calc-2',
    section: 'rechnungen',
    prompt:
      'Eine harmonische Schwingung besitzt die Amplitude ŝ = 1,5 cm und die Frequenz f = 2,0 Hz. Berechne die Maximalgeschwindigkeit v_max und bestimme die Momentangeschwindigkeit v(t = 1,85 s) sowie die Beschleunigung a(t = 1,85 s) (Taschenrechner im RAD-Modus; Auslenkung s(1,85 s) ≈ −1,43 cm).',
    sampleAnswer:
      'ω = 2π · 2,0 Hz ≈ 12,57 rad/s. v_max = ŝ · ω = 1,5 cm · 12,57 s⁻¹ ≈ 18,85 cm/s. Bei t = 1,85 s ist v(1,85) = 1,5 · 12,57 · cos(12,57 · 1,85) ≈ −5,83 cm/s. Beschleunigung: a(1,85) = −ω² · s(1,85) = −(12,57)² · (−1,43 cm) ≈ +225,3 cm/s² (= +2,25 m/s²).',
    keywords: [
      { label: 'v_max = ŝ·ω ≈ 18,85 cm/s', patterns: ['18,8', '18.8', '18,9', '0,188'], points: 2 },
      { label: 'v(1,85 s) ≈ −5,83 cm/s', patterns: ['-5,8', '-5.8', '5,83', '5.83'], points: 2 },
      { label: 'a(1,85 s) = −ω²·s ≈ +225 cm/s²', patterns: ['225', '2,25', '2.25'], points: 2 },
    ],
    maxPoints: 6,
  },
  {
    id: 'ph-a-calc-3',
    section: 'rechnungen',
    prompt:
      'Hookesches Gesetz: Eine Feder mit der Federkonstante D = 50 N/m wird um s = 4,0 cm aus ihrer Ruhelage gedehnt. Berechne die Rückstellkraft F_R (inkl. Vorzeichenbedeutung).',
    sampleAnswer:
      'Erst in Meter umrechnen: s = 4,0 cm = 0,04 m. Rückstellkraft: F_R = −D · s = −50 N/m · 0,04 m = −2,0 N. Das Minus zeigt, dass die Kraft entgegen der Auslenkung zur Ruhelage wirkt.',
    keywords: [
      { label: 'Umrechnung s = 0,04 m', patterns: ['0,04', '0.04'], points: 1 },
      { label: 'Formel F_R = −D·s & Ergebnis −2,0 N (Betrag 2 N)', patterns: ['2,0 n', '2.0 n', '2 n', '-2'], points: 3 },
    ],
    maxPoints: 4,
  },
  {
    id: 'ph-a-calc-4',
    section: 'rechnungen',
    prompt:
      'Federpendel: An einer Schraubenfeder mit D = 10 N/m schwingt ein Körper der Masse m = 0,50 kg. Berechne die Periodendauer T und die Eigenfrequenz f. Wie verändert sich T, wenn die Masse vervierfacht wird (2,00 kg)?',
    sampleAnswer:
      'T = 2π · √(m / D) = 2π · √(0,50 / 10) = 2π · √0,05 ≈ 1,405 s. Eigenfrequenz f = 1 / 1,405 s ≈ 0,71 Hz. Bei 4·m wächst T um √4 = 2 → T verdoppelt sich auf ≈ 2,81 s.',
    keywords: [
      { label: 'Periodendauer T = 2π√(m/D) ≈ 1,405 s', patterns: ['1,405', '1.405', '1,41', '1,4 s'], points: 2 },
      { label: 'Frequenz f ≈ 0,71 Hz', patterns: ['0,71', '0.71'], points: 2 },
      { label: '4·m → √4 = 2 → T verdoppelt sich (≈ 2,81 s)', patterns: ['verdoppelt', '2,81', '2.81', 'wurzel 4'], points: 2 },
    ],
    maxPoints: 6,
  },
  {
    id: 'ph-a-calc-5',
    section: 'rechnungen',
    prompt:
      'Fadenpendel: Ein Fadenpendel hat die Länge l = 1,00 m. Berechne seine Periodendauer T auf der Erde (g = 9,81 m/s²). Wie groß müsste l sein, damit T genau doppelt so groß ist (≈ 4,01 s)?',
    sampleAnswer:
      'T = 2π · √(l / g) = 2π · √(1,00 / 9,81) ≈ 2,006 s. Für die doppelte Periodendauer (Faktor 2) muss l wegen T ∝ √l vervierfacht werden: l_neu = 4 · 1,00 m = 4,00 m.',
    keywords: [
      { label: 'T = 2π√(l/g) ≈ 2,01 s', patterns: ['2,006', '2.006', '2,01', '2.01'], points: 2 },
      { label: 'Verdoppelung von T erfordert 4·l = 4,00 m', patterns: ['4 m', '4,0 m', '4,00 m', 'vervierfach'], points: 2 },
    ],
    maxPoints: 4,
  },
  // --- SEKTION 2: THEORIEFRAGEN (5 Aufgaben) ---
  {
    id: 'ph-a-theo-1',
    section: 'theorie',
    prompt:
      'Definiere den Begriff „mechanische Schwingung“ und erkläre genau den Unterschied zwischen momentaner Auslenkung s(t) und Amplitude ŝ.',
    sampleAnswer:
      'Eine mechanische Schwingung ist eine periodische Hin- und Herbewegung eines Körpers um eine stabile Gleichgewichtslage (Ruhelage). Die Auslenkung s(t) beschreibt den momentanen, vorzeichenbehafteten Abstand von der Ruhelage zu einer Zeit t, während die Amplitude ŝ die maximale Auslenkung bis zum Umkehrpunkt angibt.',
    keywords: [
      { label: 'Periodische Bewegung um stabile Ruhelage', patterns: ['periodisch', 'ruhelage', 'gleichgewicht'], points: 2 },
      { label: 's(t) momentan vs. ŝ maximal', patterns: ['momentan', 'maximal'], points: 2 },
    ],
    maxPoints: 4,
  },
  {
    id: 'ph-a-theo-2',
    section: 'theorie',
    prompt:
      'Vergleiche Geschwindigkeit v und Beschleunigung a einer harmonischen Schwingung in der Ruhelage (s = 0) sowie am Umkehrpunkt (|s| = ŝ). Begründe physikalisch, warum das so ist.',
    sampleAnswer:
      'In der Ruhelage (s = 0) wirkt keine Rückstellkraft (F_R = 0 → a = 0), die gesamte Energie steckt in der Bewegung → |v| ist maximal. Am Umkehrpunkt (|s| = ŝ) kehrt der Körper um → kurzer Stillstand (v = 0), aber durch die maximale Auslenkung wirkt die stärkste Rückstellkraft → |a| ist maximal.',
    keywords: [
      { label: 'Ruhelage: |v| maximal, a = 0', patterns: ['ruhelage', 'a = 0', 'null'], points: 2 },
      { label: 'Umkehrpunkt: v = 0 (Umkehr), |a| maximal', patterns: ['umkehrpunkt', 'v = 0', 'stillstand'], points: 2 },
      { label: 'Begründung über Rückstellkraft F_R = −D·s / a = −ω²·s', patterns: ['rueckstellkraft', 'kraft', 'omega'], points: 2 },
    ],
    maxPoints: 6,
  },
  {
    id: 'ph-a-theo-3',
    section: 'theorie',
    prompt:
      'Erkläre die Bedeutung des Minuszeichens im Kraftgesetz F_R = −D · s und in der Beschleunigungsgleichung a(t) = −ω² · s(t).',
    sampleAnswer:
      'Das Minuszeichen bedeutet in beiden Gesetzen die Gegenläufigkeit zur Auslenkung: Ist das Pendel nach rechts (+s) ausgelenkt, zeigen Rückstellkraft F_R und Beschleunigung a nach links (−), also stets zurück in Richtung Ruhelage.',
    keywords: [
      { label: 'Entgegen der Auslenkung', patterns: ['entgegen', 'gegengesetzt', 'vorzeichen'], points: 2 },
      { label: 'Stets zur Ruhelage gerichtet', patterns: ['ruhelage', 'zurueck', 'gleichgewicht'], points: 2 },
    ],
    maxPoints: 4,
  },
  {
    id: 'ph-a-theo-4',
    section: 'theorie',
    prompt:
      'Wodurch unterscheiden sich ungedämpfte vs. gedämpfte sowie freie vs. erzwungene Schwingungen?',
    sampleAnswer:
      'Ungedämpft: Amplitude bleibt zeitlich konstant (kein Energieverlust). Gedämpft: Amplitude nimmt durch Reibung/Luftwiderstand ab. Frei: Läuft nach einmaligem Anstoß ohne weiteren Antrieb weiter. Erzwungen: Eine äußere periodische Kraft treibt das System fortlaufend an.',
    keywords: [
      { label: 'Ungedämpft (ŝ konstant) vs. Gedämpft (ŝ sinkt durch Reibung)', patterns: ['konstant', 'abnimmt', 'sinkt', 'reibung'], points: 2 },
      { label: 'Frei (einmaliger Anstoß) vs. Erzwungen (äußerer Antrieb)', patterns: ['einmalig', 'anstoss', 'aussen', 'antrieb'], points: 2 },
    ],
    maxPoints: 4,
  },
  {
    id: 'ph-a-theo-5',
    section: 'theorie',
    prompt:
      'Erkläre bei mechanischen Wellen (z. B. Seilwelle), was transportiert wird und was nicht — und nenne die Wellengleichung für die Ausbreitungsgeschwindigkeit c.',
    sampleAnswer:
      'Eine mechanische Welle transportiert Energie (und eine Störung) entlang des Mediums, jedoch keine Materie als Ganzes: die einzelnen Teilchen schwingen nur lokal um ihre Ruhelage. Ausbreitungsgeschwindigkeit: c = λ · f.',
    keywords: [
      { label: 'Energietransport ohne Materietransport', patterns: ['energie', 'keine materie', 'teilchen', 'lokal'], points: 2 },
      { label: 'Formel c = λ · f', patterns: ['c =', 'lambda', 'wellenlaenge'], points: 2 },
    ],
    maxPoints: 4,
  },
  // --- SEKTION 3: BEISPIELE (4 Aufgaben) ---
  {
    id: 'ph-a-ex-1',
    section: 'beispiele',
    prompt:
      'Alltagsbeispiel Auto-Stoßdämpfer: Ein Auto fährt über eine Bodenwelle und federt ein. Erkläre, welche Art von Schwingung der Stoßdämpfer erzwingen soll und was ohne ihn passieren würde.',
    sampleAnswer:
      'Der Stoßdämpfer sorgt gezielt für eine stark gedämpfte Schwingung: Er wandelt die Schwingungsenergie der Autofedern durch Öl-/Reibungswiderstand schnell in Wärme um, damit das Auto zügig zur Ruhelage zurückkehrt. Ohne Stoßdämpfer würde die Karosserie gefährlich lange auf- und abschwingen.',
    keywords: [
      { label: 'Stark gedämpfte Schwingung', patterns: ['gedaempft', 'daempfung'], points: 2 },
      { label: 'Energieabbau / sonst langes Nachschwingen', patterns: ['energie', 'waerme', 'nachschwingen', 'ruhig', 'bodenhaftung'], points: 2 },
    ],
    maxPoints: 4,
  },
  {
    id: 'ph-a-ex-2',
    section: 'beispiele',
    prompt:
      'Alltagsbeispiel Kinderschaukel: Eine Person stößt eine Schaukel immer exakt dann leicht an, wenn sie ganz hinten umkehrt. Ordne den Vorgang den Schwingungsarten zu und erkläre den Effekt.',
    sampleAnswer:
      'Das ist eine erzwungene Schwingung bei Resonanz: Durch regelmäßige äußere Energiezufuhr im exakten Eigentakt (Eigenfrequenz f_0) wächst die Amplitude mit jedem Schwung stark an.',
    keywords: [
      { label: 'Erzwungene Schwingung & Resonanz', patterns: ['erzwungen', 'resonanz'], points: 2 },
      { label: 'Anregung im Takt der Eigenfrequenz lässt Amplitude steigen', patterns: ['eigenfrequenz', 'takt', 'amplitude', 'energie'], points: 2 },
    ],
    maxPoints: 4,
  },
  {
    id: 'ph-a-ex-3',
    section: 'beispiele',
    prompt:
      'Praxisbeispiel Spielplatz & Gewicht: Auf zwei gleich langen Schaukeln (l = 3,0 m) sitzen ein leichtes Kind (25 kg) und ein schwerer Erwachsener (80 kg). Beide werden bei kleinem Winkel losgelassen. Wer schwingt schneller? Begründe mit einer Formel.',
    sampleAnswer:
      'Beide schwingen praktisch gleich schnell (gleiche Periodendauer T ≈ 3,47 s)! Bei einem Fadenpendel gilt T = 2π · √(l / g); die Masse m kürzt sich vollständig heraus und beeinflusst T bei kleinen Auslenkwinkeln nicht.',
    keywords: [
      { label: 'Beide schwingen gleich schnell (gleiche T)', patterns: ['gleich schnell', 'gleichzeitig', 'identisch', 'beide gleich'], points: 2 },
      { label: 'Formel T = 2π√(l/g) · Masse m kürzt sich heraus', patterns: ['masse', 'kuerzt', 'unabhaengig', 'l/g', 'l / g'], points: 2 },
    ],
    maxPoints: 4,
  },
  {
    id: 'ph-a-ex-4',
    section: 'beispiele',
    prompt:
      'Praxisbeispiel Seil mit rotem Band: An einem langen gespannten Seil wird mittig ein rotes Stoffband festgebunden. Du schüttelst ein Ende periodisch auf und ab. Beschreibe, wie sich das rote Band bewegt und was das über Wellen aussagt.',
    sampleAnswer:
      'Das rote Band bewegt sich nur senkrecht (auf und ab) um seine ursprüngliche Position und wandert nicht zum anderen Seilende mit. Das beweist, dass die Seilwelle zwar Energie nach vorne überträgt, aber die Seilmaterie selbst lokal bleibt.',
    keywords: [
      { label: 'Band schwingt nur lokal auf und ab (wandert nicht mit)', patterns: ['auf und ab', 'lokal', 'bleibt', 'nicht mit'], points: 2 },
      { label: 'Beweis: Energietransport ohne Materietransport', patterns: ['energie', 'materie'], points: 2 },
    ],
    maxPoints: 4,
  },
];

const VARIANT_B_OPEN: OpenQuestion[] = [
  // --- SEKTION 1: RECHNUNGEN (5 Aufgaben) ---
  {
    id: 'ph-b-calc-1',
    section: 'rechnungen',
    prompt:
      'Eine Stimmgabel führt in 10 Sekunden genau 440 Schwingungen aus (oder allgemein ein Oszillator schwingt mit f = 5,0 Hz). Berechne Periodendauer T und Kreisfrequenz ω für f = 5,0 Hz.',
    sampleAnswer:
      'Für f = 5,0 Hz gilt: T = 1 / f = 1 / 5,0 Hz = 0,20 s. Kreisfrequenz: ω = 2π · f = 2π · 5,0 Hz = 10π ≈ 31,42 rad/s.',
    keywords: [
      { label: 'Periodendauer T = 1/f = 0,20 s', patterns: ['0,20', '0.20', '0,2 s', '0.2 s'], points: 2 },
      { label: 'Kreisfrequenz ω = 10π ≈ 31,42 rad/s', patterns: ['31,4', '31.4', '10pi'], points: 2 },
    ],
    maxPoints: 4,
  },
  {
    id: 'ph-b-calc-2',
    section: 'rechnungen',
    prompt:
      'Ein harmonischer Oszillator schwingt mit ŝ = 2,0 cm und Kreisfrequenz ω = 5,0 rad/s. Berechne seine maximale Geschwindigkeit v_max sowie seine maximale Beschleunigung a_max (und a bei s = +2,0 cm).',
    sampleAnswer:
      'v_max = ŝ · ω = 2,0 cm · 5,0 s⁻¹ = 10,0 cm/s (= 0,10 m/s). a_max = ŝ · ω² = 2,0 cm · 25 s⁻² = 50 cm/s² (= 0,50 m/s²). Bei s = +2,0 cm gilt wegen Minuszeichen a = −ω²·s = −50 cm/s².',
    keywords: [
      { label: 'v_max = ŝ·ω = 10 cm/s (0,10 m/s)', patterns: ['10 cm', '10,0 cm', '0,1 m', '0.1 m'], points: 2 },
      { label: 'a_max = 50 cm/s² (bzw. a = −50 cm/s² bei s = +2 cm)', patterns: ['50 cm', '-50', '0,50 m', '0.50 m'], points: 2 },
    ],
    maxPoints: 4,
  },
  {
    id: 'ph-b-calc-3',
    section: 'rechnungen',
    prompt:
      'Ein Federpendel soll exakt die Periodendauer T = 1,00 s haben, die Federkonstante beträgt D = 20 N/m. Berechne nach Umstellen der Formel T = 2π·√(m/D) die nötige Masse m in kg.',
    sampleAnswer:
      'Quadrieren von T = 2π√(m/D) liefert T² = 4π² · (m / D), also m = D · T² / (4π²). Einsetzen: m = 20 · (1,00)² / (4π²) ≈ 20 / 39,478 ≈ 0,507 kg (≈ 507 g).',
    keywords: [
      { label: 'Umgestellte Formel m = D·T² / (4π²)', patterns: ['4pi', 't2', 't²', 'quadrier'], points: 2 },
      { label: 'Ergebnis m ≈ 0,51 kg (0,507 kg)', patterns: ['0,507', '0.507', '0,51', '0.51', '507 g'], points: 2 },
    ],
    maxPoints: 4,
  },
  {
    id: 'ph-b-calc-4',
    section: 'rechnungen',
    prompt:
      'Auf dem Mond beträgt die Fallbeschleunigung g_Mond = 1,62 m/s². Berechne die Periodendauer T eines l = 1,00 m langen Fadenpendels auf dem Mond und vergleiche sie mit der Erde (T_Erde ≈ 2,01 s).',
    sampleAnswer:
      'T_Mond = 2π · √(1,00 / 1,62) = 2π · √0,6173 ≈ 4,94 s. Das Pendel schwingt auf dem Mond mehr als doppelt so langsam (T_Mond / T_Erde ≈ 2,46), weil g im Nenner unter der Wurzel kleiner ist.',
    keywords: [
      { label: 'T_Mond = 2π√(1,00/1,62) ≈ 4,94 s', patterns: ['4,94', '4.94', '4,9 s'], points: 3 },
      { label: 'Mehr als doppelt so langsam (~2,5× längeres T)', patterns: ['langsamer', 'groesser', '2,46', 'doppelt'], points: 1 },
    ],
    maxPoints: 4,
  },
  {
    id: 'ph-b-calc-5',
    section: 'rechnungen',
    prompt:
      'Eine Seilwelle besitzt die Wellenlänge λ = 1,50 m und wird mit f = 2,0 Hz angeregt. Berechne ihre Ausbreitungsgeschwindigkeit c. Wie verändert sich λ, wenn du f auf 4,0 Hz verdoppelst (bei gleichem c)?',
    sampleAnswer:
      'c = λ · f = 1,50 m · 2,0 Hz = 3,0 m/s. Bleibt c = 3,0 m/s konstant und f verdoppelt sich auf 4,0 Hz, halbiert sich die Wellenlänge: λ_neu = c / f = 3,0 / 4,0 = 0,75 m.',
    keywords: [
      { label: 'Wellengeschwindigkeit c = 3,0 m/s', patterns: ['3,0 m/s', '3.0 m/s', '3 m/s'], points: 2 },
      { label: 'λ halbiert sich auf 0,75 m', patterns: ['0,75', '0.75', 'halbiert'], points: 2 },
    ],
    maxPoints: 4,
  },
  // --- SEKTION 2: THEORIEFRAGEN (5 Aufgaben) ---
  {
    id: 'ph-b-theo-1',
    section: 'theorie',
    prompt:
      'Wann heißt eine Schwingung „harmonisch“, und warum ist ein auf dem Boden aufprallender Gummiball zwar periodisch, aber NICHT harmonisch?',
    sampleAnswer:
      'Eine Schwingung ist harmonisch, wenn sie exakt sinusförmig verläuft (lineare Rückstellkraft F_R = −D·s). Ein aufprallender Ball wiederholt sich zwar regelmäßig (periodisch), erfährt beim Bodenkontakt aber abrupte Kraftstöße — seine Bahnkurve ist parabelförmig mit Knicken, nicht sinusförmig.',
    keywords: [
      { label: 'Harmonisch = exakt sinusförmig / lineare Rückstellkraft', patterns: ['sinus', 'linear'], points: 2 },
      { label: 'Springender Ball hat abrupte Stöße / Knicke statt Sinusform', patterns: ['stoss', 'knick', 'parabel', 'abrupt', 'nicht sinus'], points: 2 },
    ],
    maxPoints: 4,
  },
  {
    id: 'ph-b-theo-2',
    section: 'theorie',
    prompt:
      'Leite für das Fadenpendel her, wie aus der Tangentialkraft F_R = −m·g·sin(θ) durch die Kleinwinkelnäherung das harmonische Kraftgesetz und die Unabhängigkeit von der Masse m entstehen.',
    sampleAnswer:
      'Für kleine Auslenkwinkel (im Bogenmaß) gilt die Kleinwinkelnäherung sin(θ) ≈ θ. Mit der Bogenlänge s = l·θ bzw. θ = s/l wird die Rückstellkraft linear: F_R ≈ −(m·g/l)·s (entspricht Federkonstante D_eff = m·g/l). Setzt man D_eff in T = 2π√(m/D_eff) ein, kürzt sich m heraus und man erhält T = 2π√(l/g).',
    keywords: [
      { label: 'Kleinwinkelnäherung sin(θ) ≈ θ', patterns: ['sin', 'kleinwinkel', 'kleine winkel'], points: 2 },
      { label: 'Bogenlänge θ = s/l → D_eff = m·g/l', patterns: ['s/l', 's = l', 'd_eff', 'linear'], points: 2 },
      { label: 'Masse m kürzt sich in √(m / (mg/l)) heraus', patterns: ['kuerzt', 'masse', 'l/g', 'l / g'], points: 2 },
    ],
    maxPoints: 6,
  },
  {
    id: 'ph-b-theo-3',
    section: 'theorie',
    prompt:
      'Was passiert bei der Periodendauer T des Federpendels im Vergleich zum Fadenpendel, wenn man jeweils a) die Masse m vervierfacht und b) den Ort von der Erde auf den Mond verlegt?',
    sampleAnswer:
      'a) 4·m: Beim Federpendel T = 2π√(m/D) verdoppelt sich T (Faktor √4 = 2). Beim Fadenpendel T = 2π√(l/g) bleibt T unverändert, weil m herausfällt. b) Mond (kleineres g): Das Federpendel schwingt gleich schnell (unabhängig von g), während das Fadenpendel deutlich langsamer wird.',
    keywords: [
      { label: '4·m: Federpendel T verdoppelt · Fadenpendel unverändert', patterns: ['federpendel', 'verdoppelt', 'unveraendert', 'gleich'], points: 2 },
      { label: 'Mond (g kleiner): Federpendel gleich · Fadenpendel langsamer', patterns: ['mond', 'langsamer', 'unabhaengig'], points: 2 },
    ],
    maxPoints: 4,
  },
  {
    id: 'ph-b-theo-4',
    section: 'theorie',
    prompt:
      'Beschreibe genau, wie die Kurven s(t), v(t) und a(t) einer harmonischen Schwingung zeitlich zueinander verschoben sind (Phasenverschiebung).',
    sampleAnswer:
      's(t) folgt einer Sinuskurve, v(t) als erste Ableitung einer Kosinuskurve und eilt s(t) um T/4 (90° bzw. π/2) voraus: Ist s = 0, hat |v| sein Maximum; ist |s| = ŝ, gilt v = 0. Die Beschleunigung a(t) = −ω²·s(t) ist zu s(t) exakt gegenphasig (um T/2 bzw. 180° verschoben).',
    keywords: [
      { label: 'v(t) zu s(t) um T/4 (90°) phasenverschoben (cos vs. sin)', patterns: ['90', 't/4', 'cosinus', 'pi/2', 'viertelperiode'], points: 2 },
      { label: 'a(t) zu s(t) gegenphasig (180°, Minuszeichen)', patterns: ['gegenphasig', '180', 'umgekehrt', 'minus'], points: 2 },
    ],
    maxPoints: 4,
  },
  {
    id: 'ph-b-theo-5',
    section: 'theorie',
    prompt:
      'Nenne drei typische Rechenfehler beim Bearbeiten von Aufgaben zu mechanischen Schwingungen und wie du sie vermeidest.',
    sampleAnswer:
      '1) Taschenrechner im DEG- statt RAD-Modus bei sin(ωt)/cos(ωt). 2) Einheiten nicht auf SI umrechnen (cm → m für Hooke/Wellen, g → kg für T = 2π√(m/D)). 3) Auslenkung s(t) mit Amplitude ŝ verwechseln oder das Minuszeichen bei F_R = −Ds bzw. a = −ω²s vergessen.',
    keywords: [
      { label: 'RAD-Modus statt DEG', patterns: ['rad', 'deg', 'bogenmass'], points: 2 },
      { label: 'SI-Einheiten umrechnen (cm→m, g→kg)', patterns: ['einheit', 'meter', 'kilogramm', 'kg', 'umrechnen'], points: 2 },
    ],
    maxPoints: 4,
  },
  // --- SEKTION 3: BEISPIELE (4 Aufgaben) ---
  {
    id: 'ph-b-ex-1',
    section: 'beispiele',
    prompt:
      'Praxisbeispiel Uhrmacher: Eine alte Standuhr mit langem Fadenpendel geht pro Tag um 2 Minuten nach (sie tickt also etwas zu langsam). Was muss der Uhrmacher an der Pendelschraube ändern? Begründe mit der Formel.',
    sampleAnswer:
      'Da die Uhr nachgeht, ist ihre Periodendauer T zu groß. Nach T = 2π · √(l / g) muss der Uhrmacher die Pendelscheibe etwas nach oben schrauben, also die Fadenlänge l verkürzen, damit T kleiner wird und die Uhr schneller taktet. Ein schwereres Gewicht hilft nicht!',
    keywords: [
      { label: 'Pendellänge l verkürzen (Schraube hochdrehen)', patterns: ['verkuerzen', 'kuerzer', 'hoch', 'oben'], points: 2 },
      { label: 'Begründung über T = 2π√(l/g) (Masse hilft nicht)', patterns: ['t = 2pi', 'l/g', 'l / g', 'masse'], points: 2 },
    ],
    maxPoints: 4,
  },
  {
    id: 'ph-b-ex-2',
    section: 'beispiele',
    prompt:
      'Alltagsbeispiel Gitarrensaite: Eine gezupfte Gitarrensaite schwingt erst laut, wird aber innerhalb weniger Sekunden leiser, bis sie stillsteht. Beschreibe den physikalischen Ablauf mit den Begriffen Amplitude, Dämpfung und Energie.',
    sampleAnswer:
      'Durch das einmalige Zupfen startet eine freie Schwingung. Da Energie kontinuierlich durch Schallabstrahlung an die Luft und innere Reibung abgegeben wird, handelt es sich um eine gedämpfte Schwingung: Die Amplitude ŝ (und damit die Lautstärke) nimmt mit der Zeit stetig bis auf null ab.',
    keywords: [
      { label: 'Freie, gedämpfte Schwingung', patterns: ['frei', 'gedaempft'], points: 2 },
      { label: 'Energieabgabe (Schall/Reibung) → Amplitude ŝ sinkt', patterns: ['amplitude', 'schall', 'reibung', 'energie', 'leiser'], points: 2 },
    ],
    maxPoints: 4,
  },
  {
    id: 'ph-b-ex-3',
    section: 'beispiele',
    prompt:
      'Technikbeispiel Bungee-/Federwaage: Ein Paket (2 kg) hängt an einer Federwaage und eine zweite Person hängt ein 8-kg-Paket daran (4× Masse). Erkläre qualitativ und rechnerisch, warum sich die Schwingungsdauer verdoppelt — anders als beim Fadenpendel!',
    sampleAnswer:
      'Bei einer Federwaage (Federpendel) bleibt die Federkonstante D unverändert, während die träge Masse m auf das Vierfache steigt. Nach T = 2π · √(m / D) geht m direkt unter der Wurzel ein (√4 = 2), sodass T doppelt so groß wird. Im Gegensatz zum Fadenpendel liefert die Gravitation hier nicht eine proportional stärkere horizontale Rückstellkraft pro Schwingungsauslenkung.',
    keywords: [
      { label: 'Federpendel-Formel T = 2π√(m/D) · D bleibt gleich', patterns: ['m/d', 'm / d', 'federpendel', 'federkonstante'], points: 2 },
      { label: '4·m unter Wurzel → √4 = 2 (Verdopplung von T)', patterns: ['wurzel', 'verdoppelt', 'faktor 2'], points: 2 },
    ],
    maxPoints: 4,
  },
  {
    id: 'ph-b-ex-4',
    section: 'beispiele',
    prompt:
      'Katastrophen-/Brückenbeispiel (Resonanz): Warum darf eine Marschkolonne nicht im Gleichschritt über eine schmale Hängebrücke marschieren? Erkläre den Begriff Eigenfrequenz und Resonanz.',
    sampleAnswer:
      'Trifft die Schrittfrequenz des Gleichschritts genau die Eigenfrequenz der Brücke, entsteht Resonanz bei einer erzwungenen Schwingung: Mit jedem Schritt wird exakt im richtigen Takt Energie zugeführt, sodass sich selbst kleine Kräfte zu gefährlich großen Amplituden aufschaukeln und die Brücke beschädigen können.',
    keywords: [
      { label: 'Eigenfrequenz ≈ Anregungsfrequenz (Resonanz)', patterns: ['eigenfrequenz', 'resonanz', 'takt'], points: 2 },
      { label: 'Amplitude schaukelt sich gefährlich hoch auf', patterns: ['amplitude', 'aufschaukel', 'energie', 'erzwungen'], points: 2 },
    ],
    maxPoints: 4,
  },
];

const BASE_VARIANTS: PracticeTestVariant[] = [
  {
    id: 'variante-a',
    mode: 'open_sections',
    title: 'Probetest A: Grundlagen, Rechnungen & Alltagsbeispiele',
    subtitle:
      'Reine Freitext-Prüfung in 3 Sektionen: 5 Rechnungen · 5 Theoriefragen · 4 Alltagsbeispiele',
    estimatedMinutes: 25,
    singleChoice: [],
    multipleAnswer: [],
    openQuestions: VARIANT_A_OPEN,
    diagramTasks: [],
  },
  {
    id: 'variante-b',
    mode: 'open_sections',
    title: 'Probetest B: Kinematik, Pendelgesetze & Praxis-Transfer',
    subtitle:
      'Vertiefende Freitext-Prüfung in 3 Sektionen: 5 Rechnungen · 5 Theoriefragen · 4 Praxisbeispiele',
    estimatedMinutes: 25,
    singleChoice: [],
    multipleAnswer: [],
    openQuestions: VARIANT_B_OPEN,
    diagramTasks: [],
  },
];

export const PHYSICS_OSCILLATION_LEARNING_UNIT: LearningUnitContent = {
  unitCode: 'Lerneinheit 01 · Physik',
  summaryKind: 'physics_oscillations',
  summaryTitle: 'Physik – Mechanische Schwingungen & Wellen',
  summaryBadge: 'Kompakter Lernzettel Interaktiv · 8 Kapitel & 8 Labore',
  heroImageUrl: HERO_IMAGE,
  heroImageAlt:
    'Wissenschaftliche Illustration zu Fadenpendel, Federpendel und harmonischer Sinusschwingung',
  quickTileSummarySubtitle: 'Pendel, Sinus, Feder, Faden & Selbsttest',
  hideMedia: true,
  hideFlashcards: true,
  audioUrl: '',
  audioTitle: '',
  audioDurationLabel: '',
  audioChapters: [],
  videoUrl: '',
  videoTitle: '',
  videoNote: '',
  slides: [],
  mindmapExternalUrl: '',
  mindmapExternalLabel: 'Mindmap öffnen',
  mindmapRoot: PHYSICS_MINDMAP,
  summaryIntro:
    'Alles über mechanische Schwingungen und Wellen kompakt, anschaulich und interaktiv: Verstehe Grundgrößen (Ruhelage, Amplitude ŝ, T, f, ω), experimentiere live mit Sinusschwingung, Federpendel, Fadenpendel und Seilwelle und trainiere danach im reinen Freitext-Probetest mit Rechnungen, Theoriefragen und Alltagsbeispielen.',
  summarySections: PHYSICS_SUMMARY_SECTIONS,
  flashcardDecks: [],
  practiceTests: [
    BASE_VARIANTS[0],
    BASE_VARIANTS[1],
    createRandomizedVariantFromPool(BASE_VARIANTS, 1),
  ],
  sourceNote:
    'Aufbereitet für 3BT1 Physik · Mechanische Schwingungen: Theorie, Herleitungen, interaktive Labore, Mini-Formelsammlung & Selbsttest.',
};
