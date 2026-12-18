import type { LearningUnitContent, PracticeTestVariant, SlideItem } from '../types';

const LONG_BONE_LABELS = [
  'hyaliner Knorpel',
  'proximale Epiphyse',
  'Metaphyse',
  'Epiphysenfuge',
  'Spongiosa',
  'Kompakta',
  'Diaphyse',
  'Markhöhle',
];

const BONE_LAYERS_LABELS = [
  'Rotes Knochenmark',
  'Endost (innere Knochenhaut)',
  'Gelbes Knochenmark',
  'Periost (äußere Knochenhaut)',
  'Arterie (Blutversorgung)',
  'distale Epiphyse',
];

const BONE_TYPE_LABELS = [
  'Röhrenknochen (Femur / Humerus)',
  'Kurzer Knochen (Karpal- / Tarsalknochen)',
  'Flacher Knochen (Sternum / Scapula)',
  'Irregulärer Knochen (Wirbel)',
  'Sesambein (Patella)',
];

const DIAGRAM_LONG_BONE_TASK = {
  id: 'diag-long-bone',
  title: 'Röhrenknochen: Zonen & Hauptaufbau beschriften',
  instruction:
    'Wähle einen nummerierten Punkt auf dem Röhrenknochen (Folie 3) und ordne ihm den exakten anatomischen Fachbegriff zu.',
  diagram: 'long_bone' as const,
  labelPool: LONG_BONE_LABELS,
  pins: [
    {
      id: 'p1',
      number: 1,
      x: 50,
      y: 7,
      correctLabel: 'hyaliner Knorpel',
      hint: 'Glatte Gelenkflächen-Schutzschicht ganz oben und unten.',
    },
    {
      id: 'p2',
      number: 2,
      x: 20,
      y: 17,
      correctLabel: 'proximale Epiphyse',
      hint: 'Körpernahes (oberes) verdicktes Knochenende.',
    },
    {
      id: 'p3',
      number: 3,
      x: 74,
      y: 26,
      correctLabel: 'Metaphyse',
      hint: 'Übergangsbereich zwischen Epiphyse und Diaphyse.',
    },
    {
      id: 'p4',
      number: 4,
      x: 50,
      y: 28,
      correctLabel: 'Epiphysenfuge',
      hint: 'Wachstumsfuge: zeigt im Röntgenbild, ob der Knochen noch wächst.',
    },
    {
      id: 'p5',
      number: 5,
      x: 34,
      y: 19,
      correctLabel: 'Spongiosa',
      hint: 'Lockeres, schwammartiges Knochenbälkchenwerk im Inneren der Enden.',
    },
    {
      id: 'p6',
      number: 6,
      x: 27,
      y: 52,
      correctLabel: 'Kompakta',
      hint: 'Extrem dichte, feste äußere Rindenschicht am Schaft.',
    },
    {
      id: 'p7',
      number: 7,
      x: 78,
      y: 55,
      correctLabel: 'Diaphyse',
      hint: 'Langer, röhrenförmiger Knochenschaft zwischen beiden Enden.',
    },
    {
      id: 'p8',
      number: 8,
      x: 50,
      y: 54,
      correctLabel: 'Markhöhle',
      hint: 'Hohlraum im Schaftinneren, der Knochenmark enthält.',
    },
  ],
};

const DIAGRAM_BONE_LAYERS_TASK = {
  id: 'diag-bone-layers',
  title: 'Feinbau & Häute des Röhrenknochens beschriften',
  instruction:
    'Ordne die feineren Schichten und Versorgungsstrukturen aus Folie 3 (Knochenmark, Knochenhäute & Gefäße) korrekt zu.',
  diagram: 'bone_layers' as const,
  labelPool: BONE_LAYERS_LABELS,
  pins: [
    {
      id: 'bl1',
      number: 1,
      x: 50,
      y: 20,
      correctLabel: 'Rotes Knochenmark',
      hint: 'Sitzt oben in den Zwischenräumen der Spongiosa und bildet Blutzellen.',
    },
    {
      id: 'bl2',
      number: 2,
      x: 41,
      y: 44,
      correctLabel: 'Endost (innere Knochenhaut)',
      hint: 'Kleidet die Markhöhle von innen aus.',
    },
    {
      id: 'bl3',
      number: 3,
      x: 50,
      y: 58,
      correctLabel: 'Gelbes Knochenmark',
      hint: 'Fettreiches Knochenmark in der Mitte der Markhöhle.',
    },
    {
      id: 'bl4',
      number: 4,
      x: 26,
      y: 56,
      correctLabel: 'Periost (äußere Knochenhaut)',
      hint: 'Empfindliche, schützende Außenhaut rund um den Knochen.',
    },
    {
      id: 'bl5',
      number: 5,
      x: 70,
      y: 62,
      correctLabel: 'Arterie (Blutversorgung)',
      hint: 'Versorgt das lebende Knochengewebe über den Schaft mit Nährstoffen.',
    },
    {
      id: 'bl6',
      number: 6,
      x: 20,
      y: 84,
      correctLabel: 'distale Epiphyse',
      hint: 'Körperfernes (unteres) Gelenkende des Röhrenknochens.',
    },
  ],
};

const DIAGRAM_BONE_TYPES_TASK = {
  id: 'diag-bone-types',
  title: 'Die 5 Knochentypen & ihre Beispiele zuordnen',
  instruction:
    'Ordne jeder abgebildeten Knochenform den korrekten Knochentyp samt lateinisch-deutschem Beispiel aus den Folien 7–12 zu.',
  diagram: 'bone_types' as const,
  labelPool: BONE_TYPE_LABELS,
  pins: [
    {
      id: 'bt1',
      number: 1,
      x: 11,
      y: 50,
      correctLabel: 'Röhrenknochen (Femur / Humerus)',
      hint: 'Hohl, 2 verdickte Enden, außen Kompakta, innen Spongiosa.',
    },
    {
      id: 'bt2',
      number: 2,
      x: 30,
      y: 50,
      correctLabel: 'Kurzer Knochen (Karpal- / Tarsalknochen)',
      hint: 'Würfel- bis quaderförmig, dünnere Außenschicht, keine scharfe Grenze zur Spongiosa.',
    },
    {
      id: 'bt3',
      number: 3,
      x: 50,
      y: 50,
      correctLabel: 'Flacher Knochen (Sternum / Scapula)',
      hint: 'Flach, kompakt, feste Außenschicht, schmale Innenschicht.',
    },
    {
      id: 'bt4',
      number: 4,
      x: 70,
      y: 50,
      correctLabel: 'Irregulärer Knochen (Wirbel)',
      hint: 'Unregelmäßig geformt, passt in kein Schema.',
    },
    {
      id: 'bt5',
      number: 5,
      x: 89,
      y: 50,
      correctLabel: 'Sesambein (Patella)',
      hint: 'Klein, in Muskelsehnen eingebettet; Anzahl variabel (Ausnahme: Kniescheiben).',
    },
  ],
};

export const BONE_POWERPOINT_SLIDES: SlideItem[] = [
  {
    id: 'slide-1',
    slideNumber: 1,
    title: 'Folie 1 · Einstieg: KNOCHEN',
    imageUrl: '/assets/aistudio/3f0f9fd42c0b82a54a7f7c99270a404b-0_ec4c08fd.png',
    audioStartSec: 0,
    takeaways: [
      'Thema der Lerneinheit 1: Anatomie, Aufbau und Funktion unserer Knochen.',
      'Alle folgenden 11 Inhaltsfolien sind 1:1 prüfungsrelevant.',
    ],
  },
  {
    id: 'slide-2',
    slideNumber: 2,
    title: 'Folie 2 · FUNKTION des Skeletts',
    imageUrl: '/assets/aistudio/3f0f9fd42c0b82a54a7f7c99270a404b-1_ae5c2336.png',
    audioStartSec: 13,
    takeaways: [
      'Schutz: Thorax (Herz & Lunge) und Schädel (Gehirn).',
      'Speicher von Ca²⁺ (Calcium-Ionen) und Phosphat.',
      'Produziert Blutzellen im Knochenmark.',
      'Bildet den passiven Bewegungsapparat.',
    ],
  },
  {
    id: 'slide-3',
    slideNumber: 3,
    title: 'Folie 3 · AUFBAU eines Röhrenknochens',
    imageUrl: '/assets/aistudio/3f0f9fd42c0b82a54a7f7c99270a404b-2_2b310df9.png',
    audioStartSec: 29,
    takeaways: [
      'Zonen links: proximale Epiphyse · Metaphyse · Diaphyse · Metaphyse · distale Epiphyse.',
      'Strukturen rechts: hyaliner Knorpel, Spongiosa, Epiphysenfuge, Rotes Knochenmark, Endost, Kompakta, Markhöhle, Gelbes Knochenmark, Periost und Arterie.',
    ],
  },
  {
    id: 'slide-4',
    slideNumber: 4,
    title: 'Folie 4 · AUFBAU im Querschnitt',
    imageUrl: '/assets/aistudio/3f0f9fd42c0b82a54a7f7c99270a404b-3_c5e128cd.png',
    audioStartSec: 40,
    takeaways: [
      'In den Epiphysen überwiegt lockeres Schwammgewebe (Spongiosa) unter dünnem Knorpel.',
      'Im Schaft (Diaphyse) bildet die extrem dichte Kompakta ein hohles Rohr um die Markhöhle (Leichtbauprinzip).',
    ],
  },
  {
    id: 'slide-5',
    slideNumber: 5,
    title: 'Folie 5 · Epiphysenfuge offen oder geschlossen?',
    imageUrl: '/assets/aistudio/3f0f9fd42c0b82a54a7f7c99270a404b-4_c4904656.png',
    audioStartSec: 53,
    takeaways: [
      'Links (offen): Deutliche dunkle Knorpelfuge im Röntgenbild — der Knochen wächst noch in die Länge.',
      'Rechts (geschlossen): Nur noch eine helle Epiphysenlinie („epiphyseal scar“ an Femur & Tibia) — Wachstum beendet.',
    ],
  },
  {
    id: 'slide-6',
    slideNumber: 6,
    title: 'Folie 6 · Bänder und Sehnen',
    imageUrl: '/assets/aistudio/3f0f9fd42c0b82a54a7f7c99270a404b-5_9278fca1.png',
    audioStartSec: 60,
    takeaways: [
      'Bänder: Bindegewebsartige Strukturen, die Knochen miteinander verbinden → Merksatz B-K-B (Knochen–Band–Knochen / Band-Knochen-Band).',
      'Sehnen: Verbinden Muskeln mit Knochen → Merksatz K-S-M-S-K (Knochen–Sehne–Muskel–Sehne–Knochen).',
    ],
  },
  {
    id: 'slide-7',
    slideNumber: 7,
    title: 'Folie 7 · FORM / TYP (Übersicht)',
    imageUrl: '/assets/aistudio/3f0f9fd42c0b82a54a7f7c99270a404b-6_3fd86314.png',
    audioStartSec: 63,
    takeaways: [
      'Die 5 Knochenformen: Röhrenknochen, kurze Knochen, platte Knochen, irreguläre Knochen, Sesambeine.',
      'Leitsatz: Die Form folgt immer der mechanischen Funktion.',
    ],
  },
  {
    id: 'slide-8',
    slideNumber: 8,
    title: 'Folie 8 · Röhrenknochen',
    imageUrl: '/assets/aistudio/3f0f9fd42c0b82a54a7f7c99270a404b-7_3dc7e413.png',
    audioStartSec: 68,
    takeaways: [
      'Merkmale: hohl, 2 verdickte Enden, außen sehr dicht (Kompakta), innen locker (Spongiosa).',
      'Beispiele: Humerus (Oberarmknochen), Ulna (Elle), Radius (Speiche), Femur (Oberschenkelknochen), Tibia (Schienbein), Fibula (Wadenbein).',
    ],
  },
  {
    id: 'slide-9',
    slideNumber: 9,
    title: 'Folie 9 · Kurze Knochen',
    imageUrl: '/assets/aistudio/3f0f9fd42c0b82a54a7f7c99270a404b-8_996311ce.png',
    audioStartSec: 73,
    takeaways: [
      'Merkmale: würfel-/quaderförmig, dünnere Außenschicht, keine scharfe Grenze zur Spongiosa.',
      'Beispiele: Karpalknochen (Handwurzelknochen) und Tarsalknochen (Fußwurzelknochen).',
    ],
  },
  {
    id: 'slide-10',
    slideNumber: 10,
    title: 'Folie 10 · Platte Knochen',
    imageUrl: '/assets/aistudio/3f0f9fd42c0b82a54a7f7c99270a404b-9_db5eed3e.png',
    audioStartSec: 79,
    takeaways: [
      'Merkmale: flach, kompakt, feste Außenschicht, schmale Innenschicht.',
      'Beispiele: Sternum (Brustbein), Scapula (Schulterblätter), Costae (Rippen), Os ilium (Darmbeinschaufel).',
    ],
  },
  {
    id: 'slide-11',
    slideNumber: 11,
    title: 'Folie 11 · Irreguläre Knochen',
    imageUrl: '/assets/aistudio/3f0f9fd42c0b82a54a7f7c99270a404b-10_e1d8e8e2.png',
    audioStartSec: 84,
    takeaways: [
      'Merkmale: unregelmäßig geformt, passen in kein Schema.',
      'Beispiel: Wirbel der Wirbelsäule.',
    ],
  },
  {
    id: 'slide-12',
    slideNumber: 12,
    title: 'Folie 12 · Sesambein',
    imageUrl: '/assets/aistudio/3f0f9fd42c0b82a54a7f7c99270a404b-11_79d50c13.png',
    audioStartSec: 90,
    takeaways: [
      'Merkmale: klein, in Muskelsehnen eingebettet, Anzahl variabel — Ausnahme: Kniescheiben (hat jeder Mensch).',
      'Beispiel: Patella (Kniescheibe).',
    ],
  },
];

const VARIANT_A: PracticeTestVariant = {
  id: 'variante-a',
  title: 'Probetest A: Grundlagen, Aufbau & Zonen',
  subtitle: '10× Single Choice · 10× Multiple Answer · 4× Offene Fragen · 2× Bilder beschriften',
  estimatedMinutes: 20,
  singleChoice: [
    {
      id: 'a-sc-1',
      prompt: 'Welcher Begriff aus der PowerPoint-Folie „Funktion“ beschreibt die mechanische Rolle der Knochen für Bewegung?',
      options: [
        'Aktiver Bewegungsapparat',
        'Passiver Bewegungsapparat',
        'Vegetatives Nervensystem',
        'Willkürliche Muskelkontraktion',
      ],
      correctIndex: 1,
      explanation:
        'Knochen bilden den passiven Bewegungsapparat (sie bewegen sich nicht selbst, sondern werden von den Muskeln über Sehnen bewegt).',
    },
    {
      id: 'a-sc-2',
      prompt: 'Welche beiden Mineralstoffe werden laut Folie 2 im Knochen gespeichert?',
      options: [
        'Natrium und Chlorid',
        'Eisen und Jod',
        'Ca²⁺ (Calcium) und Phosphat',
        'Kalium und Sulfat',
      ],
      correctIndex: 2,
      explanation:
        'Der Knochen ist ein zentraler Speicher von Ca²⁺ (Calcium) und Phosphat.',
    },
    {
      id: 'a-sc-3',
      prompt: 'Wie nennt man die Zone eines Röhrenknochens, die direkt zwischen Epiphyse und Diaphyse liegt?',
      options: ['Periost', 'Metaphyse', 'Endost', 'Sesambein'],
      correctIndex: 1,
      explanation:
        'Zwischen Epiphyse (Knochenende) und Diaphyse (Schaft) liegt jeweils die Metaphyse.',
    },
    {
      id: 'a-sc-4',
      prompt: 'Welche Schicht überzieht die Gelenkflächen an der proximalen und distalen Epiphyse?',
      options: ['Gelbes Knochenmark', 'Hyaliner Knorpel', 'Periost', 'Kompakta'],
      correctIndex: 1,
      explanation:
        'An beiden Gelenkenden sorgt eine glatte Schicht aus hyalinem Knorpel für reibungsarme Bewegung.',
    },
    {
      id: 'a-sc-5',
      prompt: 'Was ist der Unterschied zwischen Periost und Endost?',
      options: [
        'Periost ist die äußere Knochenhaut, Endost kleidet die innere Markhöhle aus',
        'Periost liegt im Kniegelenk, Endost nur im Schädel',
        'Periost ist gelbes Fettmark, Endost ist rotes Mark',
        'Beides sind lateinische Namen für die Kniescheibe',
      ],
      correctIndex: 0,
      explanation:
        'Periost (peri = um herum) ist die äußere Knochenhaut; Endost (endo = innen) kleidet die Markhöhle von innen aus.',
    },
    {
      id: 'a-sc-6',
      prompt: 'Welche Eselsbrücke gilt laut Folie 6 für BÄNDER?',
      options: ['K-S-M-S-K', 'B-K-B', 'M-B-M', 'S-K-S'],
      correctIndex: 1,
      explanation:
        'Bänder verbinden Knochen mit Knochen (B-K-B). Sehnen verbinden Knochen mit Muskel (K-S-M-S-K).',
    },
    {
      id: 'a-sc-7',
      prompt: 'Was bedeutet eine im Röntgenbild als Narbe („epiphyseal scar“) sichtbare geschlossene Epiphysenfuge?',
      options: [
        'Der Knochen wächst ab jetzt doppelt so schnell',
        'Das Längenwachstum dieses Knochens ist abgeschlossen',
        'Die Markhöhle ist gebrochen',
        'Der Patient hat zu wenig Calcium',
      ],
      correctIndex: 1,
      explanation:
        'Ist die Epiphysenfuge verknöchert („epiphyseal scar“), ist das Längenwachstum beendet.',
    },
    {
      id: 'a-sc-8',
      prompt: 'Welches Knochenmark liegt hauptsächlich im Hohlraum des Schaftes (Markhöhle)?',
      options: [
        'Hyalines Knochenmark',
        'Gelbes Knochenmark',
        'Karpalknochenmark',
        'Knorpelmark',
      ],
      correctIndex: 1,
      explanation:
        'In der Markhöhle der Diaphyse liegt bei Erwachsenen vor allem das gelbe Knochenmark (Fettmark), während rotes Knochenmark in der Spongiosa sitzt.',
    },
    {
      id: 'a-sc-9',
      prompt: 'Welcher Unterarmknochen gehört auf Folie 8 NICHT zu den Beispielen für Röhrenknochen?',
      options: [
        'Ulna (Elle)',
        'Radius (Speiche)',
        'Humerus (Oberarmknochen)',
        'Scapula (Schulterblatt)',
      ],
      correctIndex: 3,
      explanation:
        'Scapula (Schulterblatt) ist ein platter Knochen; Humerus, Ulna und Radius sind Röhrenknochen.',
    },
    {
      id: 'a-sc-10',
      prompt: 'Warum bildet der Körper beim Röhrenknochen außen die dichte Kompakta und innen die lockere Spongiosa?',
      options: [
        'Wegen des Leichtbauprinzips: maximale Stabilität bei geringem Gewicht',
        'Damit Luft in den Knochen strömen kann',
        'Damit die Sehnen im Inneren verlaufen können',
        'Weil Spongiosa härter ist als Kompakta',
      ],
      correctIndex: 0,
      explanation:
        'Die äußere Kompakta trägt die Hauptbiege- und Druckkräfte; die innere Spongiosa spart enorm Gewicht und beherbergt Knochenmark.',
    },
  ],
  multipleAnswer: [
    {
      id: 'a-ma-1',
      prompt: 'Welche Funktionen des Knochens stehen direkt auf Folie 2 („FUNKTION“)?',
      options: [
        'Schutz (Thorax & Schädel)',
        'Speicher von Ca²⁺ und Phosphat',
        'Produziert Blutzellen',
        'Passiver Bewegungsapparat',
      ],
      correctIndices: [0, 1, 2, 3],
      explanation:
        'Alle vier Punkte stehen exakt so auf Folie 2 der PowerPoint!',
    },
    {
      id: 'a-ma-2',
      prompt: 'Welche Strukturen gehören laut Folie 3 zum Aufbau eines Röhrenknochens?',
      options: [
        'Proximale & distale Epiphyse',
        'Metaphyse & Diaphyse',
        'Periost & Endost',
        'Arterie & hyaliner Knorpel',
      ],
      correctIndices: [0, 1, 2, 3],
      explanation:
        'Alle aufgezählten Zonen, Häute und Gefäße sind auf dem beschrifteten Röhrenknochen-Diagramm von Folie 3 eingezeichnet.',
    },
    {
      id: 'a-ma-3',
      prompt: 'Welche der folgenden Knochen sind Beispiele für Röhrenknochen auf Folie 8?',
      options: [
        'Femur (Oberschenkelknochen)',
        'Tibia (Schienbein) & Fibula (Wadenbein)',
        'Humerus (Oberarmknochen), Ulna (Elle) & Radius (Speiche)',
        'Sternum (Brustbein)',
      ],
      correctIndices: [0, 1, 2],
      explanation:
        'Folie 8 zeigt genau diese 6 Röhrenknochen (Humerus, Ulna, Radius, Femur, Tibia, Fibula); das Sternum ist ein platter Knochen.',
    },
    {
      id: 'a-ma-4',
      prompt: 'Was trifft auf Bänder und Sehnen (Folie 6) zu?',
      options: [
        'Bänder verbinden Knochen miteinander (B-K-B)',
        'Sehnen folgen der Kette Knochen–Sehne–Muskel–Sehne–Knochen (K-S-M-S-K)',
        'Bänder sind bindegewebsartige Strukturen',
        'Sehnen bestehen ausschließlich aus Kompakta',
      ],
      correctIndices: [0, 1, 2],
      explanation:
        'Bänder (B-K-B) verbinden Knochen mit Knochen; Sehnen (K-S-M-S-K) verankern Muskeln an Knochen.',
    },
    {
      id: 'a-ma-5',
      prompt: 'Welche Merkmale beschreiben kurze Knochen (Folie 9)?',
      options: [
        'Würfel- bis quaderförmig',
        'Dünnere Außenschicht',
        'Keine scharfe Grenze zur Spongiosa',
        'Zwei lange verdickte Enden mit Markhöhle',
      ],
      correctIndices: [0, 1, 2],
      explanation:
        'Würfel-quaderförmig, dünnere Außenschicht und keine scharfe Grenze zur Spongiosa stehen direkt auf Folie 9.',
    },
    {
      id: 'a-ma-6',
      prompt: 'Welche Beispiele zählen auf Folie 10 zu den platten Knochen?',
      options: [
        'Sternum (Brustbein)',
        'Scapula (Schulterblätter)',
        'Costae (Rippen)',
        'Os ilium (Darmbeinschaufel)',
      ],
      correctIndices: [0, 1, 2, 3],
      explanation:
        'Alle vier Beispiele (Sternum, Scapula, Costae, Os ilium) stehen exakt auf Folie 10!',
    },
    {
      id: 'a-ma-7',
      prompt: 'Was trifft auf die beiden Röntgenbilder der Epiphysenfuge (Folie 5) zu?',
      options: [
        'Eine offene Epiphysenfuge erscheint als dunkle Linie/Fuge',
        'Bei offener Fuge findet noch Längenwachstum statt',
        'Bei geschlossener Fuge sieht man eine „epiphyseal scar“ an Femur und Tibia',
        'Eine geschlossene Fuge bedeutet, dass sofort neues Knorpelwachstum startet',
      ],
      correctIndices: [0, 1, 2],
      explanation:
        'Dunkler Knorpelspalt = offene Fuge (wächst noch); verknöcherte Linie („epiphyseal scar“) = Wachstum abgeschlossen.',
    },
    {
      id: 'a-ma-8',
      prompt: 'Welche Aussagen über Sesambeine (Folie 12) sind richtig?',
      options: [
        'Sie sind klein und in Muskelsehnen eingebettet',
        'Ihre Anzahl ist beim Menschen variabel',
        'Ausnahme bei der variablen Anzahl sind die Kniescheiben (Patella)',
        'Sie bilden das gesamte Brustbein',
      ],
      correctIndices: [0, 1, 2],
      explanation:
        'Sesambeine sind klein, liegen in Muskelsehnen, ihre Anzahl variiert – bis auf die Kniescheiben (Patella).',
    },
    {
      id: 'a-ma-9',
      prompt: 'Welche Merkmale gelten für platte Knochen (Folie 10)?',
      options: [
        'Flach und kompakt',
        'Feste Außenschicht',
        'Schmale Innenschicht',
        'Unregelmäßige Fortsätze ohne jedes Schema',
      ],
      correctIndices: [0, 1, 2],
      explanation:
        'Flach, kompakt, feste Außenschicht und schmale Innenschicht kennzeichnen platte Knochen; „kein Schema“ gilt für irreguläre Knochen.',
    },
    {
      id: 'a-ma-10',
      prompt: 'Welche Aussagen über Rotes und Gelbes Knochenmark stimmen?',
      options: [
        'Rotes Knochenmark liegt in der Spongiosa der Epiphysen',
        'Rotes Knochenmark produziert Blutzellen',
        'Gelbes Knochenmark liegt in der Markhöhle des Schafts',
        'Beide Markarten liegen außen auf dem Periost',
      ],
      correctIndices: [0, 1, 2],
      explanation:
        'Rotes Mark (Blutbildung) liegt in der Spongiosa; gelbes Mark (Fettmark) füllt die zentrale Markhöhle der Diaphyse.',
    },
  ],
  openQuestions: [
    {
      id: 'a-open-1',
      prompt:
        'Nenne alle 4 Hauptfunktionen der Knochen von Folie 2 (inklusive den beiden genannten Mineralien und der Art des Bewegungsapparats).',
      sampleAnswer:
        '1. Schutz innerer Organe (Thorax schützt Herz/Lunge, Schädel das Gehirn). 2. Speicher von Calcium (Ca²⁺) und Phosphat. 3. Produktion von Blutzellen (im roten Knochenmark). 4. Passiver Bewegungsapparat.',
      maxPoints: 4,
      keywords: [
        { label: 'Schutz (Thorax / Schädel)', patterns: ['schutz', 'schütz', 'thorax', 'schädel', 'organe'], points: 1 },
        { label: 'Speicher von Ca²⁺ und Phosphat', patterns: ['ca', 'calcium', 'kalzium', 'phosphat', 'speicher'], points: 1 },
        { label: 'Produziert Blutzellen', patterns: ['blut', 'blutzell', 'knochenmark'], points: 1 },
        { label: 'Passiver Bewegungsapparat', patterns: ['passiv', 'bewegungsapparat'], points: 1 },
      ],
    },
    {
      id: 'a-open-2',
      prompt:
        'Erkläre den Unterschied zwischen Bändern und Sehnen mithilfe der beiden Eselsbrücken B-K-B und K-S-M-S-K von Folie 6.',
      sampleAnswer:
        'Bänder sind bindegewebsartige Strukturen, die Knochen miteinander verbinden (B-K-B: Knochen–Band–Knochen). Sehnen verbinden hingegen Muskeln mit Knochen (K-S-M-S-K: Knochen–Sehne–Muskel–Sehne–Knochen).',
      maxPoints: 4,
      keywords: [
        { label: 'Bänder verbinden Knochen mit Knochen', patterns: ['knochen miteinander', 'knochen mit knochen', 'knochen und knochen', 'bindegeweb'], points: 1.5 },
        { label: 'Eselsbrücke B-K-B', patterns: ['b-k-b', 'bkb'], points: 0.5 },
        { label: 'Sehnen verbinden Muskel mit Knochen', patterns: ['muskel', 'sehne'], points: 1.5 },
        { label: 'Eselsbrücke K-S-M-S-K', patterns: ['k-s-m-s-k', 'ksmsk'], points: 0.5 },
      ],
    },
    {
      id: 'a-open-3',
      prompt:
        'Wie unterscheidet man auf einem Röntgenbild eine offene von einer geschlossenen Epiphysenfuge, und was sagt das aus?',
      sampleAnswer:
        'Eine offene Epiphysenfuge sieht man als dunklen Knorpelspalt zwischen Epiphyse und Metaphyse – sie zeigt, dass der Knochen noch wächst. Bei einer geschlossenen Fuge ist der Knorpel verknöchert und nur noch eine helle Narbe/Linie („epiphyseal scar“) sichtbar – das Längenwachstum ist beendet.',
      maxPoints: 4,
      keywords: [
        { label: 'Offen: Spalt/Fuge sichtbar = wächst noch', patterns: ['offen', 'spalt', 'knorpel', 'dunkel', 'wächst'], points: 2 },
        { label: 'Geschlossen: verknöchert / Scar = ausgewachsen', patterns: ['geschlossen', 'verknöchert', 'scar', 'linie', 'beendet', 'abgeschlossen', 'nicht mehr'], points: 2 },
      ],
    },
    {
      id: 'a-open-4',
      prompt:
        'Beschreibe den Aufbau eines Röhrenknochens vom äußeren Periost bis zur inneren Markhöhle und erkläre das Leichtbauprinzip.',
      sampleAnswer:
        'Außen liegt die Knochenhaut (Periost), darunter die sehr dichte Kompakta für Stabilität. Innen in den Enden (proximale/distale Epiphyse, bedeckt mit hyalinem Knorpel) liegt die schwammartige Spongiosa mit rotem Knochenmark. Im Schaft (Diaphyse) umgibt das Endost die Markhöhle mit gelbem Knochenmark. Durch diese hohle Bauweise spart der Knochen Gewicht bei maximaler Festigkeit (Leichtbau).',
      maxPoints: 5,
      keywords: [
        { label: 'Periost & Endost / Knochenhäute', patterns: ['periost', 'endost', 'knochenhaut'], points: 1 },
        { label: 'Kompakta (außen, dicht)', patterns: ['kompakta', 'compacta', 'dicht'], points: 1 },
        { label: 'Spongiosa (innen, locker) & Epiphyse/Diaphyse', patterns: ['spongiosa', 'epiphyse', 'diaphyse'], points: 1 },
        { label: 'Markhöhle / rotes & gelbes Knochenmark', patterns: ['markhöhle', 'knochenmark', 'rot', 'gelb'], points: 1 },
        { label: 'Leichtbau / Gewicht sparen', patterns: ['leichtbau', 'gewicht', 'hohl', 'stabil'], points: 1 },
      ],
    },
  ],
  diagramTasks: [DIAGRAM_LONG_BONE_TASK, DIAGRAM_BONE_LAYERS_TASK],
};

const VARIANT_B: PracticeTestVariant = {
  id: 'variante-b',
  title: 'Probetest B: Latein-Begriffe, Knochentypen & Transfer',
  subtitle: 'Fokus auf alle 5 Knochentypen, lateinische Fachbegriffe und Knochen-Feinbau',
  estimatedMinutes: 20,
  singleChoice: [
    {
      id: 'b-sc-1',
      prompt: 'Welcher lateinische Begriff bezeichnet die Rippen (platte Knochen)?',
      options: ['Scapula', 'Costae', 'Sternum', 'Os ilium'],
      correctIndex: 1,
      explanation:
        'Costae = Rippen, Sternum = Brustbein, Scapula = Schulterblatt, Os ilium = Darmbeinschaufel.',
    },
    {
      id: 'b-sc-2',
      prompt: 'Was versteht man unter „Tarsalknochen“ auf Folie 9?',
      options: [
        'Handwurzelknochen',
        'Fußwurzelknochen',
        'Unterarmknochen',
        'Schädelknochen',
      ],
      correctIndex: 1,
      explanation:
        'Tarsalknochen = Fußwurzelknochen; Karpalknochen = Handwurzelknochen.',
    },
    {
      id: 'b-sc-3',
      prompt: 'Welche Kombination aus lateinischem und deutschem Namen stimmt?',
      options: [
        'Tibia = Wadenbein',
        'Fibula = Schienbein',
        'Ulna = Elle',
        'Humerus = Speiche',
      ],
      correctIndex: 2,
      explanation:
        'Ulna = Elle, Radius = Speiche, Humerus = Oberarmknochen, Tibia = Schienbein, Fibula = Wadenbein.',
    },
    {
      id: 'b-sc-4',
      prompt: 'Welcher Knochen gehört zu den platten Knochen und bildet die Darmbeinschaufel des Beckens?',
      options: ['Os ilium', 'Patella', 'Fibula', 'Radius'],
      correctIndex: 0,
      explanation:
        'Os ilium (Darmbeinschaufel) steht auf Folie 10 als Beispiel für platte Knochen.',
    },
    {
      id: 'b-sc-5',
      prompt: 'Was bedeutet „distale Epiphyse“ im Gegensatz zur „proximalen Epiphyse“?',
      options: [
        'Das körperferne Knochenende',
        'Der mittlere Teil des Schaftes',
        'Nur die äußere Knochenhaut',
        'Das Fettmark im Inneren',
      ],
      correctIndex: 0,
      explanation:
        'Proximal bedeutet körpernah, distal bedeutet körperfern.',
    },
    {
      id: 'b-sc-6',
      prompt: 'Welche Struktur versorgt das lebende Knochengewebe laut Folie 3 direkt mit Blut und Nährstoffen?',
      options: ['Hyaliner Knorpel', 'Arterie', 'Sesambein', 'Tarsalknochen'],
      correctIndex: 1,
      explanation:
        'Auf Folie 3 ist die eintretende Arterie in der Diaphyse eingezeichnet, die das Knochengewebe versorgt.',
    },
    {
      id: 'b-sc-7',
      prompt: 'Welche Aussage zur Anzahl der Sesambeine steht direkt auf Folie 12?',
      options: [
        'Jeder Mensch hat exakt 20 Sesambeine',
        'Anzahl variabel, Ausnahme: Kniescheiben',
        'Sie kommen nur bei Neugeborenen vor',
        'Es gibt immer genau 1 Sesambein pro Körper',
      ],
      correctIndex: 1,
      explanation:
        'Auf Folie 12 steht wörtlich: „Anzahl variabel, Ausnahme: Kniescheiben“.',
    },
    {
      id: 'b-sc-8',
      prompt: 'Welches Merkmal unterscheidet kurze Knochen (Folie 9) strukturell von Röhrenknochen?',
      options: [
        'Sie besitzen eine riesige Markhöhle im langen Schaft',
        'Sie sind würfel-/quaderförmig, haben eine dünnere Außenschicht und keine scharfe Grenze zur Spongiosa',
        'Sie bestehen zu 100 % aus Gelenkknorpel',
        'Sie wachsen über zwei lange Metaphysen in die Höhe',
      ],
      correctIndex: 1,
      explanation:
        'Kurze Knochen sind würfel-/quaderförmig mit dünnerer Außenschicht ohne scharfe Grenze zur Spongiosa.',
    },
    {
      id: 'b-sc-9',
      prompt: 'Was verbindet die Eselsbrücke K-S-M-S-K?',
      options: [
        'Knochen – Sehne – Muskel – Sehne – Knochen',
        'Knorpel – Spongiosa – Markhöhle – Schaft – Kompakta',
        'Karpalknochen – Sternum – Metaphyse – Scapula – Kniescheibe',
        'Knochen – Schaft – Muskel – Schutz – Kalzium',
      ],
      correctIndex: 0,
      explanation:
        'K-S-M-S-K beschreibt den Kraftverlauf: Knochen – Sehne – Muskel – Sehne – Knochen.',
    },
    {
      id: 'b-sc-10',
      prompt: 'Warum zählt man unsere Wirbel zu den irregulären Knochen (Folie 11)?',
      options: [
        'Weil sie unregelmäßig geformt sind und in kein Schema passen',
        'Weil sie würfel-quaderförmig sind',
        'Weil sie in Muskelsehnen eingebettet sind',
        'Weil sie aus zwei identischen Epiphysen bestehen',
      ],
      correctIndex: 0,
      explanation:
        'Folie 11 nennt exakt diese beiden Punkte: „unregelmäßig geformt“ und „passen in kein Schema“.',
    },
  ],
  multipleAnswer: [
    {
      id: 'b-ma-1',
      prompt: 'Welche lateinisch-deutschen Paare gehören zu den RÖHRENKNOCHEN (Folie 8)?',
      options: [
        'Humerus = Oberarmknochen',
        'Ulna = Elle & Radius = Speiche',
        'Femur = Oberschenkelknochen',
        'Tibia = Schienbein & Fibula = Wadenbein',
      ],
      correctIndices: [0, 1, 2, 3],
      explanation:
        'Alle sechs Beispiele stammen direkt von Folie 8 (Röhrenknochen).',
    },
    {
      id: 'b-ma-2',
      prompt: 'Welche Beispiele zählen zu den KURZEN KNOCHEN (Folie 9)?',
      options: [
        'Karpalknochen (Handwurzelknochen)',
        'Tarsalknochen (Fußwurzelknochen)',
        'Costae (Rippen)',
        'Patella (Kniescheibe)',
      ],
      correctIndices: [0, 1],
      explanation:
        'Karpalknochen und Tarsalknochen sind kurze Knochen; Costae sind platte Knochen, Patella ist ein Sesambein.',
    },
    {
      id: 'b-ma-3',
      prompt: 'Welche lateinischen Namen gehören zu den PLATTEN KNOCHEN (Folie 10)?',
      options: [
        'Sternum (Brustbein)',
        'Scapula (Schulterblätter)',
        'Costae (Rippen)',
        'Os ilium (Darmbeinschaufel)',
      ],
      correctIndices: [0, 1, 2, 3],
      explanation:
        'Sternum, Scapula, Costae und Os ilium sind genau die vier Beispiele auf Folie 10.',
    },
    {
      id: 'b-ma-4',
      prompt: 'Welche Schichten bzw. Zonen erkennt man am Längsschnitt eines Röhrenknochens (Folie 3)?',
      options: [
        'Hyaliner Knorpel an den Enden',
        'Epiphysenfuge zwischen Epiphyse und Metaphyse',
        'Periost außen & Endost innen',
        'Gelbes Knochenmark in der Markhöhle',
      ],
      correctIndices: [0, 1, 2, 3],
      explanation:
        'Alle vier Aussagen beschreiben exakt Bestandteile von Folie 3.',
    },
    {
      id: 'b-ma-5',
      prompt: 'Welche Funktionen erfüllt das Skelett als „passiver Bewegungsapparat“?',
      options: [
        'Es bietet Muskeln über Sehnen (K-S-M-S-K) stabile Hebelarme',
        'Bänder (B-K-B) stabilisieren Knochen untereinander im Gelenk',
        'Knochen verkürzen sich selbstständig wie Muskelfasern',
        'Hyaliner Knorpel verringert Reibung auf den Gelenkflächen',
      ],
      correctIndices: [0, 1, 3],
      explanation:
        'Nur Muskeln kontrahieren aktiv; Knochen, Bänder und Knorpel bilden den passiven Teil.',
    },
    {
      id: 'b-ma-6',
      prompt: 'Was zeigt der Querschnitt-Vergleich auf Folie 4?',
      options: [
        'In der Epiphyse füllt schwammartige Spongiosa den größten Teil des Querschnitts',
        'In der Diaphyse bildet die Kompakta einen dicken, festen Ring um die hohle Markhöhle',
        'Der Querschnitt verändert sich vom Gelenkende zum Schaft hin deutlich',
        'Alle Querschnitte vom Kopf bis zum Fußende sind exakt gleich dick und massiv',
      ],
      correctIndices: [0, 1, 2],
      explanation:
        'Folie 4 visualisiert den stufenweisen Übergang von Spongiosa-reichen Enden zur hohlen Kompakta-Röhre im Schaft.',
    },
    {
      id: 'b-ma-7',
      prompt: 'Welche Organe werden laut Folie 2 besonders geschützt?',
      options: [
        'Herz und Lunge durch den Thorax (Brustkorb)',
        'Das Gehirn durch den Schädel',
        'Die Kniescheibe durch die Fingernägel',
        'Das Rückenmark im Wirbelkanal',
      ],
      correctIndices: [0, 1, 3],
      explanation:
        'Thorax (Herz/Lunge), Schädel (Gehirn) und Wirbelsäule (Rückenmark) schützen lebenswichtige Organe.',
    },
    {
      id: 'b-ma-8',
      prompt: 'Welche Paare aus Begriff und Funktion stimmen?',
      options: [
        'Kompakta → sehr dichte, feste Außenschicht',
        'Spongiosa → lockeres Innengerüst mit rotem Knochenmark',
        'Periost → äußere Knochenhaut',
        'Endost → äußerer Gelenkknorpel',
      ],
      correctIndices: [0, 1, 2],
      explanation:
        'Endost ist die innere Knochenhaut (der Markhöhle), nicht der Gelenkknorpel (das ist der hyaline Knorpel).',
    },
    {
      id: 'b-ma-9',
      prompt: 'Was trifft auf die Kniescheibe (Patella) zu?',
      options: [
        'Sie ist ein Sesambein',
        'Sie liegt in eine Muskelsehne eingebettet',
        'Sie ist bei jedem Menschen vorhanden (Ausnahme bei variabler Sesambein-Anzahl)',
        'Sie gehört zu den platten Knochen des Brustkorbs',
      ],
      correctIndices: [0, 1, 2],
      explanation:
        'Die Patella ist das klassische, bei jedem vorhandene Sesambein in der Kniestrecker-Sehne.',
    },
    {
      id: 'b-ma-10',
      prompt: 'Welche Aussagen über Calcium (Ca²⁺) und Phosphat stimmen?',
      options: [
        'Beide werden im Knochen gespeichert',
        'Sie verleihen dem Knochen Härte und Druckfestigkeit',
        'Sie können bei Bedarf wieder ins Blut abgegeben werden',
        'Sie werden ausschließlich in Bändern gespeichert',
      ],
      correctIndices: [0, 1, 2],
      explanation:
        'Ca²⁺ und Phosphat sind die zentralen Mineralien des Knochenspeichers.',
    },
  ],
  openQuestions: [
    {
      id: 'b-open-1',
      prompt:
        'Nenne alle 5 Knochentypen und gib zu jedem Typ die passenden lateinischen und deutschen Beispiele von den PowerPoint-Folien 8–12 an.',
      sampleAnswer:
        '1. Röhrenknochen: Humerus (Oberarm), Ulna (Elle), Radius (Speiche), Femur (Oberschenkel), Tibia (Schienbein), Fibula (Wadenbein). 2. Kurze Knochen: Karpalknochen (Handwurzel), Tarsalknochen (Fußwurzel). 3. Platte Knochen: Sternum (Brustbein), Scapula (Schulterblätter), Costae (Rippen), Os ilium (Darmbeinschaufel). 4. Irreguläre Knochen: Wirbel. 5. Sesambeine: Patella (Kniescheibe).',
      maxPoints: 5,
      keywords: [
        { label: 'Röhrenknochen + mind. 2 Beispiele (Femur/Humerus/Ulna/Radius/Tibia/Fibula)', patterns: ['röhrenknochen', 'humerus', 'ulna', 'radius', 'femur', 'tibia', 'fibula'], points: 1 },
        { label: 'Kurze Knochen + Karpal-/Tarsalknochen', patterns: ['kurz', 'karpal', 'tarsal', 'handwurzel', 'fußwurzel'], points: 1 },
        { label: 'Platte Knochen + Sternum/Scapula/Costae/Os ilium', patterns: ['platt', 'flach', 'sternum', 'scapula', 'costae', 'ilium', 'brustbein', 'rippen'], points: 1 },
        { label: 'Irreguläre Knochen + Wirbel', patterns: ['irregulär', 'wirbel'], points: 1 },
        { label: 'Sesambeine + Patella (Kniescheibe)', patterns: ['sesambein', 'patella', 'kniescheibe'], points: 1 },
      ],
    },
    {
      id: 'b-open-2',
      prompt:
        'Erkläre kurz die Unterschiede zwischen Kompakta, Spongiosa, Periost und Endost im Röhrenknochen.',
      sampleAnswer:
        'Die Kompakta ist die sehr dichte, harte äußere Rindenschicht. Die Spongiosa ist das lockere, schwammartige Innengerüst in den Enden. Das Periost ist die äußere Knochenhaut rund um den Knochen, das Endost kleidet die innere Markhöhle aus.',
      maxPoints: 4,
      keywords: [
        { label: 'Kompakta (außen, dicht)', patterns: ['kompakta', 'dicht'], points: 1 },
        { label: 'Spongiosa (innen, locker/schwamm)', patterns: ['spongiosa', 'locker', 'schwamm'], points: 1 },
        { label: 'Periost (äußere Knochenhaut)', patterns: ['periost', 'außen', 'äußere'], points: 1 },
        { label: 'Endost (innere Auskleidung Markhöhle)', patterns: ['endost', 'innen', 'innere', 'markhöhle'], points: 1 },
      ],
    },
    {
      id: 'b-open-3',
      prompt:
        'Vergleiche Rotes und Gelbes Knochenmark hinsichtlich Lage und Aufgabe.',
      sampleAnswer:
        'Das rote Knochenmark liegt vor allem in der Spongiosa (in den Epiphysen) und produziert permanent neue Blutzellen. Das gelbe Knochenmark liegt in der Markhöhle des Schaftes (Diaphyse) und dient als Fettspeicher.',
      maxPoints: 4,
      keywords: [
        { label: 'Rotes Mark in Spongiosa/Epiphyse', patterns: ['rot', 'spongiosa', 'epiphyse'], points: 1 },
        { label: 'Rotes Mark bildet Blutzellen', patterns: ['blut', 'blutzell'], points: 1 },
        { label: 'Gelbes Mark in Markhöhle/Diaphyse', patterns: ['gelb', 'markhöhle', 'diaphyse', 'schaft'], points: 1 },
        { label: 'Gelbes Mark als Fettspeicher', patterns: ['fett', 'speicher', 'reserve'], points: 1 },
      ],
    },
    {
      id: 'b-open-4',
      prompt:
        'Was zeichnet kurze und platte Knochen im Vergleich aus (Form, Schichten und je 2 Beispiele)?',
      sampleAnswer:
        'Kurze Knochen (z. B. Karpal- und Tarsalknochen) sind würfel- bis quaderförmig, haben eine dünnere Außenschicht und keine scharfe Grenze zur Spongiosa. Platte Knochen (z. B. Sternum und Scapula) sind flach und kompakt mit fester Außenschicht und schmaler Innenschicht.',
      maxPoints: 4,
      keywords: [
        { label: 'Kurze: würfel-/quaderförmig, dünnere Außenschicht, keine scharfe Grenze', patterns: ['würfel', 'quader', 'dünn', 'grenze'], points: 1 },
        { label: 'Kurze Beispiele (Karpal/Tarsal)', patterns: ['karpal', 'tarsal', 'handwurzel', 'fußwurzel'], points: 1 },
        { label: 'Platte: flach/kompakt, feste Außen-/schmale Innenschicht', patterns: ['flach', 'kompakt', 'fest', 'schmal'], points: 1 },
        { label: 'Platte Beispiele (Sternum/Scapula/Costae/Os ilium)', patterns: ['sternum', 'scapula', 'costae', 'ilium', 'brustbein', 'schulterblatt', 'rippen'], points: 1 },
      ],
    },
  ],
  diagramTasks: [DIAGRAM_BONE_TYPES_TASK, DIAGRAM_LONG_BONE_TASK],
};

export function createRandomizedVariant(seedNumber = 1): PracticeTestVariant {
  const allSingle = [...VARIANT_A.singleChoice, ...VARIANT_B.singleChoice];
  const allMulti = [...VARIANT_A.multipleAnswer, ...VARIANT_B.multipleAnswer];
  const allOpen = [...VARIANT_A.openQuestions, ...VARIANT_B.openQuestions];

  const shuffleList = <T,>(items: T[]): T[] => {
    const arr = [...items];
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  };

  const mixSingle =
    seedNumber <= 1
      ? allSingle.filter((_, idx) => idx % 2 === 0).slice(0, 10)
      : shuffleList(allSingle).slice(0, 10);
  const mixMulti =
    seedNumber <= 1
      ? allMulti.filter((_, idx) => idx % 2 === 1).slice(0, 10)
      : shuffleList(allMulti).slice(0, 10);
  const mixOpen =
    seedNumber <= 1
      ? [allOpen[0], allOpen[1], allOpen[4], allOpen[5]]
      : shuffleList(allOpen).slice(0, 4);

  const diagrams =
    seedNumber % 2 === 0
      ? [DIAGRAM_BONE_LAYERS_TASK, DIAGRAM_BONE_TYPES_TASK]
      : [DIAGRAM_LONG_BONE_TASK, DIAGRAM_BONE_LAYERS_TASK, DIAGRAM_BONE_TYPES_TASK];

  return {
    id: seedNumber <= 1 ? 'variante-c' : `variante-mix-${seedNumber}`,
    title:
      seedNumber <= 1
        ? 'Probetest C: Große Generalprobe (Alle 3 Diagramme)'
        : `Probetest Mix #${seedNumber}: Frische Prüfungs-Kombination`,
    subtitle: 'Gemischte Prüfung aus Theorie, Latein-Namen, Röntgen & allen Diagrammen',
    estimatedMinutes: 22,
    singleChoice: mixSingle,
    multipleAnswer: mixMulti,
    openQuestions: mixOpen,
    diagramTasks: diagrams,
  };
}

export const BONE_LEARNING_UNIT: LearningUnitContent = {
  unitCode: 'Lerneinheit 01 · Anatomie',
  audioUrl: '/assets/aistudio/Aufbau_und_Funktion_unserer_Knochen_be0fadad.m4a',
  audioTitle: 'NotebookLM Audio-Übersicht: Aufbau & Funktion unserer Knochen',
  audioDurationLabel: 'ca. 1:39 Min.',
  audioChapters: [
    {
      timeSec: 0,
      label: 'Einstieg & Prüfungsfokus',
      description: 'Überblick vom inneren Aufbau bis zur äußeren Knochenform.',
    },
    {
      timeSec: 13,
      label: '1. Funktionen des Skeletts',
      description: 'Hochsicherheitstresor: Organschütz, Blutzell-Fabrik & Mineralspeicher.',
    },
    {
      timeSec: 29,
      label: '2. Aufbau des Röhrenknochens',
      description: 'Leichtbau, Epiphyse, Diaphyse, Kompakta, Spongiosa & Wachstumsfuge.',
    },
    {
      timeSec: 61,
      label: '3. Die 5 Knochentypen',
      description: 'Form folgt Funktion: Röhren-, kurze, flache, irreguläre Knochen & Sesambeine.',
    },
  ],
  videoUrl: '/assets/aistudio/Die_R_stung_unseres_K_rpers_c5533ce2.mp4',
  videoNote:
    'Das Erklärvideo „Die Rüstung unseres Körpers“ ist hier fest eingebettet. Alternativ kannst du im Tab „Folien-Video“ die 12 Folien synchron mit Audio abspielen.',
  mediaExternalUrl: 'https://notebooklm.link.google/RgAEht0D9WpL',
  mediaExternalLabel: 'Audio, Video & Mindmap 1:1 in NotebookLM öffnen',
  slides: BONE_POWERPOINT_SLIDES,
  mindmapExternalUrl: 'https://notebooklm.link.google/RgAEht0D9WpL',
  mindmapExternalLabel: 'Audio, Video & Mindmap 1:1 in NotebookLM öffnen',
  mindmapRoot: {
    id: 'root',
    title: 'Aufbau & Funktion unserer Knochen',
    summary:
      'Vollständige PowerPoint- & Audio-Synthese: Funktionen, Feinbau des Röhrenknochens, Röntgen-Wachstumsfuge, Bänder/Sehnen und alle 5 Knochentypen mit Latein-Begriffen.',
    children: [
      {
        id: 'm-funktion',
        title: '1. Funktionen des Skeletts (Folie 2)',
        summary: 'Kein totes Gerüst, sondern ein lebender Hochsicherheitstresor des Körpers.',
        children: [
          {
            id: 'm-schutz',
            title: 'Schutz lebenswichtiger Organe',
            summary: 'Knöcherne Hüllen bewahren empfindliche innere Organe vor Stößen.',
            children: [
              {
                id: 'm-schutz-thorax',
                title: 'Thorax schützt Herz & Lunge',
                summary: 'Brustbein (Sternum) und Rippen (Costae) bilden den schützenden Brustkorb.',
              },
              {
                id: 'm-schutz-schaedel',
                title: 'Schädel schützt das Gehirn',
                summary: 'Feste Schädelkalotte umschließt das zentrale Nervensystem; Wirbelsäule schützt das Rückenmark.',
              },
            ],
          },
          {
            id: 'm-mineral',
            title: 'Speicher: Ca²⁺ & Phosphat',
            summary: 'Biochemischer Mineralspeicher für Calcium-Ionen und Phosphat.',
            children: [
              {
                id: 'm-mineral-detail',
                title: 'Calcium- & Phosphat-Depot',
                summary: 'Verleiht dem Knochen Druckfestigkeit und stabilisiert den Calciumspiegel im Blut.',
              },
            ],
          },
          {
            id: 'm-blut',
            title: 'Produziert Blutzellen',
            summary: 'Im roten Knochenmark der Spongiosa entstehen permanent neue Blutzellen.',
            children: [
              {
                id: 'm-blut-detail',
                title: 'Rotes Knochenmark (Spongiosa)',
                summary: 'Bildet laufend rote/weiße Blutkörperchen und Blutplättchen (Hämatopoese).',
              },
            ],
          },
          {
            id: 'm-passiv',
            title: 'Passiver Bewegungsapparat',
            summary: 'Stabile Hebel, die über Sehnen von der Muskulatur bewegt werden.',
          },
        ],
      },
      {
        id: 'm-roehre',
        title: '2. Aufbau des Röhrenknochens (Folie 3–5)',
        summary: 'Cleverer Leichtbau vom hyalinen Knorpel bis in die hohle Markhöhle.',
        children: [
          {
            id: 'm-zonen',
            title: 'Zonen (Längsschnitt)',
            summary: 'Gliederung von körpernah (proximal) bis körperfern (distal).',
            children: [
              {
                id: 'm-epiphyse',
                title: 'Proximale & distale Epiphyse',
                summary: 'Die beiden verdickten Gelenkenden (proximal = körpernah, distal = körperfern).',
              },
              {
                id: 'm-metaphyse',
                title: 'Metaphyse (Übergangszone)',
                summary: 'Liegt jeweils zwischen Epiphyse und Diaphyse; enthält beim Wachsenden die Wachstumsfuge.',
              },
              {
                id: 'm-diaphyse',
                title: 'Diaphyse (langer Knochenschaft)',
                summary: 'Röhrenförmiger Mittelteil aus dichter Kompakta um die zentrale Markhöhle.',
              },
            ],
          },
          {
            id: 'm-schichten',
            title: 'Schichten, Häute & Versorgung',
            summary: 'Optimiertes Zusammenspiel aus Stabilität, Leichtbau und Durchblutung.',
            children: [
              {
                id: 'm-knorpel',
                title: 'Hyaliner Knorpel (Gelenkflächen)',
                summary: 'Glatte, druckelastische Schutzschicht auf beiden Epiphysen für reibungsfreie Bewegung.',
              },
              {
                id: 'm-periost-endost',
                title: 'Periost (außen) & Endost (innen)',
                summary: 'Periost = äußere Knochenhaut (Schutz/Nerven/Heilung); Endost = innere Auskleidung der Markhöhle.',
              },
              {
                id: 'm-kompakta-spongiosa',
                title: 'Kompakta (außen) & Spongiosa (innen)',
                summary: 'Kompakta = sehr dichte Rinde am Schaft; Spongiosa = schwammartige Bälkchen in den Enden.',
              },
              {
                id: 'm-mark-arterie',
                title: 'Rotes & Gelbes Mark + Arterie',
                summary: 'Rotes Mark (Spongiosa) bildet Blut; gelbes Fettmark liegt in der Markhöhle; Arterie versorgt das Gewebe.',
              },
            ],
          },
          {
            id: 'm-fuge',
            title: 'Epiphysenfuge (Röntgenbild)',
            summary: 'Zeigt im Röntgenbild eindeutig, ob das Längenwachstum noch läuft.',
            children: [
              {
                id: 'm-fuge-offen',
                title: 'Offen: dunkler Spalt = wächst noch',
                summary: 'Knorpel lässt Röntgenstrahlen durch → dunkle Linie zwischen Epiphyse und Metaphyse.',
              },
              {
                id: 'm-fuge-zu',
                title: 'Geschlossen („epiphyseal scar“) = Ende',
                summary: 'Verknöcherte Narbe an Femur & Tibia zeigt das abgeschlossene Längenwachstum an.',
              },
            ],
          },
        ],
      },
      {
        id: 'm-baender',
        title: '3. Bänder & Sehnen (Folie 6)',
        summary: 'Die zwei unverzichtbaren Eselsbrücken von Folie 6.',
        children: [
          {
            id: 'm-bkb',
            title: 'Bänder = B-K-B',
            summary: 'Bindegewebsartige Strukturen, die Knochen miteinander verbinden.',
            children: [
              {
                id: 'm-bkb-detail',
                title: 'Knochen – Band – Knochen',
                summary: 'Bänder führen und stabilisieren Gelenke direkt von Knochen zu Knochen.',
              },
            ],
          },
          {
            id: 'm-ksmsk',
            title: 'Sehnen = K-S-M-S-K',
            summary: 'Verbinden Muskeln fest mit den Knochen zur Kraftübertragung.',
            children: [
              {
                id: 'm-ksmsk-detail',
                title: 'Knochen – Sehne – Muskel – Sehne – Knochen',
                summary: 'Jeder Muskel überträgt seine Zugkraft über Sehnen auf den passiven Knochenhebel.',
              },
            ],
          },
        ],
      },
      {
        id: 'm-typen',
        title: '4. Die 5 Knochentypen (Folie 7–12)',
        summary: 'Leitsatz: Die Form folgt immer der mechanischen Funktion.',
        children: [
          {
            id: 'm-t1',
            title: 'Röhrenknochen',
            summary: 'Hohl, 2 verdickte Enden, außen Kompakta, innen Spongiosa.',
            children: [
              {
                id: 'm-t1-arm',
                title: 'Arm: Humerus, Ulna, Radius',
                summary: 'Humerus = Oberarmknochen, Ulna = Elle, Radius = Speiche.',
              },
              {
                id: 'm-t1-bein',
                title: 'Bein: Femur, Tibia, Fibula',
                summary: 'Femur = Oberschenkelknochen, Tibia = Schienbein, Fibula = Wadenbein.',
              },
            ],
          },
          {
            id: 'm-t2',
            title: 'Kurze Knochen',
            summary: 'Würfel-/quaderförmig, dünnere Außenschicht, keine scharfe Grenze zur Spongiosa.',
            children: [
              {
                id: 'm-t2-ex',
                title: 'Karpal- & Tarsalknochen',
                summary: 'Karpalknochen = Handwurzelknochen; Tarsalknochen = Fußwurzelknochen.',
              },
            ],
          },
          {
            id: 'm-t3',
            title: 'Platte Knochen',
            summary: 'Flach, kompakt, feste Außenschicht, schmale Innenschicht.',
            children: [
              {
                id: 'm-t3-ex1',
                title: 'Sternum (Brustbein) & Costae (Rippen)',
                summary: 'Bilden zusammen mit der Brustwirbelsäule den schützenden Thorax.',
              },
              {
                id: 'm-t3-ex2',
                title: 'Scapula (Schulterblatt) & Os ilium (Darmbein)',
                summary: 'Große Muskelansatzflächen an Schultergürtel und Becken.',
              },
            ],
          },
          {
            id: 'm-t4',
            title: 'Irreguläre Knochen',
            summary: 'Unregelmäßig geformt, passen in kein Schema.',
            children: [
              {
                id: 'm-t4-ex',
                title: 'Beispiel: Wirbel der Wirbelsäule',
                summary: 'Komplexe Form mit Wirbelkörper und Fortsätzen zum Schutz des Rückenmarks.',
              },
            ],
          },
          {
            id: 'm-t5',
            title: 'Sesambeine',
            summary: 'Klein, in Muskelsehnen eingebettet, Anzahl beim Menschen variabel.',
            children: [
              {
                id: 'm-t5-ex',
                title: 'Ausnahme: Patella (Kniescheibe)',
                summary: 'Während die Zahl kleiner Sesambeine variiert, besitzt jeder Mensch zwei Kniescheiben.',
              },
            ],
          },
        ],
      },
    ],
  },
  summaryIntro:
    'Alle 12 Folien deiner PowerPoint-Präsentation („KNOCHEN“) und die Inhalte der Audio-Übersicht sind hier 1:1 prüfungsfertig zusammengefasst — inklusive aller lateinischen Fachbegriffe, Eselsbrücken und Röntgen-Hinweise.',
  summarySections: [
    {
      id: 'sec-1',
      number: '01',
      title: 'Funktionen des Skeletts (Folie 2)',
      lead: 'Unser Skelett ist kein passives, totes Gestell, sondern ein lebendes Organsystem — der „Hochsicherheitstresor“ des Körpers.',
      keyPoints: [
        {
          term: 'Schutz: Thorax & Schädel',
          detail:
            'Der Thorax (Brustkorb) schützt Herz und Lunge; der Schädel schützt das Gehirn; der Wirbelkanal das Rückenmark.',
        },
        {
          term: 'Speicher von Ca²⁺ und Phosphat',
          detail:
            'Knochen dienen als biochemischer Mineralspeicher für Calcium-Ionen (Ca²⁺) und Phosphat und stabilisieren deren Blutspiegel.',
        },
        {
          term: 'Produziert Blutzellen',
          detail:
            'Im roten Knochenmark läuft permanent eine „Fabrik“, die frische rote/weiße Blutzellen und Blutplättchen bildet.',
        },
        {
          term: 'Passiver Bewegungsapparat',
          detail:
            'Knochen bilden stabile Hebel für Muskeln (aktiver Bewegungsapparat) und ermöglichen erst gezielte Körperbewegungen.',
        },
      ],
      examTip:
        'In der Prüfung alle 4 Stichpunkte nennen: Schutz (Thorax/Schädel), Speicher (Ca²⁺ & Phosphat), Blutzellbildung und passiver Bewegungsapparat!',
    },
    {
      id: 'sec-2',
      number: '02',
      title: 'Aufbau des Röhrenknochens & Schichten (Folie 3–4)',
      lead: 'Cleverer Leichtbau: Außen extrem dicht und druckfest, innen hohl und schwammartig, um Gewicht zu sparen.',
      keyPoints: [
        {
          term: 'Zonen von oben nach unten',
          detail:
            'Proximale Epiphyse (körpernahes Ende) → Metaphyse → Diaphyse (langer Schaft) → Metaphyse → distale Epiphyse (körperfernes Ende).',
        },
        {
          term: 'Hyaliner Knorpel',
          detail:
            'Überzieht beide Gelenkflächen an der proximalen und distalen Epiphyse für reibungsfreie Bewegung und Stoßdämpfung.',
        },
        {
          term: 'Kompakta & Spongiosa',
          detail:
            'Außen sorgt die sehr dichte Kompakta am Schaft für Stabilität; innen liegt in den Enden die lockere, schwammartige Spongiosa.',
        },
        {
          term: 'Periost, Endost & Arterie',
          detail:
            'Das Periost umhüllt den Knochen als schützende äußere Knochenhaut; das Endost kleidet die Markhöhle von innen aus; eine Arterie versorgt das Gewebe mit Blut.',
        },
        {
          term: 'Rotes & Gelbes Knochenmark',
          detail:
            'Rotes Knochenmark (Blutzellbildung) sitzt in den Maschen der Spongiosa; gelbes Knochenmark (Fettmark) liegt in der Markhöhle der Diaphyse.',
        },
      ],
      examTip:
        'Folie 3 hat 14 beschriftete Begriffe — übe alle im interaktiven Diagramm-Beschriften-Test in beiden Grafiken!',
    },
    {
      id: 'sec-3',
      number: '03',
      title: 'Epiphysenfuge & Bänder/Sehnen (Folie 5–6)',
      lead: 'Zwei klassische Prüfungsfragen: Wachstum im Röntgenbild erkennen und Bänder sauber von Sehnen unterscheiden.',
      keyPoints: [
        {
          term: 'Epiphysenfuge offen vs. geschlossen',
          detail:
            'Offene Epiphysenfuge = dunkler Knorpelspalt im Röntgenbild → Knochen wächst noch. Geschlossene Fuge = verknöcherte Narbe („epiphyseal scar“ an Femur/Tibia) → Wachstum abgeschlossen.',
        },
        {
          term: 'Bänder — Eselsbrücke B-K-B',
          detail:
            'Bindegewebsartige Strukturen, die Knochen miteinander verbinden (Knochen – Band – Knochen). Sie stabilisieren Gelenke.',
        },
        {
          term: 'Sehnen — Eselsbrücke K-S-M-S-K',
          detail:
            'Knochen – Sehne – Muskel – Sehne – Knochen. Sehnen verankern Muskeln fest am Knochen und übertragen die Zugkraft.',
        },
      ],
      examTip:
        'Die Buchstabenfolgen B-K-B (Bänder) und K-S-M-S-K (Sehnen) stehen genau so auf Folie 6!',
    },
    {
      id: 'sec-4',
      number: '04',
      title: 'Die 5 Knochentypen mit Latein-Begriffen (Folie 7–12)',
      lead: 'Leitprinzip: Die Form folgt immer der Funktion. Alle lateinischen & deutschen Beispiele der Folien im Überblick.',
      keyPoints: [
        {
          term: '1. Röhrenknochen',
          detail:
            'Hohl, 2 verdickte Enden, außen sehr dicht (Kompakta), innen locker (Spongiosa). Beispiele: Humerus (Oberarm), Ulna (Elle), Radius (Speiche), Femur (Oberschenkel), Tibia (Schienbein), Fibula (Wadenbein).',
        },
        {
          term: '2. Kurze Knochen',
          detail:
            'Würfel-quaderförmig, dünnere Außenschicht, keine scharfe Grenze zur Spongiosa. Beispiele: Karpalknochen (Handwurzelknochen) & Tarsalknochen (Fußwurzelknochen).',
        },
        {
          term: '3. Platte Knochen',
          detail:
            'Flach, kompakt, feste Außenschicht, schmale Innenschicht. Beispiele: Sternum (Brustbein), Scapula (Schulterblätter), Costae (Rippen), Os ilium (Darmbeinschaufel).',
        },
        {
          term: '4. Irreguläre Knochen',
          detail:
            'Unregelmäßig geformt, passen in kein Schema. Beispiel: Wirbel.',
        },
        {
          term: '5. Sesambeine',
          detail:
            'Klein, in Muskelsehnen eingebettet, Anzahl variabel (Ausnahme: Kniescheiben). Beispiel: Patella (Kniescheibe).',
        },
      ],
    },
  ],
  flashcardDecks: [
    {
      level: "easy",
      title: "Level 1 · Knochensystem Karteikarten",
      subtitle: "Grün · 55 Original-Karteikarten aus NotebookLM: Basiswissen zu Funktionen, Knochenschichten, Wachstum & Fachbegriffen.",
      badgeLabel: "Leicht",
      externalUrl: "https://notebooklm.link.google/T1s0vmKM4f0y",
      cards: [
        {
          id: "e1",
          front: "Welche primäre Schutzfunktion erfüllt der Schädel?",
          back: "Schutz des Gehirns.",
        },
        {
          id: "e2",
          front: "Welche Organe werden durch den Thorax (Brustkorb) geschützt?",
          back: "Die Organe der Brusthöhle, insbesondere Herz und Lunge.",
        },
        {
          id: "e3",
          front: "Für welche Mineralstoffe dient das Knochengewebe als zentraler Speicher?",
          back: "Kalzium (Ca²⁺) und Phosphat.",
        },
        {
          id: "e4",
          front: "Welche Rolle spielen die Knochen im Bewegungsapparat des Menschen?",
          back: "Sie bilden den passiven Bewegungsapparat.",
        },
        {
          id: "e5",
          front: "Welcher lebenswichtige Prozess der Blutbildung findet im Knochenmark statt?",
          back: "Hämatopoese (Produktion von Blutzellen).",
        },
        {
          id: "e6",
          front: "Wie heißt das körpernahe Ende eines Röhrenknochens?",
          back: "Proximale Epiphyse.",
        },
        {
          id: "e7",
          front: "Wie bezeichnet man das körperferne Ende eines Röhrenknochens?",
          back: "Distale Epiphyse.",
        },
        {
          id: "e8",
          front: "Wie wird der langgestreckte Schaft eines Röhrenknochens fachsprachlich genannt?",
          back: "Diaphyse.",
        },
        {
          id: "e9",
          front: "Welcher Abschnitt des Röhrenknochens liegt zwischen Epiphyse und Diaphyse?",
          back: "Metaphyse.",
        },
        {
          id: "e10",
          front: "Welches Knorpelgewebe überzieht die Gelenkflächen der Epiphysen?",
          back: "Hyaliner Knorpel.",
        },
        {
          id: "e11",
          front: "Wie heißt das schwammartige Knochengewebe im Inneren der Epiphysen?",
          back: "Spongiosa.",
        },
        {
          id: "e12",
          front: "Wie wird die sehr dichte, äußere Schicht der Knochensubstanz bezeichnet?",
          back: "Kompakta (Kortikalis).",
        },
        {
          id: "e13",
          front: "Wie heißt die äußere Bindegewebshaut, die den Knochen umgibt?",
          back: "Periost (Knochenhaut).",
        },
        {
          id: "e14",
          front: "Wie nennt man die innere Knochenhaut, die den Hohlraum im Schaft auskleidet?",
          back: "Endost.",
        },
        {
          id: "e15",
          front: "Wie heißt der zentrale Hohlraum im Schaft eines Röhrenknochens?",
          back: "Markhöhle.",
        },
        {
          id: "e16",
          front: "Welches Gewebe füllt bei Erwachsenen überwiegend die Markhöhle der Diaphyse aus?",
          back: "Gelbes Knochenmark (Fettmark).",
        },
        {
          id: "e17",
          front: "Wo befindet sich beim Erwachsenen das blutbildende Gewebe?",
          back: "Im roten Knochenmark (vor allem in den Hohlräumen der Spongiosa).",
        },
        {
          id: "e18",
          front: "Welche knorpelige Zone im Knochen ermöglicht das Längenwachstum während der Kindheit und Jugend?",
          back: "Epiphysenfuge (Wachstumsfuge).",
        },
        {
          id: "e19",
          front: "Ist auf dieser Röntgenaufnahme die Epiphysenfuge offen oder geschlossen?",
          back: "Offen (sichtbar als strahlentransparenter, knorpeliger Spalt bei einem wachsenden Knochen).",
        },
        {
          id: "e20",
          front: "Welcher Zustand der Epiphysenfuge ist auf diesem Röntgenbild dargestellt?",
          back: "Geschlossen (sichtbar als verknöcherte Epiphysennarbe / epiphyseal scar nach Abschluss des Längenwachstums).",
        },
        {
          id: "e21",
          front: "Was geschieht mit der Epiphysenfuge nach Beendigung des Körperwachstums?",
          back: "Sie verknöchert vollständig und bleibt als Epiphysennarbe erhalten.",
        },
        {
          id: "e22",
          front: "In welche fünf Hauptkategorien werden Knochen nach ihrer Form eingeteilt?",
          back: "1. Röhrenknochen\n2. Kurze Knochen\n3. Platte Knochen\n4. Irreguläre Knochen\n5. Sesambeine",
        },
        {
          id: "e23",
          front: "Welche strukturellen Merkmale kennzeichnen Röhrenknochen?",
          back: "Sie sind innen hohl, haben zwei verdickte Enden (Epiphysen), eine sehr dichte Außenschicht (Kompakta) und ein lockeres Inneres (Spongiosa).",
        },
        {
          id: "e24",
          front: "Welche Knochenkategorie ist in dieser Skelettdarstellung hervorgehoben?",
          back: "Röhrenknochen (z. B. Femur, Humerus, Radius, Ulna, Tibia, Fibula).",
        },
        {
          id: "e25",
          front: "Welchem Knochentyp wird der Oberschenkelknochen (Femur) zugeordnet?",
          back: "Röhrenknochen.",
        },
        {
          id: "e26",
          front: "Zu welcher Formkategorie gehört der Oberarmknochen (Humerus)?",
          back: "Röhrenknochen.",
        },
        {
          id: "e27",
          front: "Welchem Knochentyp werden Speiche (Radius) und Elle (Ulna) zugerechnet?",
          back: "Röhrenknochen.",
        },
        {
          id: "e28",
          front: "Zu welcher Formkategorie zählen Schienbein (Tibia) und Wadenbein (Fibula)?",
          back: "Röhrenknochen.",
        },
        {
          id: "e29",
          front: "Durch welche Form und Innenstruktur zeichnen sich kurze Knochen aus?",
          back: "Sie sind würfel- oder quaderförmig, besitzen eine dünne Außenschicht und keine scharfe Grenze zur innenliegenden Spongiosa.",
        },
        {
          id: "e30",
          front: "Welcher Knochentyp ist an den Hand- und Fußwurzeln markiert?",
          back: "Kurze Knochen (Karpalknochen und Tarsalknochen).",
        },
        {
          id: "e31",
          front: "Zu welchem Knochentyp gehören die Handwurzelknochen (Karpalknochen)?",
          back: "Kurze Knochen.",
        },
        {
          id: "e32",
          front: "Welcher Knochenkategorie werden die Fußwurzelknochen (Tarsalknochen) zugeordnet?",
          back: "Kurze Knochen.",
        },
        {
          id: "e33",
          front: "Welche Schichtenstruktur charakterisiert platte Knochen?",
          back: "Sie sind flach gebaut mit zwei festen, kompakten Außenschichten und einer schmalen Schicht Spongiosa dazwischen.",
        },
        {
          id: "e34",
          front: "Welche Kategorie von Knochen wird durch die hervorgehobenen Skelettelemente dargestellt?",
          back: "Platte Knochen (Sternum, Costae, Scapula, Os ilium).",
        },
        {
          id: "e35",
          front: "Zu welchem Knochentyp zählt das Brustbein (Sternum)?",
          back: "Platte Knochen.",
        },
        {
          id: "e36",
          front: "Welcher Formkategorie gehören die Rippen (Costae) an?",
          back: "Platte Knochen.",
        },
        {
          id: "e37",
          front: "Welchem Knochentyp wird das Schulterblatt (Scapula) zugeordnet?",
          back: "Platte Knochen.",
        },
        {
          id: "e38",
          front: "Zu welcher Kategorie gehört die Darmbeinschaufel (Os ilium)?",
          back: "Platte Knochen.",
        },
        {
          id: "e39",
          front: "Was zeichnet irreguläre Knochen aus?",
          back: "Sie besitzen eine unregelmäßige Form, die in kein anderes Schema (röhrenförmig, kurz oder platt) passt.",
        },
        {
          id: "e40",
          front: "Welchem Knochentyp werden die hervorgehobenen Wirbel zugeordnet?",
          back: "Irreguläre Knochen.",
        },
        {
          id: "e41",
          front: "Was sind Sesambeine (Ossa sesamoidea)?",
          back: "Kleine Knochen, die in Muskelsehnen eingebettet sind.",
        },
        {
          id: "e42",
          front: "Inwieweit unterscheidet sich die Anzahl der Sesambeine von Mensch zu Mensch?",
          back: "Die Anzahl ist individuell variabel; eine Ausnahme bilden die Kniescheiben, die stets vorhanden sind.",
        },
        {
          id: "e43",
          front: "Welches ist das größte und stets vorhandene Sesambein des menschlichen Körpers?",
          back: "Die Kniescheibe (Patella).",
        },
        {
          id: "e44",
          front: "Wie lautet die lateinische Fachbezeichnung für den Oberschenkelknochen?",
          back: "Femur.",
        },
        {
          id: "e45",
          front: "Wie lautet der lateinische Begriff für den Oberarmknochen?",
          back: "Humerus.",
        },
        {
          id: "e46",
          front: "Wie lautet die deutsche Bezeichnung für den Unterarmknochen 'Radius'?",
          back: "Speiche.",
        },
        {
          id: "e47",
          front: "Wie heißt der Unterarmknochen 'Ulna' auf Deutsch?",
          back: "Elle.",
        },
        {
          id: "e48",
          front: "Wie lautet der deutsche Fachbegriff für die 'Tibia'?",
          back: "Schienbein.",
        },
        {
          id: "e49",
          front: "Wie wird die 'Fibula' im Deutschen bezeichnet?",
          back: "Wadenbein.",
        },
        {
          id: "e50",
          front: "Wie heißen die Handwurzelknochen auf Latein?",
          back: "Karpalknochen.",
        },
        {
          id: "e51",
          front: "Wie lautet die Fachbezeichnung für die Fußwurzelknochen?",
          back: "Tarsalknochen.",
        },
        {
          id: "e52",
          front: "Wie heißt das Brustbein auf Latein?",
          back: "Sternum.",
        },
        {
          id: "e53",
          front: "Wie lautet die lateinische Bezeichnung für die Rippen?",
          back: "Costae.",
        },
        {
          id: "e54",
          front: "Wie heißt das Schulterblatt auf Latein?",
          back: "Scapula.",
        },
        {
          id: "e55",
          front: "Wie lautet die lateinische Bezeichnung für die Kniescheibe?",
          back: "Patella.",
        },
      ],
    },
    {
      level: "medium",
      title: "Level 2 · Skelettsystem Karteikarten",
      subtitle: "Orange · 50 Original-Karteikarten aus NotebookLM: Zonen, Feinbau, Röntgen-Wachstumsfuge & alle 5 Knochenklassen.",
      badgeLabel: "Mittel",
      externalUrl: "https://notebooklm.link.google/kakPjFbKKTcYz",
      cards: [
        {
          id: "m1",
          front: "Welche vier Hauptfunktionen erfüllt das menschliche Skelettsystem?",
          back: "1. Schutz innerer Organe\n2. Speicher für Calcium (Ca²⁺) und Phosphat\n3. Produktion von Blutzellen (Hämatopoese)\n4. Passiver Bewegungsapparat",
        },
        {
          id: "m2",
          front: "Welches Skelettelement schützt das Gehirn?",
          back: "Der Schädel",
        },
        {
          id: "m3",
          front: "Welche Organe werden durch den Thorax (Brustkorb) geschützt?",
          back: "Herz und Lunge",
        },
        {
          id: "m4",
          front: "Welche beiden Mineralstoffe werden hauptsächlich im Knochengewebe gespeichert?",
          back: "Calcium (Ca²⁺) und Phosphat",
        },
        {
          id: "m5",
          front: "Welchen Teil des Bewegungsapparats bilden die Knochen?",
          back: "Den passiven Bewegungsapparat",
        },
        {
          id: "m6",
          front: "Wo findet im menschlichen Körper die Bildung von Blutzellen statt?",
          back: "Im roten Knochenmark",
        },
        {
          id: "m7",
          front: "In welche fünf Hauptgruppen werden Knochen nach ihrer Form eingeteilt?",
          back: "1. Röhrenknochen\n2. Kurze Knochen\n3. Platte Knochen\n4. Irreguläre Knochen\n5. Sesambeine",
        },
        {
          id: "m8",
          front: "Was sind die typischen strukturellen Merkmale eines Röhrenknochens?",
          back: "Er ist hohl, besitzt zwei verdickte Enden, ist außen sehr dicht (Kompakta) und innen locker/schwammartig (Spongiosa).",
        },
        {
          id: "m9",
          front: "Wie heißt der langgestreckte Knochenschaft eines Röhrenknochens?",
          back: "Diaphyse",
        },
        {
          id: "m10",
          front: "Wie werden die beiden verdickten Enden eines Röhrenknochens genannt?",
          back: "Epiphysen (proximale und distale Epiphyse)",
        },
        {
          id: "m11",
          front: "Welcher Knochenabschnitt liegt zwischen der Diaphyse und der Epiphyse?",
          back: "Metaphyse",
        },
        {
          id: "m12",
          front: "Was ist die Epiphysenfuge und wo befindet sie sich?",
          back: "Die Epiphysenfuge ist die Knorpelzone für das Längenwachstum; sie liegt im Übergangsbereich zwischen Epiphyse und Metaphyse.",
        },
        {
          id: "m13",
          front: "Aus welchem Gewebe besteht das Schwammgewebe im Inneren des Knochens?",
          back: "Spongiosa (Substantia spongiosa)",
        },
        {
          id: "m14",
          front: "Wie bezeichnet man die dichte, äußere Knochenschicht?",
          back: "Kompakta (Substantia compacta)",
        },
        {
          id: "m15",
          front: "Was ist das Periost?",
          back: "Die äußere Knochenhaut, die den Knochen umgibt und versorgt.",
        },
        {
          id: "m16",
          front: "Wie heißt die innere Knochenhaut, welche die Markhöhle auskleidet?",
          back: "Endost",
        },
        {
          id: "m17",
          front: "Welche Art von Knochenmark befindet sich im Schaft (Markhöhle) erwachsener Röhrenknochen?",
          back: "Gelbes Knochenmark (Fettmark)",
        },
        {
          id: "m18",
          front: "Welches Gewebe überzieht die Gelenkflächen an den Epiphysen eines Knochens?",
          back: "Hyaliner Knorpel",
        },
        {
          id: "m19",
          front: "Was deutet eine noch sichtbare, transparente Epiphysenfuge im Röntgenbild an?",
          back: "Das Längenwachstum des Knochens ist noch nicht abgeschlossen (jugendlicher Knochen).",
        },
        {
          id: "m20",
          front: "Was zeigt eine verknöcherte Epiphysennarbe (epiphyseal scar) im Röntgenbild an?",
          back: "Das Längenwachstum ist abgeschlossen (erwachsener Knochen).",
        },
        {
          id: "m21",
          front: "Zeigt diese Röntgenaufnahme eine offene oder eine geschlossene Epiphysenfuge?",
          back: "Eine offene Epiphysenfuge (Längenwachstum ist noch aktiv).",
        },
        {
          id: "m22",
          front: "Zeigt diese Röntgenaufnahme eine offene oder geschlossene Epiphysenfuge?",
          back: "Eine geschlossene Epiphysenfuge (erkennbar an den Epiphysennarben / epiphyseal scars).",
        },
        {
          id: "m23",
          front: "Was sind die Formmerkmale von kurzen Knochen?",
          back: "Sie sind würfel- bis quaderförmig, besitzen eine dünne Außenschicht und keine scharfe Grenze zur Spongiosa.",
        },
        {
          id: "m24",
          front: "Zu welchem Knocentyp gehören die Handwurzelknochen (Karpalknochen)?",
          back: "Kurze Knochen",
        },
        {
          id: "m25",
          front: "Zu welchem Knocentyp gehören die Fußwurzelknochen (Tarsalknochen)?",
          back: "Kurze Knochen",
        },
        {
          id: "m26",
          front: "Welche Merkmale haben platte Knochen?",
          back: "Sie sind flach und kompakt, mit einer festen Außenschicht und einer schmalen Innenschicht.",
        },
        {
          id: "m27",
          front: "Zu welchem Knocentyp gehört das Brustbein (Sternum)?",
          back: "Platte Knochen",
        },
        {
          id: "m28",
          front: "Zu welchem Knocentyp gehören die Rippen (Costae)?",
          back: "Platte Knochen",
        },
        {
          id: "m29",
          front: "Zu welchem Knocentyp gehören die Schulterblätter (Scapulae)?",
          back: "Platte Knochen",
        },
        {
          id: "m30",
          front: "Zu welchem Knocentyp gehört die Darmbeinschaufel (Os ilium)?",
          back: "Platte Knochen",
        },
        {
          id: "m31",
          front: "Was zeichnet irreguläre Knochen aus?",
          back: "Sie sind unregelmäßig geformt und passen in kein klassisches Formschema.",
        },
        {
          id: "m32",
          front: "Zu welchem Knocentyp gehören die Wirbel der Wirbelsäule?",
          back: "Irreguläre Knochen",
        },
        {
          id: "m33",
          front: "Was sind Sesambeine (Ossa sesamoidea)?",
          back: "Kleine Knochen, die in Muskelsehnen eingebettet sind.",
        },
        {
          id: "m34",
          front: "Was unterscheidet die Kniescheibe (Patella) von den übrigen Sesambeinen des Körpers?",
          back: "Sesambeine sind in ihrer Anzahl variabel, die Kniescheibe ist jedoch bei allen Menschen konstant vorhanden.",
        },
        {
          id: "m35",
          front: "Zu welchem Knocentyp gehört die Kniescheibe (Patella)?",
          back: "Sesambein (Os sesamoideum)",
        },
        {
          id: "m36",
          front: "Was ist die lateinische Bezeichnung für den Oberschenkelknochen?",
          back: "Femur",
        },
        {
          id: "m37",
          front: "Was ist die lateinische Bezeichnung für den Oberarmknochen?",
          back: "Humerus",
        },
        {
          id: "m38",
          front: "Welche lateinische Bezeichnung trägt die Speiche?",
          back: "Radius",
        },
        {
          id: "m39",
          front: "Welche lateinische Bezeichnung trägt die Elle?",
          back: "Ulna",
        },
        {
          id: "m40",
          front: "Welche lateinische Bezeichnung trägt das Schienbein?",
          back: "Tibia",
        },
        {
          id: "m41",
          front: "Welche lateinische Bezeichnung trägt das Wadenbein?",
          back: "Fibula",
        },
        {
          id: "m42",
          front: "Zu welchem Knocentyp zählen Femur, Humerus, Radius, Ulna, Tibia und Fibula?",
          back: "Röhrenknochen",
        },
        {
          id: "m43",
          front: "Welche anatomischen Strukturen verbinden Knochen mit Knochen?",
          back: "Bänder",
        },
        {
          id: "m44",
          front: "Welche anatomischen Strukturen verbinden Muskeln mit Knochen?",
          back: "Sehnen",
        },
        {
          id: "m45",
          front: "Welcher Knochen wird als Os ilium bezeichnet?",
          back: "Darmbeinschaufel",
        },
        {
          id: "m46",
          front: "Welcher Knochen wird lateinisch als Scapula bezeichnet?",
          back: "Schulterblatt",
        },
        {
          id: "m47",
          front: "Welche Knochen werden lateinisch als Costae bezeichnet?",
          back: "Rippen",
        },
        {
          id: "m48",
          front: "Welcher Knochen wird lateinisch als Sternum bezeichnet?",
          back: "Brustbein",
        },
        {
          id: "m49",
          front: "Wie werden die Handwurzelknochen auf Latein genannt?",
          back: "Karpalknochen",
        },
        {
          id: "m50",
          front: "Wie werden die Fußwurzelknochen auf Latein genannt?",
          back: "Tarsalknochen",
        },
      ],
    },
    {
      level: "hard",
      title: "Level 3 · Knochenlehre Karteikarten",
      subtitle: "Rot · 55 Original-Karteikarten aus NotebookLM: Prüfungsprofi-Detailfragen, Biomechanik, Klinik & Latein-Begriffe.",
      badgeLabel: "Schwer",
      externalUrl: "https://notebooklm.link.google/ae7d9sKonLHm",
      cards: [
        {
          id: "h1",
          front: "Welche Schutzfunktionen erfüllen Thorax und Schädel im menschlichen Skelettsystem?",
          back: "Der Thorax schützt die Brustorgane (Herz und Lunge), während der Schädel das Gehirn schützt.",
        },
        {
          id: "h2",
          front: "Welche beiden Hauptmineralstoffe werden im Knochengewebe gespeichert?",
          back: "Calcium (Ca²⁺) und Phosphat.",
        },
        {
          id: "h3",
          front: "Welche physiologische Rolle spielt das rote Knochenmark im Körper?",
          back: "Es produziert Blutzellen (Hämatopoese).",
        },
        {
          id: "h4",
          front: "Welchen Teil des Bewegungsapparats bilden die Knochen?",
          back: "Den passiven Bewegungsapparat.",
        },
        {
          id: "h5",
          front: "In welche fünf Hauptklassen werden Knochen nach ihrer Form/Morphologie eingeteilt?",
          back: "Röhrenknochen, kurze Knochen, platte Knochen, irreguläre Knochen und Sesambeine.",
        },
        {
          id: "h6",
          front: "Durch welche charakteristischen Merkmale sind Röhrenknochen makroskopisch definiert?",
          back: "Sie sind hohl (Markhöhle im Schaft), besitzen zwei verdickte Enden, eine dichte äußere Kompakta und innen ein schwammartiges Trabekelnetz (Spongiosa).",
        },
        {
          id: "h7",
          front: "Wie heißen die beiden verdickten Enden eines Röhrenknochens fachsprachlich?",
          back: "Epiphysen (proximale und distale Epiphyse).",
        },
        {
          id: "h8",
          front: "Wie wird der langgestreckte Schaft eines Röhrenknochens bezeichnet?",
          back: "Diaphyse.",
        },
        {
          id: "h9",
          front: "Wie bezeichnet man den Übergangsabschnitt zwischen Epiphyse und Diaphyse?",
          back: "Metaphyse.",
        },
        {
          id: "h10",
          front: "Welche Art von Knorpelgewebe überzieht die Gelenkflächen der Epiphysen?",
          back: "Hyaliner Knorpel.",
        },
        {
          id: "h11",
          front: "Wie unterscheidet sich die histologische Struktur von Kompakta und Spongiosa?",
          back: "Die Kompakta ist sehr dicht und fest (Außenschicht), während die Spongiosa aus einem lockeren, schwammartigen Netz von Knochenbällchen (Trabekeln) besteht.",
        },
        {
          id: "h12",
          front: "Wie heißen die äußere und die innere Knochenhaut eines Röhrenknochens?",
          back: "Äußere Knochenhaut: Periost; innere Knochenhaut: Endost.",
        },
        {
          id: "h13",
          front: "Wo im Röhrenknochen befindet sich beim Erwachsenen primär gelbes Knochenmark (Fettmark)?",
          back: "In der zentralen Markhöhle der Diaphyse.",
        },
        {
          id: "h14",
          front: "Wo befindet sich das rote Knochenmark in einem Röhrenknochen?",
          back: "In den Hohlräumen der Spongiosa im Bereich der Epiphysen.",
        },
        {
          id: "h15",
          front: "Welcher Abschnitt des Röhrenknochens ist ganz oben dargestellt?",
          back: "Proximale Epiphyse.",
        },
        {
          id: "h16",
          front: "Welches Gewebe bedeckt die Schaftaußenseite des Röhrenknochens?",
          back: "Periost (Knochenhaut).",
        },
        {
          id: "h17",
          front: "Wie heißt der hohle Innenraum des Schafts, der das Gelbe Knochenmark enthält?",
          back: "Markhöhle.",
        },
        {
          id: "h18",
          front: "Wo genau liegt die Epiphysenfuge (Wachstumsfuge) im Röhrenknochen?",
          back: "In der Metaphyse, zwischen der Epiphyse und der Diaphyse.",
        },
        {
          id: "h19",
          front: "Welche Funktion erfüllt die offene Epiphysenfuge während des Kindes- und Jugendalters?",
          back: "Sie ermöglicht das Längenwachstum des Knochens (chondrale Ossifikation).",
        },
        {
          id: "h20",
          front: "Ist die Epiphysenfuge in dieser Röntgenaufnahme offen oder geschlossen?",
          back: "Sie ist **offen** (erkennbar am dunklen/transparenten Knorpelspalt bei einem wachsenden Individuum).",
        },
        {
          id: "h21",
          front: "Worauf weisen die im Röntgenbild als 'epiphyseal scar' bezeichneten Linien hin?",
          back: "Auf eine **geschlossene** Epiphysenfuge (vollständig verknöcherte Wachstumsfuge beim Erwachsenen).",
        },
        {
          id: "h22",
          front: "Wie lautet die lateinische Bezeichnung für den Oberschenkelknochen?",
          back: "Femur.",
        },
        {
          id: "h23",
          front: "Welche deutsche Bezeichnung entspricht dem lateinischen Begriff *Humerus*?",
          back: "Oberarmknochen.",
        },
        {
          id: "h24",
          front: "Welche beiden Röhrenknochen bilden das Skelett des Unterarms?",
          back: "Radius (Speiche) und Ulna (Elle).",
        },
        {
          id: "h25",
          front: "Wie lauten die lateinischen Fachbegriffe für Schienbein und Wadenbein?",
          back: "Schienbein: Tibia; Wadenbein: Fibula.",
        },
        {
          id: "h26",
          front: "Nenne zwei konkrete anatomische Beispiele für Röhrenknochen der unteren Extremität.",
          back: "Femur (Oberschenkelknochen), Tibia (Schienbein) oder Fibula (Wadenbein).",
        },
        {
          id: "h27",
          front: "Was zeichnet die Form und den Wandaufbau von **kurzen Knochen** (Ossa brevia) aus?",
          back: "Sie sind würfel- bis quaderförmig, besitzen eine dünnere Außenschicht und keine scharfe Grenze zwischen der Außenschicht und der Spongiosa.",
        },
        {
          id: "h28",
          front: "Welche beiden Knochengruppen zählen klassischerweise zu den kurzen Knochen (Ossa brevia)?",
          back: "Karpalknochen (Handwurzelknochen) und Tarsalknochen (Fußwurzelknochen).",
        },
        {
          id: "h29",
          front: "Wie lautet die lateinische Fachbezeichnung für die Handwurzelknochen?",
          back: "Karpalknochen.",
        },
        {
          id: "h30",
          front: "Wie lautet die deutsche Bezeichnung für die *Tarsalknochen*?",
          back: "Fußwurzelknochen.",
        },
        {
          id: "h31",
          front: "Durch welchen strukturellen Schichtenaufbau zeichnen sich **platte Knochen** (Ossa plana) aus?",
          back: "Sie sind flach gebaut, besitzen zwei feste, kompakte Außenschichten und eine schmale innere Spongiosaschicht.",
        },
        {
          id: "h32",
          front: "Wie lauten die lateinischen Begriffe für Brustbein und Rippen?",
          back: "Brustbein: Sternum; Rippen: Costae.",
        },
        {
          id: "h33",
          front: "Welche deutsche Bezeichnung gehört zum lateinischen Knochennamen *Scapula*?",
          back: "Schulterblatt.",
        },
        {
          id: "h34",
          front: "Zu welcher Knochenformklasse gehört die Darmbeinschaufel (*Os ilium*)?",
          back: "Platte Knochen (Ossa plana).",
        },
        {
          id: "h35",
          front: "Nenne vier Beispiele für platte Knochen (*Ossa plana*).",
          back: "Sternum (Brustbein), Costae (Rippen), Scapula (Schulterblatt) und Os ilium (Darmbeinschaufel).",
        },
        {
          id: "h36",
          front: "Was kennzeichnet die Klasse der **irregulären Knochen** (Ossa irregularia)?",
          back: "Sie sind unregelmäßig geformt und passen in kein sonstiges Formschema.",
        },
        {
          id: "h37",
          front: "Welches Hauptbeispiel gehört zur Gruppe der irregulären Knochen (*Ossa irregularia*)?",
          back: "Die Wirbel der Wirbelsäule.",
        },
        {
          id: "h38",
          front: "Was ist die spezifische Lage- und Bildungs Eigenschaft von **Sesambeinen** (Ossa sesamoidea)?",
          back: "Es sind kleine Knochen, die direkt in Muskelsehnen eingebettet sind.",
        },
        {
          id: "h39",
          front: "Wie verhält sich die Anzahl der Sesambeine beim Menschen?",
          back: "Die Anzahl ist individuell variabel; die einzige konstante Ausnahme bilden die Kniescheiben (*Patellae*).",
        },
        {
          id: "h40",
          front: "Wie lautet der lateinische Fachbegriff für die Kniescheibe?",
          back: "Patella.",
        },
        {
          id: "h41",
          front: "Zu welcher Knochenformklasse zählt die Patella (Kniescheibe)?",
          back: "Sesambein (Os sesamoideum).",
        },
        {
          id: "h42",
          front: "Worin besteht der wesentliche Unterschied zwischen Sehnen und Bändern?",
          back: "Sehnen verbinden Muskeln mit Knochen, während Bänder Knochen mit Knochen verbinden.",
        },
        {
          id: "h43",
          front: "Warum gehört die Patella nicht zu den kurzen Knochen, obwohl sie klein ist?",
          back: "Weil sie funktionell und anatomisch in die Sehne des M. quadriceps femoris eingebettet ist und somit ein Sesambein bildet.",
        },
        {
          id: "h44",
          front: "Welcher Unterschied besteht im Schichtaufbau der Außenseite zwischen Röhrenknochen und kurzen Knochen?",
          back: "Röhrenknochen besitzen an der Diaphyse eine sehr dichte, dicke Kompakta, während kurze Knochen nur eine dünne Außenschicht ohne scharfe Grenze zur Spongiosa aufweisen.",
        },
        {
          id: "h45",
          front: "Welche deutsche Bezeichnung entspricht der lateinischen Vokabel *Costae*?",
          back: "Rippen.",
        },
        {
          id: "h46",
          front: "Welche deutsche Bezeichnung entspricht der lateinischen Vokabel *Sternum*?",
          back: "Brustbein.",
        },
        {
          id: "h47",
          front: "Welche deutsche Bezeichnung entspricht der lateinischen Vokabel *Radius*?",
          back: "Speiche.",
        },
        {
          id: "h48",
          front: "Welche deutsche Bezeichnung entspricht der lateinischen Vokabel *Ulna*?",
          back: "Elle.",
        },
        {
          id: "h49",
          front: "Welche deutsche Bezeichnung entspricht der lateinischen Vokabel *Tibia*?",
          back: "Schienbein.",
        },
        {
          id: "h50",
          front: "Welche deutsche Bezeichnung entspricht der lateinischen Vokabel *Fibula*?",
          back: "Wadenbein.",
        },
        {
          id: "h51",
          front: "Welcher Schichtaufbau ist für das Innere der Epiphysen von Röhrenknochen typisch?",
          back: "Ein schwammartiges Netzwerk aus Knochenbällchen (Spongiosa), das rotes Knochenmark enthält.",
        },
        {
          id: "h52",
          front: "Warum besitzen die Gelenkflächen an den Epiphysen kein Periost?",
          back: "Weil sie von reibungsarmem hyalinem Knorpel überzogen sind, um reibungsfreie Bewegungen im Gelenk zu gewährleisten.",
        },
        {
          id: "h53",
          front: "Welches Gefäß zieht durch die Kompakta der Diaphyse zur Versorgung der Markhöhle?",
          back: "Eine blutversorgende Arterie (Arteria nutricia).",
        },
        {
          id: "h54",
          front: "Aus welchem Grund sind Knochen wie das Sternum und die Costae hervorragend als Ort für Knochenmarkbiopsien geeignet?",
          back: "Da sie als platte Knochen auch beim Erwachsenen dauerhaft aktives, rotes (blutbildendes) Knochenmark enthalten.",
        },
        {
          id: "h55",
          front: "Was geschieht mit der Epiphysenfuge nach Abschluss des Längenwachstums?",
          back: "Sie verknöchert vollständig und bildet die Epiphysennarbe (Epiphysenlinie).",
        },
      ],
    },
  ],
  practiceTests: [VARIANT_A, VARIANT_B, createRandomizedVariant(1)],
  sourceNote:
    'Erstellt 1:1 aus allen 12 PowerPoint-Folien („KNOCHEN“), der Audio-Übersicht („Aufbau und Funktion unserer Knochen“) sowie den 4 NotebookLM-Sets.',
};
