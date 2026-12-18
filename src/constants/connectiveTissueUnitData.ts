import type { LearningUnitContent, PracticeTestVariant, SlideItem } from '../types';
import { createRandomizedVariantFromPool } from '../utils/practiceVariantGenerator';

const CLASSIFICATION_LABELS = [
  'Fettgewebe (Fettzellen)',
  'Weißes Fett (Speicher- & Baufett)',
  'Braunes Fett (Wärmebildung)',
  'Stützgewebe (Knochen & Knorpel)',
  'Grundsubstanz (Wasser, Glykoproteine, Proteoglykane)',
  'Bindegewebe (Fibrinozyten)',
  'Kollagenes Bindegewebe (straff & locker)',
  'Retikuläres Bindegewebe',
];

const CARTILAGE_LABELS = [
  'Faserknorpel (dichte Kollagenfasern)',
  'Meniskus & Bandscheiben',
  'Elastischer Knorpel (elastische Fasern)',
  'Ohrmuschel & Kehlkopf',
  'Hyaliner Knorpel (faserarme Grundsubstanz)',
  'Rippenknorpel, Gelenke & Nasenscheidewand',
  'Keine Blutgefäße → schlechte Regeneration',
];

const CONNECTIVE_FIBERS_LABELS = [
  'Straffes parallelfaseriges Bindegewebe (Sehnen/Bänder)',
  'Straffes geflechtartiges Bindegewebe (gekreuzte Bündel)',
  'Lockeres Bindegewebe (viel Grundsubstanz)',
  'Retikuläres Bindegewebe (Netzwerk)',
  'Interzellularsubstanz (Grundsubstanz + Fasern)',
];

const DIAGRAM_CLASSIFICATION_TASK = {
  id: 'diag-ct-classification',
  title: 'Einteilung des Binde- & Stützgewebes beschriften',
  instruction:
    'Ordne die drei Hauptäste (Fettgewebe, Stützgewebe, Bindegewebe) sowie ihre Unterformen und die Grundsubstanz (Folien 3–21) den Nummern 1–8 zu.',
  diagram: 'connective_classification' as const,
  labelPool: CLASSIFICATION_LABELS,
  pins: [
    {
      id: 'ct-p1',
      number: 1,
      x: 18,
      y: 26,
      correctLabel: 'Fettgewebe (Fettzellen)',
      hint: 'Linker Hauptast der Einteilung mit spezialisierten Fettzellen (Adipozyten).',
    },
    {
      id: 'ct-p2',
      number: 2,
      x: 18,
      y: 54,
      correctLabel: 'Weißes Fett (Speicher- & Baufett)',
      hint: 'Unterteilt sich in Speicherfett (isoliert, Energieträger) und Baufett (polstert, z. B. Niere).',
    },
    {
      id: 'ct-p3',
      number: 3,
      x: 18,
      y: 80,
      correctLabel: 'Braunes Fett (Wärmebildung)',
      hint: 'Besonders bei Säuglingen/Babys stark ausgeprägt zur gezielten Wärmebildung.',
    },
    {
      id: 'ct-p4',
      number: 4,
      x: 50,
      y: 26,
      correctLabel: 'Stützgewebe (Knochen & Knorpel)',
      hint: 'Mittlerer Hauptast der Einteilung: umfasst Knochen und Knorpel.',
    },
    {
      id: 'ct-p5',
      number: 5,
      x: 50,
      y: 70,
      correctLabel: 'Grundsubstanz (Wasser, Glykoproteine, Proteoglykane)',
      hint: 'Folie 4: Wie der Beton in einer Stahlbetonplatte – umgibt Zellen und Fasern.',
    },
    {
      id: 'ct-p6',
      number: 6,
      x: 82,
      y: 26,
      correctLabel: 'Bindegewebe (Fibrinozyten)',
      hint: 'Rechter Hauptast der Einteilung mit typischen Bindegewebszellen (Fibrinozyten).',
    },
    {
      id: 'ct-p7',
      number: 7,
      x: 82,
      y: 54,
      correctLabel: 'Kollagenes Bindegewebe (straff & locker)',
      hint: 'Verzweigt sich in straffes (parallelfaserig/geflechtartig) und lockeres Bindegewebe.',
    },
    {
      id: 'ct-p8',
      number: 8,
      x: 82,
      y: 80,
      correctLabel: 'Retikuläres Bindegewebe',
      hint: 'Zarteres netzartiges Bindegewebe unterhalb des kollagenen Bindegewebes.',
    },
  ],
};

const DIAGRAM_CARTILAGE_TASK = {
  id: 'diag-ct-cartilage',
  title: 'Die 3 Knorpeltypen, Vorkommen & Regenerations-Regel',
  instruction:
    'Ordne Faserknorpel, elastischem Knorpel und hyalinem Knorpel ihre Merkmale, Fundorte und die zentrale Merksatz-Regel (Folien 10–15) zu.',
  diagram: 'cartilage_types' as const,
  labelPool: CARTILAGE_LABELS,
  pins: [
    {
      id: 'ca-p1',
      number: 1,
      x: 18,
      y: 26,
      correctLabel: 'Faserknorpel (dichte Kollagenfasern)',
      hint: 'Enthält dicke Bündel aus Kollagenfasern für extreme Druck- und Zugbelastung.',
    },
    {
      id: 'ca-p2',
      number: 2,
      x: 18,
      y: 58,
      correctLabel: 'Meniskus & Bandscheiben',
      hint: 'Abb. 6 & 7: Innen-/Außenmeniskus im Knie sowie Bandscheiben zwischen Wirbelkörpern.',
    },
    {
      id: 'ca-p3',
      number: 3,
      x: 50,
      y: 26,
      correctLabel: 'Elastischer Knorpel (elastische Fasern)',
      hint: 'Abb. 11: Enthält viele elastische Fasern zwischen den Knorpelzellen – biegsam.',
    },
    {
      id: 'ca-p4',
      number: 4,
      x: 50,
      y: 58,
      correctLabel: 'Ohrmuschel & Kehlkopf',
      hint: 'Abb. 8 & 10: Ohrmuschel sowie Teile des Kehlkopfes (z. B. Kehldeckel).',
    },
    {
      id: 'ca-p5',
      number: 5,
      x: 82,
      y: 26,
      correctLabel: 'Hyaliner Knorpel (faserarme Grundsubstanz)',
      hint: 'Abb. 14: Häufigster Knorpeltyp mit glatter, faserarmer Grundsubstanz.',
    },
    {
      id: 'ca-p6',
      number: 6,
      x: 82,
      y: 58,
      correctLabel: 'Rippenknorpel, Gelenke & Nasenscheidewand',
      hint: 'Abb. 12 & 13: Rippenknorpel, Gelenkflächen und Nasenscheidewand.',
    },
    {
      id: 'ca-p7',
      number: 7,
      x: 50,
      y: 86,
      correctLabel: 'Keine Blutgefäße → schlechte Regeneration',
      hint: 'Folie 15 („VERY IMPORTANT TO KNOW“): Warum Knorpelschäden so langsam heilen.',
    },
  ],
};

const DIAGRAM_CONNECTIVE_FIBERS_TASK = {
  id: 'diag-ct-fibers',
  title: 'Bindegewebs-Arten & Histologie-Struktur zuordnen',
  instruction:
    'Erkenne die 4 Bindegewebsarten anhand ihrer Faseranordnung sowie das Bauprinzip der Interzellularsubstanz (Folien 4 & 16–22).',
  diagram: 'connective_fibers' as const,
  labelPool: CONNECTIVE_FIBERS_LABELS,
  pins: [
    {
      id: 'cf-p1',
      number: 1,
      x: 25,
      y: 26,
      correctLabel: 'Straffes parallelfaseriges Bindegewebe (Sehnen/Bänder)',
      hint: 'Abb. 15: Alle Kollagenfasern verlaufen streng parallel in Zugrichtung.',
    },
    {
      id: 'cf-p2',
      number: 2,
      x: 75,
      y: 26,
      correctLabel: 'Straffes geflechtartiges Bindegewebe (gekreuzte Bündel)',
      hint: 'Abb. 16: Kollagenfasern kreuzen sich netz- und geflechtartig in viele Richtungen.',
    },
    {
      id: 'cf-p3',
      number: 3,
      x: 25,
      y: 74,
      correctLabel: 'Lockeres Bindegewebe (viel Grundsubstanz)',
      hint: 'Abb. 17: Viel Raum und Grundsubstanz zwischen den locker verteilten Fasern und Zellen.',
    },
    {
      id: 'cf-p4',
      number: 4,
      x: 75,
      y: 74,
      correctLabel: 'Retikuläres Bindegewebe (Netzwerk)',
      hint: 'Abb. 18: Zartes Fasernetz (Retikulum), das z. B. Lymphorgane und Knochenmark stützt.',
    },
    {
      id: 'cf-p5',
      number: 5,
      x: 50,
      y: 50,
      correctLabel: 'Interzellularsubstanz (Grundsubstanz + Fasern)',
      hint: 'Folie 4: Der gemeinsame Baustoff zwischen allen Zellen (Grundsubstanz + Fasern).',
    },
  ],
};

export const CONNECTIVE_TISSUE_SLIDES: SlideItem[] = [
  {
    id: 'ct-slide-1',
    slideNumber: 1,
    title: 'Folie 1 · Histologie – Die Lehre von den Geweben',
    imageUrl: '/assets/aistudio/0c25a5162a36aa2c98130ffbcdabbdae-0_23fe7cc7.png',
    audioStartSec: 0,
    takeaways: [
      'Histologie ist die Lehre von den biologischen Geweben unter dem Mikroskop.',
      'Bindegewebe dient hier zunächst als Oberbegriff — es verleiht dem gesamten Körper seine Form.',
    ],
  },
  {
    id: 'ct-slide-2',
    slideNumber: 2,
    title: 'Folie 2 · Die 4 Grundgewebe des Menschen',
    imageUrl: '/assets/aistudio/0c25a5162a36aa2c98130ffbcdabbdae-1_3000ee40.png',
    audioStartSec: 25,
    takeaways: [
      'Alle Organe bestehen aus 4 Grundgewebearten: Epithelgewebe, Binde- und Stützgewebe, Nervengewebe und Muskelgewebe.',
      'Thialer-Merksatz: Fettgewebe polstert & speichert, Stützgewebe stützt (Skelett), Bindegewebe verbindet Organe untereinander.',
    ],
  },
  {
    id: 'ct-slide-3',
    slideNumber: 3,
    title: 'Folie 3 · Einteilung: Fett-, Stütz- & Bindegewebe',
    imageUrl: '/assets/aistudio/0c25a5162a36aa2c98130ffbcdabbdae-2_1ddac937.png',
    audioStartSec: 70,
    takeaways: [
      'Gemeinsame Eigenschaft aller 3 Zweige: sehr wenige ortsständige Zellen und extrem viel Interzellularsubstanz.',
      'Ortsständige Zellen (Fett-, Knorpel-/Knochenzellen, Fibrinozyten) produzieren die Matrix; Abwehrzellen wie Makrophagen wandern mobil hindurch.',
    ],
  },
  {
    id: 'ct-slide-4',
    slideNumber: 4,
    title: 'Folie 4 · Interzellularsubstanz (Grundsubstanz + Fasern)',
    imageUrl: '/assets/aistudio/0c25a5162a36aa2c98130ffbcdabbdae-3_d21fdd62.png',
    audioStartSec: 290,
    takeaways: [
      'Stahlbeton-Prinzip (Abb. 1): Grundsubstanz („Beton“) besteht aus Wasser, Glykoproteinen & Proteoglykanen — sie macht die Matrix zähflüssig für den Stoffaustausch zwischen Zellen & Blut.',
      'Fasern („Stahlstangen“): Kollagenfasern (zugfest, z. B. Sehnen/Bänder), elastische Fasern (dehnbar, z. B. Arterienwände beim Pulsschlag) und retikuläre Fasern (netzartig, z. B. im Fettgewebe).',
    ],
  },
  {
    id: 'ct-slide-5',
    slideNumber: 5,
    title: 'Folie 5 · Fokus: Einteilung → Fettgewebe',
    imageUrl: '/assets/aistudio/0c25a5162a36aa2c98130ffbcdabbdae-4_a03c4cc5.png',
    audioStartSec: 588,
    takeaways: [
      'Erster Hauptast im Detail: Das Fettgewebe als Unterkategorie des Bindegewebes mit spezialisierten Fettzellen (Adipozyten).',
    ],
  },
  {
    id: 'ct-slide-6',
    slideNumber: 6,
    title: 'Folie 6 · Fettgewebe im Detail (Abb. 2)',
    imageUrl: '/assets/aistudio/0c25a5162a36aa2c98130ffbcdabbdae-5_a22c35be.png',
    audioStartSec: 591,
    takeaways: [
      'Kugelförmige Fettzellen mit großer Fettvakuole, die den Zellkern an den Rand drückt; retikuläre Fasern halten sie zusammen.',
      'Wichtig (Forschungsupdate): Fettgewebe ist NICHT träge, sondern stoffwechselaktiv — es bildet Östrogen, das Sättigungshormon Leptin sowie entzündungsfördernde Zytokine.',
    ],
  },
  {
    id: 'ct-slide-7',
    slideNumber: 7,
    title: 'Folie 7 · Weißes Fett: Speicherfett & Baufett',
    imageUrl: '/assets/aistudio/0c25a5162a36aa2c98130ffbcdabbdae-6_65d8370f.png',
    audioStartSec: 797,
    takeaways: [
      'Speicherfett (Depotfett): isoliert gegen Wärmeverlust und dient als Energieträger.',
      'Baufett: polstert innere Organe mechanisch ab — z. B. Nierenkapsel (verhindert Abknicken der Gefäße) und Augenhöhle (bei Nulldiäten entstehen eingefallene Augen).',
    ],
  },
  {
    id: 'ct-slide-8',
    slideNumber: 8,
    title: 'Folie 8 · Braunes Fett: Wärmebildung',
    imageUrl: '/assets/aistudio/0c25a5162a36aa2c98130ffbcdabbdae-7_fc53af13.png',
    audioStartSec: 1003,
    takeaways: [
      'Braunes Fett dient direkt der Wärmebildung (Thermogenese) — bekannt als schützender „Babyspeck“ bei Säuglingen (Abb. 4), nimmt später ab.',
      'Kritisch bei Übergewicht ist viszerales Fett zwischen den Organen, das auf deren Durchblutung drückt.',
    ],
  },
  {
    id: 'ct-slide-9',
    slideNumber: 9,
    title: 'Folie 9 · Fokus: Einteilung → Stützgewebe',
    imageUrl: '/assets/aistudio/0c25a5162a36aa2c98130ffbcdabbdae-8_7b0989a5.png',
    audioStartSec: 1128,
    takeaways: [
      'Zweiter Hauptast: Das Stützgewebe, bestehend aus Knorpelgewebe und Knochengewebe.',
      'Chondrozyten (Knorpelzellen) enthalten viel Glykogen und teilen sich vor allem im Jugendalter.',
    ],
  },
  {
    id: 'ct-slide-10',
    slideNumber: 10,
    title: 'Folie 10 · Stützgewebe: Knorpel im Überblick (Abb. 5)',
    imageUrl: '/assets/aistudio/0c25a5162a36aa2c98130ffbcdabbdae-9_79b79225.png',
    audioStartSec: 1130,
    takeaways: [
      'Knorpelzellen (Chondrozyten) sitzen in kleinen Knorpelhöhlen (Lakunen), umgeben von wasserreicher Interzellularsubstanz.',
      'Wichtige Fundorte: Ohrmuschel, Nasenscheidewand, Kehlkopf, Rippen, Bandscheiben, Meniskus und Gelenkflächen.',
    ],
  },
  {
    id: 'ct-slide-11',
    slideNumber: 11,
    title: 'Folie 11 · Knorpel = „Schwamm zwischen den Gelenken“',
    imageUrl: '/assets/aistudio/0c25a5162a36aa2c98130ffbcdabbdae-10_4724cfb2.png',
    audioStartSec: 1179,
    takeaways: [
      'Schwamm-Prinzip: Bei Belastung (z. B. Aufstehen im Kniegelenk) wird Wasser aus dem Knorpel gedrückt; bei Entlastung saugt er sich dank Grundsubstanz wieder voll.',
      'Es gibt genau 3 Knorpeltypen: Faserknorpel, elastischer Knorpel und hyaliner Knorpel.',
    ],
  },
  {
    id: 'ct-slide-12',
    slideNumber: 12,
    title: 'Folie 12 · Faserknorpel (Meniskus & Bandscheiben)',
    imageUrl: '/assets/aistudio/0c25a5162a36aa2c98130ffbcdabbdae-11_42227c7c.png',
    audioStartSec: 1301,
    takeaways: [
      'Extrem druck- und zugfest durch dichte Bündel aus Kollagenfasern (Abb. 8) gegen starke mechanische Kräfte.',
      'Vorkommen: Außen- und Innenmeniskus im Knie (Abb. 6) sowie Bandscheiben zwischen den Wirbelkörpern (Abb. 7).',
    ],
  },
  {
    id: 'ct-slide-13',
    slideNumber: 13,
    title: 'Folie 13 · Elastischer Knorpel (Ohrmuschel & Kehlkopf)',
    imageUrl: '/assets/aistudio/0c25a5162a36aa2c98130ffbcdabbdae-12_d2580aaa.png',
    audioStartSec: 1450,
    takeaways: [
      'Enthält dehnbare elastische Fasern zwischen den Chondrozyten (Abb. 11) und federt nach Verformung exakt zurück (Ohrmuschel-Test).',
      'Vorkommen: Ohrmuschel (Abb. 8) und Kehlkopf inkl. Kehldeckel (Abb. 10), der beim Schlucken die Luftröhre verschließt.',
    ],
  },
  {
    id: 'ct-slide-14',
    slideNumber: 14,
    title: 'Folie 14 · Hyaliner Knorpel (Rippen, Nase, Gelenke)',
    imageUrl: '/assets/aistudio/0c25a5162a36aa2c98130ffbcdabbdae-13_7aeb47f4.png',
    audioStartSec: 1621,
    takeaways: [
      'Sowohl elastisch als auch druckfest; enthaltene Fasern sind im Lichtmikroskop (Abb. 14) nicht sichtbar (wirken glasig glatt).',
      'Vorkommen: Gelenkflächen, Spangen der Luftröhre, Nasenscheidewand (Abb. 13) und Rippenknorpel (Abb. 12 — verhindert Knochenreiben beim Atmen).',
    ],
  },
  {
    id: 'ct-slide-15',
    slideNumber: 15,
    title: 'Folie 15 · VERY IMPORTANT TO KNOW: Keine Blutgefäße!',
    imageUrl: '/assets/aistudio/0c25a5162a36aa2c98130ffbcdabbdae-14_d3d72c03.png',
    audioStartSec: 1732,
    takeaways: [
      'Prüfungs-Merksatz: Knorpel haben KEINE Blutgefäße → dadurch sehr schlechte Regeneration (Chondrozyten teilen sich nach der Jugend kaum noch)!',
      'Die Versorgung erfolgt ausschließlich durch Diffusion — Bewegung presst alte Flüssigkeit aus und saugt neue ein.',
    ],
  },
  {
    id: 'ct-slide-16',
    slideNumber: 16,
    title: 'Folie 16 · Einteilung: Kollagenes Bindegewebe → Straffes',
    imageUrl: '/assets/aistudio/0c25a5162a36aa2c98130ffbcdabbdae-15_73f8a212.png',
    audioStartSec: 1745,
    takeaways: [
      'Dritter Hauptast (eigentliches Bindegewebe): typische Zellen sind die ortsständigen Fibrozyten.',
      'Teilt sich in Kollagenes Bindegewebe (straff & locker) sowie Retikuläres Bindegewebe.',
    ],
  },
  {
    id: 'ct-slide-17',
    slideNumber: 17,
    title: 'Folie 17 · Straffes parallelfaseriges Bindegewebe (Abb. 15)',
    imageUrl: '/assets/aistudio/0c25a5162a36aa2c98130ffbcdabbdae-16_dfc26cb1.png',
    audioStartSec: 1812,
    takeaways: [
      'Alle Kollagenfaserbündel verlaufen streng parallel in eine Hauptzugrichtung.',
      'Typisches Vorkommen für höchste einachsige Zugfestigkeit: Sehnen und Bänder.',
    ],
  },
  {
    id: 'ct-slide-18',
    slideNumber: 18,
    title: 'Folie 18 · Straffes geflechtartiges Bindegewebe (Abb. 16)',
    imageUrl: '/assets/aistudio/0c25a5162a36aa2c98130ffbcdabbdae-17_a040623e.png',
    audioStartSec: 1878,
    takeaways: [
      'Dichte Kollagenfaserbündel verlaufen durcheinander verflochten in unterschiedliche Richtungen.',
      'Vorkommen (laut Vorlesung): Gelenkkapseln, Organkapseln, Lederhaut und Herzklappen.',
    ],
  },
  {
    id: 'ct-slide-19',
    slideNumber: 19,
    title: 'Folie 19 · Einteilung: Kollagenes Bindegewebe → Lockeres',
    imageUrl: '/assets/aistudio/0c25a5162a36aa2c98130ffbcdabbdae-18_fea4cfbe.png',
    audioStartSec: 1946,
    takeaways: [
      'Wechsel auf den zweiten Zweig des kollagenen Bindegewebes: das lockere Bindegewebe.',
    ],
  },
  {
    id: 'ct-slide-20',
    slideNumber: 20,
    title: 'Folie 20 · Lockeres Bindegewebe (Abb. 17)',
    imageUrl: '/assets/aistudio/0c25a5162a36aa2c98130ffbcdabbdae-19_0625f448.png',
    audioStartSec: 1949,
    takeaways: [
      'Die am häufigsten vorkommende Bindegewebsart im Körper: bildet das Stroma der Organe und liegt unter Oberflächenepithelien (führt Blutgefäße & Nerven).',
      'Hauptbestandteil ist wasserbindende Grundsubstanz — bei zu geringer Flüssigkeitszufuhr oder Bindegewebsschwäche unter der Haut entstehen Dellen (Zellulitis).',
    ],
  },
  {
    id: 'ct-slide-21',
    slideNumber: 21,
    title: 'Folie 21 · Einteilung: Retikuläres Bindegewebe',
    imageUrl: '/assets/aistudio/0c25a5162a36aa2c98130ffbcdabbdae-20_42a9ab7b.png',
    audioStartSec: 2026,
    takeaways: [
      'Unterhalb des kollagenen Bindegewebes bildet das retikuläre Bindegewebe eine eigene Untergruppe.',
    ],
  },
  {
    id: 'ct-slide-22',
    slideNumber: 22,
    title: 'Folie 22 · Retikuläres Bindegewebe (Abb. 18)',
    imageUrl: '/assets/aistudio/0c25a5162a36aa2c98130ffbcdabbdae-21_dfc59ad4.png',
    audioStartSec: 2029,
    takeaways: [
      'Kollagen-/retikuläre Fasern bilden ein zartes, dreidimensionales Netzwerk (Retikulum).',
      'Dient als inneres Grundgerüst für lymphatische Organe wie Lymphknoten, Mandeln und Milz sowie das Knochenmark.',
    ],
  },
  {
    id: 'ct-slide-23',
    slideNumber: 23,
    title: 'Folie 23 · Gesamtübersicht: Alle 4 Grundgewebe',
    imageUrl: '/assets/aistudio/0c25a5162a36aa2c98130ffbcdabbdae-22_b30b30e7.png',
    audioStartSec: 2105,
    takeaways: [
      'Epithelgewebe: einschichtiges Plattenepithel, Flimmerepithel, unverhorntes mehrschichtiges Plattenepithel.',
      'Binde- und Stützgewebe: lockeres kollagenes Bindegewebe, Fettgewebe, Knochengewebe.',
      'Muskelgewebe (glatt, Skelett, Herz) und Nervengewebe (Nervenzelle mit Fortsätzen) runden den Vergleich ab.',
    ],
  },
];

const VARIANT_A: PracticeTestVariant = {
  id: 'ct-variante-a',
  title: 'Probetest A: Grundgewebe, Matrix & Fettgewebe',
  subtitle:
    'Prüfungstraining zu den 4 Grundgeweben, Interzellularsubstanz, weißem/braunem Fett & Knorpel-Grundlagen',
  estimatedMinutes: 20,
  singleChoice: [
    {
      id: 'ct-a-sc-1',
      prompt: 'Womit beschäftigt sich die Histologie laut Folie 1?',
      options: [
        'Mit der Lehre von den Geweben',
        'Ausschließlich mit der Herzmechanik',
        'Nur mit der Knochenbruch-Heilung',
        'Mit der Nomenklatur der Hirnnerven',
      ],
      correctIndex: 0,
      explanation:
        'Folie 1 trägt den exakten Titel „Histologie – Die Lehre von den Geweben“.',
    },
    {
      id: 'ct-a-sc-2',
      prompt: 'Welches Trio bildet auf Folie 3 die drei Hauptäste in der Einteilung?',
      options: [
        'Epithelgewebe, Muskelgewebe und Nervengewebe',
        'Fettgewebe, Stützgewebe und Bindegewebe',
        'Faserknorpel, elastischer Knorpel und hyaliner Knorpel',
        'Kollagen, Proteoglykane und Wasser',
      ],
      correctIndex: 1,
      explanation:
        'Auf Folie 3 stehen nebeneinander: Fettgewebe (Fettzellen), Stützgewebe (Knochen & Knorpel) und Bindegewebe (Fibrinozyten).',
    },
    {
      id: 'ct-a-sc-3',
      prompt:
        'Welche Zellen sind auf Folie 3 dem eigentlichen Bindegewebe direkt zugeordnet?',
      options: ['Chondrozyten', 'Fibrinozyten', 'Osteoklasten', 'Neuronen'],
      correctIndex: 1,
      explanation:
        'Folie 3 ordnet Fettgewebe → Fettzellen, Stützgewebe → Knochen & Knorpel und Bindegewebe → Fibrinozyten zu.',
    },
    {
      id: 'ct-a-sc-4',
      prompt:
        'Woraus besteht die Grundsubstanz innerhalb der Interzellularsubstanz (Folie 4)?',
      options: [
        'Kollagen, Elastin und Keratin',
        'Wasser, Glykoproteine und Proteoglykane',
        'Fettzellen, Knochenmark und Blutplättchen',
        'Calcium, Phosphat und Eisen',
      ],
      correctIndex: 1,
      explanation:
        'Folie 4 listet links unter Grundsubstanz exakt: Wasser, Glykoproteine und Proteoglykane.',
    },
    {
      id: 'ct-a-sc-5',
      prompt: 'Welche drei Fasertypen gehören laut Folie 4 zur Interzellularsubstanz?',
      options: [
        'Kollagen, Elastische und Retikuläre Fasern',
        'Aktin-, Myosin- und Nervenfasern',
        'Muskelfasern, Sehnenfasern und Bänder',
        'Hyaline, braune und weiße Fasern',
      ],
      correctIndex: 0,
      explanation:
        'Rechts auf Folie 4 stehen die drei Faserarten: Kollagen, Elastische und Retikuläre Fasern.',
    },
    {
      id: 'ct-a-sc-6',
      prompt: 'Welche beiden Unterformen gehören laut Folie 7 zum weißen Fett?',
      options: [
        'Speicherfett und Baufett',
        'Braunes Fett und gelbes Knochenmark',
        'Straffes und lockeres Fett',
        'Hyalines und retikuläres Fett',
      ],
      correctIndex: 0,
      explanation:
        'Weißes Fett gliedert sich in Speicherfett (isoliert, Energieträger) und Baufett (polstert).',
    },
    {
      id: 'ct-a-sc-7',
      prompt: 'Welche Hauptaufgabe übernimmt braunes Fettgewebe laut Folie 8?',
      options: [
        'Es leitet elektrische Nervenimpulse weiter',
        'Es dient der Wärmebildung (Thermogenese)',
        'Es verankert Muskeln am Knochen',
        'Es bildet neue Knorpelzellen in Gelenken',
      ],
      correctIndex: 1,
      explanation:
        'Folie 8 zeigt: Braunes Fett → Wärmebildung (besonders wichtig bei Babys/Säuglingen).',
    },
    {
      id: 'ct-a-sc-8',
      prompt: 'Warum regeneriert Knorpelgewebe laut Folie 15 so schlecht?',
      options: [
        'Weil es aus reinem Fett besteht',
        'Weil Knorpel keine Blutgefäße besitzen',
        'Weil Knorpel sich ständig in Muskelgewebe umwandelt',
        'Weil er täglich durch Schweiß ausgewaschen wird',
      ],
      correctIndex: 1,
      explanation:
        'Auf Folie 15 („VERY IMPORTANT TO KNOW“) steht fett: „Knorpel haben KEINE Blutgefäße --> schlechte Regeneration“.',
    },
    {
      id: 'ct-a-sc-9',
      prompt: 'Welcher Vergleich beschreibt auf Folie 11 die Funktion des Knorpels?',
      options: [
        'Ein starrer Stahlträger im Schaft',
        'Ein Schwamm zwischen den Gelenken',
        'Eine elektrische Isolierschicht',
        'Ein Hohlraum für Fettmark',
      ],
      correctIndex: 1,
      explanation:
        'Folie 11 definiert Knorpel bildhaft als „Schwamm zwischen den Gelenken“.',
    },
    {
      id: 'ct-a-sc-10',
      prompt: 'Wie heißen die Knorpelzellen in der histologischen Übersicht auf Folie 10?',
      options: ['Adipozyten', 'Chondrozyten', 'Fibrinozyten', 'Erythrozyten'],
      correctIndex: 1,
      explanation:
        'In Abb. 5 (Folie 10) sind Chondrocyte (Knorpelzelle) in der Lacuna (Knorpelhöhle) beschriftet.',
    },
  ],
  multipleAnswer: [
    {
      id: 'ct-a-ma-1',
      prompt: 'Welche Gewebe gehören zu den 4 Grundgeweben des Menschen (Folie 2)?',
      options: [
        'Epithelgewebe',
        'Binde- und Stützgewebe',
        'Nervengewebe',
        'Muskelgewebe',
      ],
      correctIndices: [0, 1, 2, 3],
      explanation:
        'Alle vier Optionen bilden zusammen exakt die 4 Grundgewebe auf Folie 2 und Folie 23.',
    },
    {
      id: 'ct-a-ma-2',
      prompt: 'Welche Bestandteile zählt Folie 4 zur Grundsubstanz (nicht zu den Fasern)?',
      options: [
        'Wasser',
        'Glykoproteine',
        'Proteoglykane',
        'Kollagenfasern',
      ],
      correctIndices: [0, 1, 2],
      explanation:
        'Wasser, Glykoproteine und Proteoglykane bilden die Grundsubstanz; Kollagen gehört zu den Fasern.',
    },
    {
      id: 'ct-a-ma-3',
      prompt: 'Welche Eigenschaften gehören zum Speicherfett (weißes Fett, Folie 7)?',
      options: [
        'Es isoliert den Körper thermisch',
        'Es dient als Energieträger',
        'Es dient beim Abbau zuerst als Gerüst des Augapfels',
        'Es bildet die Wärmequelle von braunem Fett',
      ],
      correctIndices: [0, 1],
      explanation:
        'Folie 7 nennt beim Speicherfett die beiden Schlagworte „isoliert“ und „Energieträger“; das Polstern ist Baufett.',
    },
    {
      id: 'ct-a-ma-4',
      prompt: 'Welche Aussagen über das Baufett (weißes Fett, Folie 7) treffen zu?',
      options: [
        'Es polstert Organe mechanisch ab (z. B. rund um die Niere in Abb. 3)',
        'Es schützt vor Stößen und hält Organe in Position',
        'Es wird bei leichtem Hunger sofort als allererstes verbrannt',
        'Es gehört zum weißen Fettgewebe',
      ],
      correctIndices: [0, 1, 3],
      explanation:
        'Baufett ist eine Unterform des weißen Fettes und polstert (z. B. Nierenfettkapsel, Abb. 3); es bleibt lange geschützt.',
    },
    {
      id: 'ct-a-ma-5',
      prompt: 'Welche drei Knorpelarten werden auf Folie 11 unterschieden?',
      options: [
        'Faserknorpel',
        'Elastischer Knorpel',
        'Hyaliner Knorpel',
        'Retikulärer Knorpel',
      ],
      correctIndices: [0, 1, 2],
      explanation:
        'Faserknorpel, elastischer Knorpel und hyaliner Knorpel sind die drei Knorpeltypen; retikulär ist eine Bindegewebsart.',
    },
    {
      id: 'ct-a-ma-6',
      prompt: 'Wo kommt im Körper laut Folie 10 & 12–14 Knorpelgewebe vor?',
      options: [
        'Ohrmuschel und Kehlkopf',
        'Rippen und Nasenscheidewand',
        'Meniskus und Bandscheiben',
        'Schambeinfuge und Hüftkopf-Gelenkfläche',
      ],
      correctIndices: [0, 1, 2, 3],
      explanation:
        'Alle genannten Orte sind auf Abb. 5 (Folie 10) sowie in den Detailfolien 12–14 direkt dargestellt.',
    },
    {
      id: 'ct-a-ma-7',
      prompt: 'Was trifft auf die Interzellularsubstanz (Folie 4) im Stahlbeton-Bild zu?',
      options: [
        'Grundsubstanz verhält sich ähnlich wie der druckfeste Beton',
        'Fasern verleihen wie Stahlstangen im Beton hohe Zugfestigkeit',
        'Ohne Interzellularsubstanz wäre das Binde- und Stützgewebe mechanisch instabil',
        'Die Interzellularsubstanz enthält ausschließlich rote Blutzellen',
      ],
      correctIndices: [0, 1, 2],
      explanation:
        'Abb. 1 auf Folie 4 veranschaulicht das Verbundprinzip von Grundsubstanz (Beton) und Fasern (Bewehrungsstahl).',
    },
    {
      id: 'ct-a-ma-8',
      prompt: 'Welche Untergruppen gehören laut Folien 16–22 zum eigentlichen Bindegewebe?',
      options: [
        'Kollagenes Bindegewebe (straff)',
        'Kollagenes Bindegewebe (locker)',
        'Retikuläres Bindegewebe',
        'Braunes Fettgewebe',
      ],
      correctIndices: [0, 1, 2],
      explanation:
        'Das Bindegewebe unterteilt sich in kollagenes (straff + locker) und retikuläres Bindegewebe; braunes Fett gehört zum Fettgewebe.',
    },
    {
      id: 'ct-a-ma-9',
      prompt: 'Welche Aussagen zu Abb. 5 (Folie 10) stimmen?',
      options: [
        'Knorpelzellen (Chondrozyten) liegen einzeln oder in Gruppen in Höhlen (Lakunen)',
        'Um die Zellen liegt reichlich extrazelluläre Substanz (Interzellularsubstanz)',
        'Die Schambeinfuge (Pubic symphysis) enthält Knorpel',
        'Knorpel besitzt dichte Blutkapillaren direkt in jeder Lakune',
      ],
      correctIndices: [0, 1, 2],
      explanation:
        'Knorpel besitzt gerade KEINE Blutgefäße; alles andere zeigt Abb. 5 direkt.',
    },
    {
      id: 'ct-a-ma-10',
      prompt: 'Welche Beispiele auf Folie 23 zählen zur Gruppe „Binde- und Stützgewebe“?',
      options: [
        'Lockeres kollagenes Bindegewebe',
        'Fettgewebe',
        'Knochengewebe',
        'Quergestreifte Herzmuskelfaser',
      ],
      correctIndices: [0, 1, 2],
      explanation:
        'Auf Folie 23 stehen unter Binde- und Stützgewebe: lockeres kollagenes Bindegewebe, Fettgewebe und Knochengewebe.',
    },
  ],
  openQuestions: [
    {
      id: 'ct-a-open-1',
      prompt:
        'Nenne die 4 Grundgewebe des menschlichen Körpers (Folie 2) und die 3 Hauptäste der Einteilung auf Folie 3.',
      sampleAnswer:
        'Die 4 Grundgewebe sind Epithelgewebe, Binde- und Stützgewebe, Nervengewebe und Muskelgewebe. In der Einteilung (Folie 3) unterscheidet man Fettgewebe (Fettzellen), Stützgewebe (Knochen & Knorpel) sowie Bindegewebe (Fibrinozyten).',
      maxPoints: 5,
      keywords: [
        { label: 'Epithelgewebe', patterns: ['epithel'], points: 0.75 },
        { label: 'Binde- und Stützgewebe', patterns: ['binde', 'stütz'], points: 0.75 },
        { label: 'Nervengewebe & Muskelgewebe', patterns: ['nerven', 'muskel'], points: 1 },
        { label: 'Fettgewebe (Fettzellen)', patterns: ['fettgewebe', 'fettzellen'], points: 1 },
        { label: 'Stützgewebe (Knochen/Knorpel) & Bindegewebe (Fibrinozyten)', patterns: ['knochen', 'knorpel', 'fibrinozyten'], points: 1.5 },
      ],
    },
    {
      id: 'ct-a-open-2',
      prompt:
        'Erkläre den Aufbau der Interzellularsubstanz anhand von Folie 4 (inkl. der 3 Bestandteile der Grundsubstanz und der 3 Fasertypen).',
      sampleAnswer:
        'Die Interzellularsubstanz besteht aus der Grundsubstanz (Wasser, Glykoproteine und Proteoglykane) und eingebetteten Fasern (Kollagenfasern, elastische Fasern und retikuläre Fasern) – vergleichbar mit Beton und Stahlarmierung (Abb. 1).',
      maxPoints: 5,
      keywords: [
        { label: 'Grundsubstanz + Fasern', patterns: ['grundsubstanz', 'fasern'], points: 1 },
        { label: 'Wasser, Glykoproteine, Proteoglykane', patterns: ['wasser', 'glykoprotein', 'proteoglykan'], points: 2 },
        { label: 'Kollagen, elastisch, retikulär', patterns: ['kollagen', 'elastisch', 'retikulär'], points: 2 },
      ],
    },
    {
      id: 'ct-a-open-3',
      prompt:
        'Vergleiche weißes Fett (Speicherfett vs. Baufett) und braunes Fett hinsichtlich Aufgabe und Beispielen (Folien 6–8).',
      sampleAnswer:
        'Weißes Fett teilt sich in Speicherfett (isoliert und dient als Energieträger) und Baufett (polstert Organe mechanisch, z. B. Fettkapsel um die Niere). Braunes Fett dient hingegen speziell der Wärmebildung (vor allem bei Säuglingen/Babys).',
      maxPoints: 4,
      keywords: [
        { label: 'Speicherfett: isoliert & Energieträger', patterns: ['speicherfett', 'isoliert', 'energie'], points: 1.5 },
        { label: 'Baufett: polstert (z. B. Niere)', patterns: ['baufett', 'polster', 'niere'], points: 1.5 },
        { label: 'Braunes Fett: Wärmebildung', patterns: ['braun', 'wärme', 'baby', 'säugling'], points: 1 },
      ],
    },
    {
      id: 'ct-a-open-4',
      prompt:
        'Welcher wichtige Merksatz steht auf Folie 15 („VERY IMPORTANT TO KNOW“) zum Knorpel und welche Folge hat das für Verletzungen?',
      sampleAnswer:
        'Knorpel besitzen KEINE Blutgefäße. Deshalb werden sie nur langsam per Diffusion ernährt und zeigen nach Verletzungen oder Abnutzung eine sehr schlechte Regeneration.',
      maxPoints: 3,
      keywords: [
        { label: 'Keine Blutgefäße', patterns: ['keine blutgefäß', 'ohne blutgefäß', 'nicht durchblutet', 'gefäßfrei'], points: 1.5 },
        { label: 'Schlechte Regeneration / langsame Heilung', patterns: ['schlechte regeneration', 'regener', 'heilt schlecht', 'langsam'], points: 1.5 },
      ],
    },
  ],
  diagramTasks: [DIAGRAM_CLASSIFICATION_TASK, DIAGRAM_CARTILAGE_TASK],
};

const VARIANT_B: PracticeTestVariant = {
  id: 'ct-variante-b',
  title: 'Probetest B: Knorpeltypen, Bindegewebe & Histologie',
  subtitle:
    'Schwerpunkt auf Faser-, elastischem & hyalinem Knorpel sowie straffem, lockerem & retikulärem Bindegewebe',
  estimatedMinutes: 20,
  singleChoice: [
    {
      id: 'ct-b-sc-1',
      prompt: 'Aus welchem Knorpeltyp bestehen der Innen- und Außenmeniskus sowie die Bandscheiben (Folie 12)?',
      options: [
        'Elastischer Knorpel',
        'Hyaliner Knorpel',
        'Faserknorpel',
        'Retikulärer Knorpel',
      ],
      correctIndex: 2,
      explanation:
        'Folie 12 zeigt bei Faserknorpel exakt Knie-Menisken (Abb. 6), Bandscheibe zwischen Wirbelkörpern (Abb. 7) und Kollagenfasern (Abb. 8).',
    },
    {
      id: 'ct-b-sc-2',
      prompt: 'Welcher Knorpeltyp verleiht der Ohrmuschel (Abb. 8) und Teilen des Kehlkopfes (Abb. 10) Biegsamkeit?',
      options: [
        'Elastischer Knorpel',
        'Faserknorpel',
        'Hyaliner Knorpel',
        'Verkalkter Knorpel',
      ],
      correctIndex: 0,
      explanation:
        'Folie 13 ordnet Ohrmuschel und Kehlkopf dem elastischen Knorpel zu (mit vielen elastischen Fasern, Abb. 11).',
    },
    {
      id: 'ct-b-sc-3',
      prompt: 'Wie sieht die Grundsubstanz des hyalinen Knorpels im Mikroskop laut Abb. 14 (Folie 14) aus?',
      options: [
        'Voll von dicken gelben Fetttröpfchen',
        'Als faserarme Grundsubstanz mit eingebetteten Knorpelzellen',
        'Mit großen netzförmigen Hohlräumen wie Knochenmark',
        'Als rein parallel verlaufende Sehnenbündel',
      ],
      correctIndex: 1,
      explanation:
        'Abb. 14 auf Folie 14 ist wörtlich mit „Knorpelzellen“ und „Faserarme Grundsubstanz“ beschriftet.',
    },
    {
      id: 'ct-b-sc-4',
      prompt: 'Welche beiden Beispiele zeigt Folie 14 direkt für den hyalinen Knorpel?',
      options: [
        'Rippenknorpel (Abb. 12) und Nasenscheidewand (Abb. 13)',
        'Ohrmuschel und Bandscheibe',
        'Nierenfettkapsel und Sehne',
        'Lymphknoten und Milz',
      ],
      correctIndex: 0,
      explanation:
        'Folie 14 zeigt links den Brustkorb mit Rippenknorpel (Abb. 12) und unten die Nasenscheidewand (Abb. 13).',
    },
    {
      id: 'ct-b-sc-5',
      prompt: 'Welche beiden Unterformen gibt es beim straffen Bindegewebe (Folien 17–18)?',
      options: [
        'Parallelfaseriges (Abb. 15) und geflechtartiges (Abb. 16)',
        'Weißes und braunes',
        'Hyalines und elastisches',
        'Einschichtiges und mehrschichtiges',
      ],
      correctIndex: 0,
      explanation:
        'Folie 17 zeigt straffes parallelfaseriges Bindegewebe (Abb. 15) und Folie 18 straffes geflechtartiges Bindegewebe (Abb. 16).',
    },
    {
      id: 'ct-b-sc-6',
      prompt: 'Wofür ist straffes parallelfaseriges Bindegewebe (Abb. 15) mechanisch ideal geeignet?',
      options: [
        'Für hohe Zugbelastung in genau eine Richtung (z. B. Sehnen & Bänder)',
        'Für Wärmebildung bei Neugeborenen',
        'Für das Auskleiden der Luftröhre mit Flimmerhärchen',
        'Für schnelle Fettspeicherung',
      ],
      correctIndex: 0,
      explanation:
        'Parallele Kollagenfasern fangen Zugkräfte entlang ihrer Verlaufsrichtung maximal auf.',
    },
    {
      id: 'ct-b-sc-7',
      prompt: 'Was kennzeichnet straffes geflechtartiges Bindegewebe (Abb. 16, Folie 18)?',
      options: [
        'Kollagenfaserbündel verlaufen gekreuzt/verflochten in verschiedene Richtungen',
        'Es besteht überhaupt keine Faserstruktur',
        'Es enthält nur Fettzellen ohne Grundsubstanz',
        'Es kommt ausschließlich im Gehirn vor',
      ],
      correctIndex: 0,
      explanation:
        'Wie in Abb. 16 erkennbar, kreuzen sich beim geflechtartigen Typ die Faserbündel in mehrere Richtungen.',
    },
    {
      id: 'ct-b-sc-8',
      prompt: 'Wodurch unterscheidet sich lockeres Bindegewebe (Folie 20, Abb. 17) vom straffen Bindegewebe?',
      options: [
        'Es hat weniger dicht gepackte Fasern und deutlich mehr freie Grundsubstanz zwischen den Zellen',
        'Es besteht ausschließlich aus Kalziumkristallen',
        'Es hat gar keine Zellen',
        'Es kommt nur in der Ohrmuschel vor',
      ],
      correctIndex: 0,
      explanation:
        'Lockeres Bindegewebe besitzt viel Grundsubstanz, zellreiche Zwischenräume und dient als Verschiebe- und Füllgewebe.',
    },
    {
      id: 'ct-b-sc-9',
      prompt: 'Welche Struktur bildet retikuläres Bindegewebe (Folie 22, Abb. 18)?',
      options: [
        'Ein feines dreidimensionales Netzwerk (Retikulum)',
        'Eine extrem dicke Knochenrinde (Kompakta)',
        'Quergestreifte Muskelfasern',
        'Einschichtiges Plattenepithel',
      ],
      correctIndex: 0,
      explanation:
        '„Reticulum“ bedeutet Netzchen – Abb. 18 zeigt das feine, offene Netzwerk aus retikulären Fasern.',
    },
    {
      id: 'ct-b-sc-10',
      prompt: 'Welche beiden Gewebe auf Folie 23 gehören NICHT zum Binde- und Stützgewebe?',
      options: [
        'Fettgewebe und Knochengewebe',
        'Epithelgewebe und Muskelgewebe',
        'Lockeres kollagenes Bindegewebe und Fettgewebe',
        'Knorpel und Bindegewebe',
      ],
      correctIndex: 1,
      explanation:
        'Epithel-, Muskel- und Nervengewebe sind die anderen drei der 4 Grundgewebe neben Binde- und Stützgewebe.',
    },
  ],
  multipleAnswer: [
    {
      id: 'ct-b-ma-1',
      prompt: 'Welche Aussagen über Faserknorpel (Folie 12) sind richtig?',
      options: [
        'Enthält besonders viele kräftige Kollagenfasern (Abb. 8)',
        'Bildet Innen- und Außenmeniskus im Kniegelenk (Abb. 6)',
        'Bildet die Bandscheiben zwischen den Wirbelkörpern (Abb. 7)',
        'Hat die biegsamste elastische Ohrmuschel-Struktur',
      ],
      correctIndices: [0, 1, 2],
      explanation:
        'Faserknorpel = Kollagenfasern + Menisken + Bandscheiben. Die Ohrmuschel besteht aus elastischem Knorpel.',
    },
    {
      id: 'ct-b-ma-2',
      prompt: 'Was kennzeichnet elastischen Knorpel (Folie 13)?',
      options: [
        'Zahlreiche elastische Fasern zwischen den Knorpelzellen (Abb. 11)',
        'Vorkommen in der Ohrmuschel (Abb. 8)',
        'Vorkommen im Bereich von Kehlkopf/Kehldeckel (Abb. 10)',
        'Vorkommen in der Nasenscheidewand und den Bandscheiben',
      ],
      correctIndices: [0, 1, 2],
      explanation:
        'Elastischer Knorpel: elastische Fasern, Ohrmuschel und Kehlkopf. Nasenscheidewand = hyalin, Bandscheibe = Faserknorpel.',
    },
    {
      id: 'ct-b-ma-3',
      prompt: 'Was trifft auf hyalinen Knorpel (Folie 14) zu?',
      options: [
        'Er besitzt eine faserarme, gleichmäßige Grundsubstanz (Abb. 14)',
        'Knorpelzellen liegen häufig in kleinen Gruppen zusammen',
        'Kommt an den Rippenknorpeln (Abb. 12) und der Nasenscheidewand (Abb. 13) vor',
        'Überzieht Gelenkflächen (wie beim Röhrenknochen)',
      ],
      correctIndices: [0, 1, 2, 3],
      explanation:
        'Alle vier Aussagen beschreiben exakt Bau und Vorkommen des hyalinen Knorpels.',
    },
    {
      id: 'ct-b-ma-4',
      prompt: 'Wie unterscheidet man straffes parallelfaseriges und geflechtartiges Bindegewebe?',
      options: [
        'Parallelfaserig: Fasern laufen geordnet in eine Richtung (Abb. 15)',
        'Geflechtartig: Faserbündel durchkreuzen sich in mehrere Richtungen (Abb. 16)',
        'Beide gehören zum straffen kollagenen Bindegewebe',
        'Beide besitzen überhaupt keine Kollagenfasern',
      ],
      correctIndices: [0, 1, 2],
      explanation:
        'Beide sind Unterformen des straffen kollagenen Bindegewebes mit unterschiedlicher Faserausrichtung.',
    },
    {
      id: 'ct-b-ma-5',
      prompt: 'Welche Aufgaben/Merkmale gehören zum lockeren Bindegewebe (Folie 20)?',
      options: [
        'Viel Grundsubstanz und locker verteilte Fasern (Abb. 17)',
        'Füllt Zwischenräume zwischen Organen, Muskeln und Gefäßen aus',
        'Erleichtert die Verschieblichkeit benachbarter Strukturen',
        'Bildet starre Gelenkflächen ohne Zellen',
      ],
      correctIndices: [0, 1, 2],
      explanation:
        'Lockeres Bindegewebe ist zell- und grundsubstanzreich und dient als Füll-, Verschiebe- und Schutzraum.',
    },
    {
      id: 'ct-b-ma-6',
      prompt: 'Was charakterisiert retikuläres Bindegewebe (Folie 22, Abb. 18)?',
      options: [
        'Feines, schwammartiges Fasernetz aus retikulären Fasern',
        'Bildet das innere Stützgerüst lymphatischer Organe (Lymphknoten, Milz) und des Knochenmarks',
        'Gehört laut Einteilung (Folie 21) unter das Bindegewebe',
        'Besteht aus großen gelben Speicherfett-Tropfen',
      ],
      correctIndices: [0, 1, 2],
      explanation:
        'Retikuläres Bindegewebe bildet ein zartes Faserretikulum für Immun- und Blutzellen.',
    },
    {
      id: 'ct-b-ma-7',
      prompt: 'Welche Folgen hat die Gefäßfreiheit des Knorpels (Folie 15)?',
      options: [
        'Knorpel besitzt keine eigenen Blutgefäße',
        'Schäden am Knorpel regenerieren nur sehr schlecht',
        'Bewegung unterstützt die Nährstoff-Diffusion in den Knorpel („Schwamm-Prinzip“)',
        'Bei einem Knorpelschaden wächst innerhalb von 24 Stunden neuer Blut-Knorpel nach',
      ],
      correctIndices: [0, 1, 2],
      explanation:
        'Ohne Blutgefäße hängt die Ernährung an Diffusion; deshalb ist die Regeneration stark eingeschränkt.',
    },
    {
      id: 'ct-b-ma-8',
      prompt: 'Welche Zuordnungen auf der Übersichtsfolie 23 sind richtig?',
      options: [
        'Epithelgewebe → z. B. Flimmerepithel und Plattenepithel',
        'Binde- und Stützgewebe → z. B. lockeres Bindegewebe, Fettgewebe, Knochengewebe',
        'Muskelgewebe → glatte, Skelett- und Herzmuskelfasern',
        'Nervengewebe → Nervenzelle mit Fortsätzen',
      ],
      correctIndices: [0, 1, 2, 3],
      explanation:
        'Alle vier Zeilen entsprechen 1:1 der Schlussfolie 23.',
    },
    {
      id: 'ct-b-ma-9',
      prompt: 'Welche Begriffe gehören zur anatomischen Knorpel-Skizze auf Folie 10 (Abb. 5)?',
      options: [
        'Chondrocyte (Knorpelzelle)',
        'Lacuna (Knorpelhöhle)',
        'Extracellular substance (Interzellularsubstanz)',
        'Skelettmuskelfaser',
      ],
      correctIndices: [0, 1, 2],
      explanation:
        'Im Detailausschnitt rechts unten auf Abb. 5 stehen Chondrocyte, Lacuna und Extracellular substance.',
    },
    {
      id: 'ct-b-ma-10',
      prompt: 'Welche Faser- und Gewebe-Paare passen exakt zusammen?',
      options: [
        'Faserknorpel → viele Kollagenfasern',
        'Elastischer Knorpel → viele elastische Fasern',
        'Hyaliner Knorpel → faserarme Grundsubstanz',
        'Retikuläres Bindegewebe → netzartige retikuläre Fasern',
      ],
      correctIndices: [0, 1, 2, 3],
      explanation:
        'Alle vier Zuordnungen spiegeln exakt die mikroskopischen Beschriftungen der Folien 12–22 wider.',
    },
  ],
  openQuestions: [
    {
      id: 'ct-b-open-1',
      prompt:
        'Stelle die 3 Knorpelarten (Faserknorpel, elastischer Knorpel, hyaliner Knorpel) mit ihrem histologischen Merkmal und jeweils 2 Beispielen gegenüber.',
      sampleAnswer:
        '1. Faserknorpel: dichte Kollagenfasern, z. B. Meniskus im Knie und Bandscheiben. 2. Elastischer Knorpel: viele elastische Fasern, z. B. Ohrmuschel und Kehlkopf. 3. Hyaliner Knorpel: faserarme Grundsubstanz mit Knorpelzellen in Gruppen, z. B. Rippenknorpel, Nasenscheidewand und Gelenkflächen.',
      maxPoints: 6,
      keywords: [
        { label: 'Faserknorpel + Kollagenfasern + Meniskus/Bandscheiben', patterns: ['faserknorpel', 'meniskus', 'bandscheib'], points: 2 },
        { label: 'Elastischer Knorpel + elastische Fasern + Ohrmuschel/Kehlkopf', patterns: ['elastisch', 'ohrmuschel', 'kehlkopf'], points: 2 },
        { label: 'Hyaliner Knorpel + faserarme Grundsubstanz + Rippen/Nase/Gelenke', patterns: ['hyalin', 'faserarm', 'rippen', 'nase', 'gelenk'], points: 2 },
      ],
    },
    {
      id: 'ct-b-open-2',
      prompt:
        'Erkläre den Unterschied zwischen straffem parallelfaserigem, straffem geflechtartigem und lockerem kollagenem Bindegewebe (Folien 17–20).',
      sampleAnswer:
        'Beim straffen parallelfaserigen Bindegewebe verlaufen die Kollagenfasern parallel in einer Zugrichtung (z. B. Sehnen). Beim straffen geflechtartigen Typ kreuzen sich die Faserbündel in alle Richtungen für mehrseitige Zugfestigkeit. Lockeres Bindegewebe besitzt dagegen wenig dicht gepackte Fasern, aber viel Grundsubstanz als Verschiebe- und Füllgewebe.',
      maxPoints: 5,
      keywords: [
        { label: 'Parallelfaserig: eine Zugrichtung / Sehnen', patterns: ['parallel', 'eine richtung', 'sehne', 'bänder'], points: 1.5 },
        { label: 'Geflechtartig: gekreuzte Faserbündel / mehrere Richtungen', patterns: ['geflecht', 'kreuz', 'mehrere', 'alle richtung'], points: 1.5 },
        { label: 'Lockeres: viel Grundsubstanz, Zwischenräume', patterns: ['locker', 'grundsubstanz', 'zwischenraum', 'verschieb'], points: 2 },
      ],
    },
    {
      id: 'ct-b-open-3',
      prompt:
        'Was zeichnet retikuläres Bindegewebe (Folie 22) aus und wo kommt es im Körper vor?',
      sampleAnswer:
        'Retikuläres Bindegewebe besteht aus einem zarten, dreidimensionalen Fasernetz (Retikulum) aus retikulären Fasern. Es bildet das innere Grundgerüst (Stroma) von Lymphknoten, Milz und rotem Knochenmark.',
      maxPoints: 4,
      keywords: [
        { label: 'Netzartiges Gerüst / retikuläre Fasern', patterns: ['netz', 'retikulum', 'retikulär', 'gerüst'], points: 2 },
        { label: 'Vorkommen: Lymphknoten / Milz / Knochenmark', patterns: ['lymph', 'milz', 'knochenmark'], points: 2 },
      ],
    },
    {
      id: 'ct-b-open-4',
      prompt:
        'Nenne zu den 4 Grundgeweben auf Folie 23 jeweils mindestens ein konkretes Beispiel aus der Übersicht.',
      sampleAnswer:
        'Epithelgewebe: einschichtiges Plattenepithel oder Flimmerepithel. Binde- und Stützgewebe: lockeres kollagenes Bindegewebe, Fettgewebe oder Knochengewebe. Muskelgewebe: glatte Muskelfasern, Skelett- oder Herzmuskelfasern. Nervengewebe: Nervenzelle mit Fortsätzen.',
      maxPoints: 4,
      keywords: [
        { label: 'Epithelgewebe + Beispiel (Platten-/Flimmerepithel)', patterns: ['plattenepithel', 'flimmer', 'hochprismatisch'], points: 1 },
        { label: 'Binde-/Stützgewebe + Beispiel (locker/Fett/Knochen)', patterns: ['fettgewebe', 'knochengewebe', 'lockeres'], points: 1 },
        { label: 'Muskelgewebe + Beispiel (glatt/Skelett/Herz)', patterns: ['glatt', 'skelett', 'herzmuskel'], points: 1 },
        { label: 'Nervengewebe + Nervenzelle mit Fortsätzen', patterns: ['nervenzelle', 'fortsätz', 'nervengewebe'], points: 1 },
      ],
    },
  ],
  diagramTasks: [DIAGRAM_CONNECTIVE_FIBERS_TASK, DIAGRAM_CARTILAGE_TASK],
};

export const BINDEGEWEBE_LEARNING_UNIT: LearningUnitContent = {
  unitCode: 'Lerneinheit 02 · Anatomie',
  summaryKind: 'connective_tissue',
  summaryTitle: 'Histologie: Binde-, Fett- & Stützgewebe',
  summaryBadge: 'Prüfungs-Synthese · Alle 23 PowerPoint-Folien & Einteilung',
  heroImageUrl: '/src/assets/images/anatomy_connective_hero_1797068823280.jpg',
  heroImageAlt: 'Wissenschaftliche Illustration: Kollagenfasern, Fettzellen und hyaline Knorpelmatrix',
  quickTileSummarySubtitle: 'Matrix, Fett, Knorpel & Fasern',
  audioUrl: '/assets/aistudio/Thialer_c514038f.MP3',
  audioTitle: 'Thialer Audio-Erklärung: Binde-, Fett- & Stützgewebe',
  audioDurationLabel: '35:14',
  audioChapters: [
    {
      timeSec: 0,
      label: '1. Histologie & Einteilung',
      description: 'Oberbegriff Bindegewebe, 4 Grundgewebe, 3 Hauptäste & wenig Zellen / viel Matrix (Folien 1–3).',
    },
    {
      timeSec: 290,
      label: '2. Interzellularsubstanz',
      description: 'Grundsubstanz (Stoffaustausch), Kollagen-, elastische & retikuläre Fasern im Stahlbeton-Bild (Folie 4).',
    },
    {
      timeSec: 591,
      label: '3. Fettgewebe & Hormone',
      description: 'Fettvakuole, Östrogen, Sättigungshormon Leptin, Zytokine & viszerales Fett (Folien 5–6).',
    },
    {
      timeSec: 797,
      label: '4. Weißes Fett: Speicher & Bau',
      description: 'Kälteschutz/Energieträger vs. Nierenkapsel & Augenhöhlen-Polster (Folie 7).',
    },
    {
      timeSec: 1003,
      label: '5. Braunes Fett: Wärmebildung',
      description: 'Thermogenese & schützender Babyspeck bei Säuglingen (Folie 8).',
    },
    {
      timeSec: 1130,
      label: '6. Stützgewebe & Knorpel-Schwamm',
      description: 'Chondrozyten, Lakunen & Wasser-Schwamm zwischen den Gelenken bei Be- und Entlastung (Folien 9–11).',
    },
    {
      timeSec: 1301,
      label: '7. Faserknorpel',
      description: 'Die 3 Knorpeltypen im Überblick + druckfester Faserknorpel in Meniskus & Bandscheiben (Folie 12).',
    },
    {
      timeSec: 1450,
      label: '8. Elastischer Knorpel',
      description: 'Elastische Fasern, Rückfederung an der Ohrmuschel & Kehlkopf/Kehldeckel (Folie 13).',
    },
    {
      timeSec: 1621,
      label: '9. Hyaliner Knorpel & Regeneration',
      description: 'Rippenknorpel, Gelenkflächen, Nase, unsichtbare Fasern & keine Blutgefäße (Folien 14–15).',
    },
    {
      timeSec: 1745,
      label: '10. Eigentliches Bindegewebe',
      description: 'Fibrozyten, Überblick Kollagenes vs. Retikuläres Bindegewebe (Folie 16).',
    },
    {
      timeSec: 1812,
      label: '11. Straff parallelfaserig',
      description: 'Parallele Kollagenbündel in einer Zugrichtung für Sehnen & Bänder (Folie 17).',
    },
    {
      timeSec: 1878,
      label: '12. Straff geflechtartig',
      description: 'Gekreuzte Faserbündel in Gelenk-/Organkapseln, Lederhaut & Herzklappen (Folie 18).',
    },
    {
      timeSec: 1949,
      label: '13. Lockeres Bindegewebe',
      description: 'Häufigste Art: Stroma der Organe, Gefäße/Nerven & Zellulitis-Bezug (Folien 19–20).',
    },
    {
      timeSec: 2029,
      label: '14. Retikuläres Bindegewebe',
      description: 'Zartes Fasernetz als Gerüst für Lymphknoten, Mandeln, Milz & Knochenmark (Folien 21–23).',
    },
  ],
  videoUrl: '',
  videoTitle: 'Präsentations-Video (noch nicht ergänzt)',
  videoNote:
    'Die komplette Thialer-Audio-Erklärung (35:14 Min.) ist fest im Tab „Folien-Video“ und „Audio“ hinterlegt. Das separate Erklärvideo wird hier zu einem späteren Zeitpunkt ergänzt.',
  slides: CONNECTIVE_TISSUE_SLIDES,
  mindmapExternalUrl: 'https://notebooklm.link.google/hjb7Y1cmD577',
  mindmapExternalLabel: 'Original-Mindmap in NotebookLM öffnen',
  mindmapRoot: {
    id: 'root',
    title: 'Histologie: Binde-, Fett- & Stützgewebe',
    summary:
      'Komplette Übersicht über alle 23 Folien: 4 Grundgewebe, Einteilung, Interzellularsubstanz, weißes & braunes Fett, alle 3 Knorpeltypen und die 4 Bindegewebsarten.',
    children: [
      {
        id: 'ct-m-basis',
        title: '1. Grundlagen & Matrix (Folien 1–4)',
        summary: 'Histologie, 4 Grundgewebe und das Stahlbeton-Prinzip der Interzellularsubstanz.',
        children: [
          {
            id: 'ct-m-4gewebe',
            title: 'Die 4 Grundgewebe',
            summary: 'Epithelgewebe, Binde- und Stützgewebe, Nervengewebe und Muskelgewebe.',
          },
          {
            id: 'ct-m-einteilung',
            title: 'Einteilung in 3 Hauptäste',
            summary: 'Fettgewebe (Fettzellen), Stützgewebe (Knochen & Knorpel), Bindegewebe (Fibrinozyten).',
          },
          {
            id: 'ct-m-matrix',
            title: 'Interzellularsubstanz (Abb. 1)',
            summary: 'Verbund aus druckstabiler Grundsubstanz und zugfesten Fasern.',
            children: [
              {
                id: 'ct-m-grund',
                title: 'Grundsubstanz: Wasser, Glykoproteine, Proteoglykane',
                summary: 'Wie Beton in der Stahlbetonplatte: bindet Wasser und füllt den Zellzwischenraum.',
              },
              {
                id: 'ct-m-fasern',
                title: 'Fasern: Kollagen, Elastische, Retikuläre',
                summary: 'Wie Stahlarmierung: verleiht Zugfestigkeit, Elastizität oder zarte Netzstruktur.',
              },
            ],
          },
        ],
      },
      {
        id: 'ct-m-fett',
        title: '2. Fettgewebe (Folien 5–8)',
        summary: 'Spezialisiertes Gewebe aus Fettzellen (Adipozyten) mit zwei Haupttypen.',
        children: [
          {
            id: 'ct-m-weiss',
            title: 'Weißes Fett (Abb. 2–3)',
            summary: 'Unterteilt sich funktionell in Speicherfett und Baufett.',
            children: [
              {
                id: 'ct-m-speicher',
                title: 'Speicherfett: isoliert & Energieträger',
                summary: 'Dient als langfristige Energiereserve und schützt vor Wärmeverlust.',
              },
              {
                id: 'ct-m-bau',
                title: 'Baufett: polstert Organe',
                summary: 'Mechanisches Druckpolster (z. B. Fettkapsel um die Niere, Abb. 3).',
              },
            ],
          },
          {
            id: 'ct-m-braun',
            title: 'Braunes Fett: Wärmebildung (Abb. 4)',
            summary: 'Erzeugt direkt Wärme (Thermogenese) — besonders ausgeprägt bei Babys/Säuglingen.',
          },
        ],
      },
      {
        id: 'ct-m-knorpel',
        title: '3. Stützgewebe: Knorpel (Folien 9–15)',
        summary: 'Chondrozyten in Lakunen — „Schwamm zwischen den Gelenken“.',
        children: [
          {
            id: 'ct-m-k1',
            title: 'Faserknorpel (Abb. 6–8)',
            summary: 'Dichte Kollagenfasern; z. B. Innen-/Außenmeniskus und Bandscheiben.',
          },
          {
            id: 'ct-m-k2',
            title: 'Elastischer Knorpel (Abb. 8–11)',
            summary: 'Viele elastische Fasern, biegsam; z. B. Ohrmuschel und Kehlkopf.',
          },
          {
            id: 'ct-m-k3',
            title: 'Hyaliner Knorpel (Abb. 12–14)',
            summary: 'Faserarme Grundsubstanz; z. B. Rippenknorpel, Nasenscheidewand und Gelenkflächen.',
          },
          {
            id: 'ct-m-gef',
            title: 'MERKSATZ: KEINE Blutgefäße',
            summary: 'Folie 15: Knorpel sind nicht durchblutet → daher sehr schlechte Regeneration.',
          },
        ],
      },
      {
        id: 'ct-m-binde',
        title: '4. Bindegewebe & Schlussbild (Folien 16–23)',
        summary: 'Kollagenes (straffes & lockeres) und retikuläres Bindegewebe im Überblick.',
        children: [
          {
            id: 'ct-m-straff-par',
            title: 'Straffes parallelfaseriges Bindegewebe (Abb. 15)',
            summary: 'Parallele Kollagenbündel in einer Zugrichtung (Sehnen & Bänder).',
          },
          {
            id: 'ct-m-straff-gef',
            title: 'Straffes geflechtartiges Bindegewebe (Abb. 16)',
            summary: 'Gekreuzte Kollagenbündel für Zugfestigkeit in viele Richtungen.',
          },
          {
            id: 'ct-m-locker',
            title: 'Lockeres Bindegewebe (Abb. 17)',
            summary: 'Viel Grundsubstanz, füllt Räume um Organe, Gefäße und Nerven.',
          },
          {
            id: 'ct-m-retikulaer',
            title: 'Retikuläres Bindegewebe (Abb. 18)',
            summary: 'Zartes Faserretikulum als Grundgerüst für Lymphknoten, Milz & Knochenmark.',
          },
        ],
      },
    ],
  },
  summaryIntro:
    'Alle 23 PowerPoint-Folien und die komplette 35-minütige Thialer-Vorlesung zur Histologie des Binde-, Fett- und Stützgewebes sind hier 1:1 prüfungsfertig zusammengefasst — von Zellen, Stoffaustausch und Fett-Hormonen bis zu Knorpel-Diffusion und den 4 Bindegewebsarten.',
  summarySections: [
    {
      id: 'ct-sec-1',
      number: '01',
      title: 'Histologie, 4 Grundgewebe & Interzellularsubstanz (Folien 1–4)',
      lead: 'Bindegewebe ist sowohl Oberbegriff (gibt dem Körper Form) als auch ein eigener Unterzweig — gemeinsam haben alle drei Gewebe sehr wenige ortsständige Zellen und viel Interzellularsubstanz.',
      keyPoints: [
        {
          term: 'Ortsständige vs. mobile Zellen',
          detail:
            'Fettzellen, Knochen-/Knorpelzellen und Fibrozyten bleiben fest am Ort und bilden tonnenweise Interzellularsubstanz; Abwehrzellen wie Makrophagen wandern dagegen mobil durch das Gewebe.',
        },
        {
          term: 'Die 3 Hauptäste der Einteilung',
          detail:
            'Fettgewebe polstert & speichert, Stützgewebe stützt (Knochen & Knorpel = Skelett) und eigentliches Bindegewebe verbindet Organe untereinander.',
        },
        {
          term: 'Grundsubstanz = „Beton“ & Stoffaustausch',
          detail:
            'Besteht aus Wasser, Glykoproteinen (Protein + Kohlenhydrate) und Proteoglykanen (Protein + Polysaccharide). Sie binden Wasser → zähflüssig und ermöglichen den Stoffaustausch zwischen Zellen und Blut.',
        },
        {
          term: 'Fasern = „Stahlarmierung“',
          detail:
            'Kollagenfasern (sehr zugfest: Sehnen/Bänder), elastische Fasern (dehnbar: Arterienwände federn den Pulsschlag ab, ohne zu reißen) und retikuläre Fasern (netzartig, halten z. B. Fettzellen zusammen).',
        },
      ],
      examTip:
        'Das Stahlbeton-Bild (Abb. 1) + Arterien-Beispiel sitzt in Prüfungen besonders oft: Grundsubstanz = Beton (Stoffaustausch), Kollagen = zugfest, Elastisch = Arterien beim Pulsschlag!',
    },
    {
      id: 'ct-sec-2',
      number: '02',
      title: 'Fettgewebe: Weißes & Braunes Fett (Folien 5–8)',
      lead: 'Kugelförmige Fettzellen besitzen eine große Fettvakuole, die den Zellkern ganz an den Zellrand drückt — und entgegen alter Annahmen sind sie hochgradig stoffwechselaktiv.',
      keyPoints: [
        {
          term: 'Stoffwechselaktiv: Östrogen, Leptin & Zytokine',
          detail:
            'Fettzellen bilden Östrogen, das Appetit-/Sättigungshormon Leptin (dauerhaft hohe Werte stören das Sättigungsgefühl) sowie entzündungsfördernde Zytokine.',
        },
        {
          term: 'Weißes Fett → Speicherfett (Depotfett)',
          detail:
            'Isoliert den Körper vor Wärmeverlust und dient als großer Energieträger. Sammelt es sich zwischen inneren Organen an (viszerales Fett), kann es die Durchblutung abdrücken.',
        },
        {
          term: 'Weißes Fett → Baufett (Niere & Augenhöhle)',
          detail:
            'Polstert Organe mechanisch ab: die Nierenkapsel verhindert ein Abknicken der Gefäße, Fett in der Augenhöhle hält die Augäpfel (Abbau bei extremen Nulldiäten → eingefallene Augen).',
        },
        {
          term: 'Braunes Fett → Wärmebildung (Abb. 4)',
          detail:
            'Erzeugt direkt Wärme (Thermogenese) und schützt als „Babyspeck“ Säuglinge vor Auskühlung; der Anteil sinkt mit zunehmendem Alter.',
        },
      ],
      examTip:
        'Speicherfett (isoliert & Energie) vs. Baufett (polstert z. B. Niere & Augenhöhle — wird erst bei extremer Unterernährung angegriffen) sauber trennen!',
    },
    {
      id: 'ct-sec-3',
      number: '03',
      title: 'Stützgewebe: Die 3 Knorpeltypen & der Gefäß-Merksatz (Folien 9–15)',
      lead: 'Chondrozyten enthalten viel Glykogen und teilen sich fast nur im Jugendalter — der Knorpel wirkt durch wasserbindende Grundsubstanz wie ein „Schwamm zwischen den Gelenken“.',
      keyPoints: [
        {
          term: 'Faserknorpel (Abb. 6–8)',
          detail:
            'Viele zugfeste Kollagenfasern gegen mechanische Druck- und Scherkräfte. Vorkommen: Innen- und Außenmeniskus im Knie sowie Bandscheiben zwischen den Wirbelkörpern.',
        },
        {
          term: 'Elastischer Knorpel (Abb. 8–11)',
          detail:
            'Dichtes Netz elastischer Fasern → kehrt nach Verformung sofort zurück. Vorkommen: Ohrmuschel (Schnipp-Test) und Kehlkopf inkl. Kehldeckel (schützt Luftröhre beim Schlucken).',
        },
        {
          term: 'Hyaliner Knorpel (Abb. 12–14)',
          detail:
            'Sowohl elastisch als auch druckfest; Fasern sind im Lichtmikroskop unsichtbar. Vorkommen: Gelenkflächen, Luftröhrenspangen, Nasenscheidewand und Rippenknorpel (verhindert Reiben beim Atmen).',
        },
        {
          term: 'VERY IMPORTANT TO KNOW (Folie 15)',
          detail:
            'Knorpel besitzen KEINE Blutgefäße! Versorgung läuft wie beim Schwamm über Diffusion (Auspressen bei Belastung, Vollsaugen bei Entlastung) → deshalb sehr schlechte Regeneration.',
        },
      ],
      examTip:
        'Prüfungs-Klassiker zu Folie 14 & 15: Hyaliner Knorpel hat Fasern, man sieht sie im Lichtmikroskop nur nicht — und KEINE Blutgefäße bedeutet Diffusion + schlechte Regeneration!',
    },
    {
      id: 'ct-sec-4',
      number: '04',
      title: 'Eigentliches Bindegewebe: Straff, Locker & Retikulär (Folien 16–23)',
      lead: 'Typische ortsständige Bindegewebszellen heißen Fibrozyten — je nach Faserverlauf entstehen extrem zugfeste Zugbänder, flexible Organpolster oder feine Lymph-Netze.',
      keyPoints: [
        {
          term: 'Straffes parallelfaseriges Bindegewebe (Abb. 15)',
          detail:
            'Alle Kollagenfaserbündel laufen parallel in einer Richtung → hält maximaler einachsiger Zugbelastung stand (typisch für Sehnen und Bänder).',
        },
        {
          term: 'Straffes geflechtartiges Bindegewebe (Abb. 16)',
          detail:
            'Kollagenfaserbündel verlaufen gekreuzt durcheinander in alle Richtungen → schützt Gelenkkapseln, Organkapseln, Lederhaut und Herzklappen vor multidirektionalem Zug.',
        },
        {
          term: 'Lockeres kollagenes Bindegewebe (Abb. 17)',
          detail:
            'Die häufigste Bindegewebsart! Bildet das Stroma der Organe, liegt unter Oberflächenepithelien (führt Gefäße & Nerven) und speichert dank Grundsubstanz viel Wasser (Wassermangel unter Haut → Zellulitis).',
        },
        {
          term: 'Retikuläres Bindegewebe (Abb. 18)',
          detail:
            'Bildet ein zartes dreidimensionales Fasernetz (Retikulum) als inneres Gerüst lymphatischer Organe: Lymphknoten, Mandeln, Milz und Knochenmark.',
        },
      ],
      examTip:
        'Aus der Thialer-Vorlesung merken: Herzklappen & Gelenkkapseln = straff geflechtartig; häufigste Art + Stroma + Zellulitis-Bezug = lockeres Bindegewebe; Mandeln/Milz/Lymphknoten = retikulär!',
    },
  ],
  flashcardDecks: [
    {
      level: 'easy',
      title: 'Level 1 · Bindegewebe Karteikarten',
      subtitle:
        'Grün · 35 Basis-Karteikarten (NotebookLM Leicht): Grundbegriffe, 4 Grundgewebe, Einteilung & schnelle Beispiele.',
      badgeLabel: 'Leicht',
      externalUrl: 'https://notebooklm.link.google/lokuLHkaEkcT',
      cards: [
        {
          id: 'ct-e1',
          front: 'Was ist die **Histologie**?',
          back: 'Die Lehre von den Geweben (mikroskopischer Gewebeaufbau).',
        },
        {
          id: 'ct-e2',
          front: 'Wie viele Grundgewebe gibt es im menschlichen Körper?',
          back: '**4 Grundgewebe**: Epithelgewebe, Binde- und Stützgewebe, Nervengewebe und Muskelgewebe.',
        },
        {
          id: 'ct-e3',
          front: 'In welche drei Hauptäste wird das Binde- und Stützgewebe auf Folie 3 eingeteilt?',
          back: '1. **Fettgewebe**, 2. **Stützgewebe**, 3. **Bindegewebe**.',
        },
        {
          id: 'ct-e4',
          front: 'Welche Zellen kennzeichnen das **Fettgewebe**?',
          back: 'Fettzellen (Adipozyten).',
        },
        {
          id: 'ct-e5',
          front: 'Welche zwei Gewebe gehören zum **Stützgewebe**?',
          back: 'Knochen und Knorpel.',
        },
        {
          id: 'ct-e6',
          front: 'Welche typischen Zellen gehören laut Folie 3 zum eigentlichen **Bindegewebe**?',
          back: 'Fibrinozyten.',
        },
        {
          id: 'ct-e7',
          front: 'Aus welchen zwei Hauptkomponenten besteht die **Interzellularsubstanz**?',
          back: 'Aus der **Grundsubstanz** und den **Fasern**.',
        },
        {
          id: 'ct-e8',
          front: 'Welche drei Stoffe bilden die **Grundsubstanz** (Folie 4)?',
          back: 'Wasser, Glykoproteine und Proteoglykane.',
        },
        {
          id: 'ct-e9',
          front: 'Welche drei Faserarten kommen in der Interzellularsubstanz vor?',
          back: 'Kollagenfasern, elastische Fasern und retikuläre Fasern.',
        },
        {
          id: 'ct-e10',
          front: 'Womit wird die Interzellularsubstanz auf Folie 4 (Abb. 1) bildlich verglichen?',
          back: 'Mit **Stahlbeton** (Beton = Grundsubstanz, Stahl = Fasern).',
        },
        {
          id: 'ct-e11',
          front: 'Welche zwei Hauptarten von Fettgewebe gibt es?',
          back: '**Weißes Fett** und **Braunes Fett**.',
        },
        {
          id: 'ct-e12',
          front: 'In welche zwei Formen teilt sich das **weiße Fett**?',
          back: '**Speicherfett** und **Baufett**.',
        },
        {
          id: 'ct-e13',
          front: 'Welche Aufgaben hat **Speicherfett** laut Folie 7?',
          back: 'Es **isoliert** und dient als **Energieträger**.',
        },
        {
          id: 'ct-e14',
          front: 'Welche Hauptaufgabe hat **Baufett** laut Folie 7?',
          back: 'Es **polstert** Organe mechanisch ab (z. B. rund um die Niere).',
        },
        {
          id: 'ct-e15',
          front: 'Welche Hauptaufgabe hat **braunes Fett** laut Folie 8?',
          back: '**Wärmebildung** (besonders wichtig bei Babys/Säuglingen).',
        },
        {
          id: 'ct-e16',
          front: 'Welcher bildliche Vergleich beschreibt **Knorpel** auf Folie 11?',
          back: '„Schwamm zwischen den Gelenken“.',
        },
        {
          id: 'ct-e17',
          front: 'Wie viele **Knorpeltypen** werden unterschieden?',
          back: '**3 Knorpeltypen**: Faserknorpel, elastischer Knorpel und hyaliner Knorpel.',
        },
        {
          id: 'ct-e18',
          front: 'Nenne zwei typische Fundorte für **Faserknorpel** (Folie 12).',
          back: 'Knie-**Meniskus** (Innen-/Außenmeniskus) und **Bandscheiben**.',
        },
        {
          id: 'ct-e19',
          front: 'Nenne zwei typische Fundorte für **elastischen Knorpel** (Folie 13).',
          back: '**Ohrmuschel** und **Kehlkopf**.',
        },
        {
          id: 'ct-e20',
          front: 'Nenne zwei typische Fundorte für **hyalinen Knorpel** (Folie 14).',
          back: '**Rippenknorpel**, **Nasenscheidewand** (und Gelenkflächen).',
        },
        {
          id: 'ct-e21',
          front: 'Besitzt Knorpelgewebe Blutgefäße?',
          back: '**Nein!** Knorpel haben **KEINE Blutgefäße**.',
        },
        {
          id: 'ct-e22',
          front: 'Welche Folge hat das Fehlen von Blutgefäßen im Knorpel (Folie 15)?',
          back: 'Sehr **schlechte Regeneration** nach Schäden oder Verschleiß.',
        },
        {
          id: 'ct-e23',
          front: 'In welche zwei Hauptgruppen gliedert sich das **Bindegewebe** auf Folie 16–21?',
          back: '**Kollagenes Bindegewebe** und **Retikuläres Bindegewebe**.',
        },
        {
          id: 'ct-e24',
          front: 'In welche zwei Formen wird das **kollagene Bindegewebe** unterteilt?',
          back: '**Straffes** und **lockeres** Bindegewebe.',
        },
        {
          id: 'ct-e25',
          front: 'Welche zwei Unterarten hat das **straffe Bindegewebe**?',
          back: '**Parallelfaseriges** (Abb. 15) und **geflechtartiges** (Abb. 16) Bindegewebe.',
        },
        {
          id: 'ct-e26',
          front: 'Wie verlaufen die Fasern beim **straffen parallelfaserigen Bindegewebe**?',
          back: 'Geordnet und **parallel** in einer Richtung (z. B. Sehnen und Bänder).',
        },
        {
          id: 'ct-e27',
          front: 'Wie verlaufen die Fasern beim **straffen geflechtartigen Bindegewebe**?',
          back: '**Gekreuzt und verflochten** in mehrere Richtungen.',
        },
        {
          id: 'ct-e28',
          front: 'Was ist typisch für das **lockere Bindegewebe** (Folie 20)?',
          back: 'Lockere Faseranordnung mit viel Raum und **Grundsubstanz** (z. B. zwischen Organen).',
        },
        {
          id: 'ct-e29',
          front: 'Was bildet das **retikuläre Bindegewebe** (Folie 22)?',
          back: 'Ein zartes, dreidimensionales **Fasernetz** (Retikulum).',
        },
        {
          id: 'ct-e30',
          front: 'Wie heißen die Knorpelzellen in ihrer kleinen Höhle auf Abb. 5 (Folie 10)?',
          back: '**Chondrozyten** in **Lakunen** (Knorpelhöhlen).',
        },
        {
          id: 'ct-e31',
          front: 'Welche drei Beispiele stehen auf Folie 23 unter **Binde- und Stützgewebe**?',
          back: 'Lockeres kollagenes Bindegewebe, Fettgewebe und Knochengewebe.',
        },
        {
          id: 'ct-e32',
          front: 'Welche Fasern dominieren im **Faserknorpel** (Abb. 8)?',
          back: 'Kräftige **Kollagenfasern**.',
        },
        {
          id: 'ct-e33',
          front: 'Welche Fasern dominieren im **elastischen Knorpel** (Abb. 11)?',
          back: '**Elastische Fasern**.',
        },
        {
          id: 'ct-e34',
          front: 'Wie beschreibt Abb. 14 die Matrix des **hyalinen Knorpels**?',
          back: '**Faserarme Grundsubstanz**.',
        },
        {
          id: 'ct-e35',
          front: 'Welches Organ dient auf Folie 7 (Abb. 3) als Beispiel für **Baufett**?',
          back: 'Die **Niere** (eingebettet in ihre schützende Fettkapsel).',
        },
      ],
    },
    {
      level: 'medium',
      title: 'Level 2 · Bindegewebe Karteikarten',
      subtitle:
        'Orange · 40 Prüfungs-Karteikarten (NotebookLM Mittel): Zusammenhänge, Histologie-Bilder & Unterscheidungen.',
      badgeLabel: 'Mittel',
      externalUrl: 'https://notebooklm.link.google/LfgmQ09unvaG',
      cards: [
        {
          id: 'ct-m1',
          front: 'Warum passt das Stahlbeton-Bild (Abb. 1) auf die **Interzellularsubstanz**?',
          back: 'Die Grundsubstanz wirkt wie Beton gegen Druck, während die Fasern wie Stahlstangen Zugkräfte aufnehmen.',
        },
        {
          id: 'ct-m2',
          front: 'Worin liegt der funktionelle Unterschied zwischen **Speicherfett** und **Baufett**?',
          back: 'Speicherfett dient als Kälteisolation und Energiereserve; Baufett polstert Organe mechanisch ab und bleibt lange erhalten.',
        },
        {
          id: 'ct-m3',
          front: 'Warum besitzen **Babys** deutlich mehr **braunes Fett** als Erwachsene?',
          back: 'Säuglinge können noch nicht effektiv muskulär zittern und erzeugen durch braunes Fett direkte Wärme (Thermogenese).',
        },
        {
          id: 'ct-m4',
          front: 'Was ist eine **Lacuna** (Knorpelhöhle) auf Abb. 5 (Folie 10)?',
          back: 'Der kleine Hohlraum innerhalb der Interzellularsubstanz, in dem die Knorpelzelle (Chondrozyt) eingebettet liegt.',
        },
        {
          id: 'ct-m5',
          front: 'Warum wird Knorpel auf Folie 11 als „**Schwamm zwischen den Gelenken**“ bezeichnet?',
          back: 'Er federt Druckstöße elastisch ab und saugt bei Entlastung Nährstoffe aus der Gelenkflüssigkeit auf.',
        },
        {
          id: 'ct-m6',
          front: 'Welche anatomischen Strukturen auf Folie 10 (Abb. 5) enthalten Knorpel?',
          back: 'Ohrmuschel, Nasenscheidewand, Kehlkopf, Rippen, Bandscheiben, Meniskus, Schambeinfuge und Gelenkflächen (z. B. Hüftkopf).',
        },
        {
          id: 'ct-m7',
          front: 'Warum besteht der **Meniskus** (Abb. 6) im Knie aus **Faserknorpel**?',
          back: 'Weil dort enorme Druck-, Reibungs- und Scherkräfte wirken, die nur dichte Kollagenfaserbündel im Knorpel auffangen.',
        },
        {
          id: 'ct-m8',
          front: 'Was zeigt Abb. 7 (Folie 12) an der Wirbelsäule?',
          back: 'Zwei Wirbelkörper mit der dazwischenliegenden **Bandscheibe** (Faserknorpel) vor **Rückenmark** und **Spinalnerv**.',
        },
        {
          id: 'ct-m9',
          front: 'Woran erkennt man **elastischen Knorpel** unter dem Mikroskop (Abb. 11)?',
          back: 'An den dunkel angefärbten, netzartig verzweigten **elastischen Fasern** rund um die hellen Knorpelzellen.',
        },
        {
          id: 'ct-m10',
          front: 'Woran erkennt man **hyalinen Knorpel** unter dem Mikroskop (Abb. 14)?',
          back: 'An der glatten, **faserarmen Grundsubstanz** und den gruppenweise (isogen) liegenden Knorpelzellen.',
        },
        {
          id: 'ct-m11',
          front: 'Wie werden Knorpel ohne eigene Blutgefäße überhaupt ernährt?',
          back: 'Durch **Diffusion** aus der Gelenkflüssigkeit (Synovia) bzw. aus der Knorpelhaut — unterstützt durch regelmäßige Bewegung.',
        },
        {
          id: 'ct-m12',
          front: 'Warum heilt ein verletzter Knorpel (z. B. Meniskusriss) viel schlechter als ein Knochenbruch?',
          back: 'Knochen sind stark durchblutet (Arterien); Knorpel haben **KEINE Blutgefäße**, wodurch Heilungszellen und Nährstoffe fehlen.',
        },
        {
          id: 'ct-m13',
          front: 'Was zeigt Abb. 15 (**Straffes parallelfaseriges Bindegewebe**) histologisch?',
          back: 'Eng aneinanderliegende, wellenförmig parallel verlaufende Kollagenfaserzüge mit länglichen, schmalen Zellkernen.',
        },
        {
          id: 'ct-m14',
          front: 'Für welche Körperstrukturen ist **straffes parallelfaseriges Bindegewebe** typisch?',
          back: 'Für **Sehnen** (Muskel–Knochen) und **Bänder** (Knochen–Knochen), da Zug nur in eine Richtung wirkt.',
        },
        {
          id: 'ct-m15',
          front: 'Was zeigt Abb. 16 (**Straffes geflechtartiges Bindegewebe**) histologisch?',
          back: 'Kräftige Kollagenfaserbündel, die in unterschiedlichen Winkeln angeschnitten sind und sich geflechtartig durchkreuzen.',
        },
        {
          id: 'ct-m16',
          front: 'Wo braucht der Körper **straffes geflechtartiges Bindegewebe** statt parallelfaserigem?',
          back: 'Dort, wo Zug aus vielen Richtungen auftritt (z. B. Lederhaut/Dermis, Organkapseln, Lederhaut des Auges).',
        },
        {
          id: 'ct-m17',
          front: 'Woran erkennst du **lockeres Bindegewebe** auf Abb. 17 (Folie 20)?',
          back: 'Viel heller Raum (Grundsubstanz) zwischen unregelmäßig verteilten dünnen Fasern und verstreuten Zellkernen.',
        },
        {
          id: 'ct-m18',
          front: 'Welche Aufgaben erfüllt das **lockere Bindegewebe** im Körper?',
          back: 'Es füllt Räume zwischen Organen/Muskeln, bettet Blutgefäße/Nerven ein und dient als Verschiebeschicht und Wasserspeicher.',
        },
        {
          id: 'ct-m19',
          front: 'Welche Organe werden vom **retikulären Bindegewebe** (Folie 22) gestützt?',
          back: 'Lymphatische und blutbildende Organe wie **Lymphknoten**, **Milz** und **rotes Knochenmark**.',
        },
        {
          id: 'ct-m20',
          front: 'Woran erinnert das Wort **„retikulär“** (Abb. 18)?',
          back: 'An *Reticulum* = **Netzchen**, weil die feinen Fasern ein zartes dreidimensionales Netzwerk bilden.',
        },
        {
          id: 'ct-m21',
          front: 'Welche 3 Epithel-Beispiele stehen oben auf Schlussfolie 23?',
          back: 'Einschichtiges Plattenepithel, einschichtiges hochprismatisches Flimmerepithel und unverhorntes mehrschichtiges Plattenepithel.',
        },
        {
          id: 'ct-m22',
          front: 'Welche 3 Muskelarten stehen auf Schlussfolie 23 unter **Muskelgewebe**?',
          back: 'Glatte Muskelfasern, quergestreifte Skelettmuskelfasern und quergestreifte Herzmuskelfasern.',
        },
        {
          id: 'ct-m23',
          front: 'Welcher Unterschied besteht zwischen **Chondrozyten** und **Fibrinozyten**?',
          back: 'Chondrozyten sind reife Knorpelzellen (Stützgewebe); Fibrinozyten sind reife Bindegewebszellen (eigentliches Bindegewebe).',
        },
        {
          id: 'ct-m24',
          front: 'Warum bindet die **Grundsubstanz** (Folie 4) so viel Wasser?',
          back: 'Durch **Proteoglykane** und **Glykoproteine**, die wie winzige molekulare Schwämme Wasser festhalten.',
        },
        {
          id: 'ct-m25',
          front: 'Welche drei Faserarten decken zusammen Druck-, Zug- und Stützaufgaben ab?',
          back: '**Kollagenfasern** (Zugfestigkeit), **elastische Fasern** (Dehnbarkeit) und **retikuläre Fasern** (zarte Netze).',
        },
        {
          id: 'ct-m26',
          front: 'Was verbindet die **Schambeinfuge** (*Pubic symphysis* auf Abb. 5)?',
          back: 'Beide Schambeinknochen des Beckens durch Faserknorpel.',
        },
        {
          id: 'ct-m27',
          front: 'Warum ist die Kombination aus **Hüftkopf-Knorpel** und Gelenkspalt auf Abb. 5 wichtig?',
          back: 'Hyaliner Gelenkknorpel sorgt für extrem reibungsarmes Gleiten und dämpft Belastungsspitzen.',
        },
        {
          id: 'ct-m28',
          front: 'Welche Rippen sind auf Folie 14 (Abb. 12) über **hyalinen Knorpel** mit dem Brustbein verbunden?',
          back: 'Die vorderen **Rippenknorpel** (1–10 verbinden direkt oder über den Rippenbogen mit dem Sternum).',
        },
        {
          id: 'ct-m29',
          front: 'Warum biegt sich die **Ohrmuschel** zurück, wenn man sie knickt?',
          back: 'Sie besteht aus **elastischem Knorpel** (Folie 13), dessen elastische Fasern in die Ausgangsform zurückfedern.',
        },
        {
          id: 'ct-m30',
          front: 'Was droht laut Abb. 7 (Folie 12), wenn eine **Bandscheibe** (Faserknorpel) stark verformt wird?',
          back: 'Sie kann gegen das dahinterliegende **Rückenmark** oder den **Spinalnerv** drücken (Bandscheibenvorfall).',
        },
        {
          id: 'ct-m31',
          front: 'Welche gemeinsame Vorstufe produzieren alle drei Arten von **Fibrinozyten/Fibroblasten**?',
          back: 'Die **Interzellularsubstanz** (Grundsubstanz + Fasern).',
        },
        {
          id: 'ct-m32',
          front: 'Was unterscheidet **Fettgewebe** (Folie 6) von **lockerem Bindegewebe** (Folie 20)?',
          back: 'Im Fettgewebe dominieren dicht gepackte, fettspeichernde Zellen mit kaum sichtbarer Grundsubstanz.',
        },
        {
          id: 'ct-m33',
          front: 'Welche Farbe haben Kollagenfasern typischerweise in der gezeigten HE-Färbung (Abb. 15–17)?',
          back: 'Kräftig rosa bis rötlich (eosinophil), während die Zellkerne dunkelviolett erscheinen.',
        },
        {
          id: 'ct-m34',
          front: 'Warum bleibt **hyaliner Knorpel** im Mikroskop (Abb. 14) weitgehend glatt/homogen?',
          back: 'Die feinen Kollagenfasern sind optisch maskiert, daher wirkt die Matrix als „faserarme Grundsubstanz“.',
        },
        {
          id: 'ct-m35',
          front: 'Welche Aussage beschreibt die Einteilung des Bindegewebes auf Folie 21 komplett?',
          back: 'Kollagenes Bindegewebe (straff [parallelfaserig & geflechtartig] + locker) sowie Retikuläres Bindegewebe.',
        },
        {
          id: 'ct-m36',
          front: 'Wo liegt auf Abb. 10 (Folie 13) neben dem Kehlkopf die **Luftröhre**?',
          back: 'Direkt unterhalb des **Kehlkopfs** (Trachea, mit hyalinen Knorpelspangen; Kehldeckel = elastischer Knorpel).',
        },
        {
          id: 'ct-m37',
          front: 'Welcher Unterschied besteht beim Knorpel zwischen **Ohrmuschel** und **Nasenscheidewand**?',
          back: 'Ohrmuschel = **elastischer Knorpel** (Folie 13); Nasenscheidewand = **hyaliner Knorpel** (Folie 14).',
        },
        {
          id: 'ct-m38',
          front: 'Warum ist im Binde- und Stützgewebe im Gegensatz zum Epithelgewebe so viel **Raum zwischen den Zellen**?',
          back: 'Weil die Zellen viel **Interzellularsubstanz** nach außen abgeben, welche die eigentliche mechanische Funktion trägt.',
        },
        {
          id: 'ct-m39',
          front: 'Wie heißt das vierte Grundgewebe auf Schlussfolie 23 ganz unten?',
          back: '**Nervengewebe** (dargestellt als Nervenzelle mit Fortsätzen).',
        },
        {
          id: 'ct-m40',
          front: 'Welche gemeinsame Regel gilt für alle 3 Knorpelarten (Folie 15)?',
          back: 'Keine der drei Knorpelarten besitzt eigene **Blutgefäße**, daher heilt jede Art nach Schäden nur schlecht.',
        },
      ],
    },
    {
      level: 'hard',
      title: 'Level 3 · Bindegewebe Karteikarten',
      subtitle:
        'Rot · 45 Profi-Karteikarten (NotebookLM Schwer): Detailfragen zu Matrix-Chemie, Histologie & Differenzialdiagnose.',
      badgeLabel: 'Schwer',
      externalUrl: 'https://notebooklm.link.google/VD7ZJrKyWRuF',
      cards: [
        {
          id: 'ct-h1',
          front: 'Wie lautet die exakte chemische Zusammensetzung der **Grundsubstanz** auf Folie 4?',
          back: 'Wasser, Glykoproteine und Proteoglykane.',
        },
        {
          id: 'ct-h2',
          front: 'Welche funktionelle Rolle spielen **Proteoglykane** innerhalb der Grundsubstanz?',
          back: 'Sie binden große Mengen Wasser zu einem druckelastischen Gel und ermöglichen die Diffusion von Nährstoffen.',
        },
        {
          id: 'ct-h3',
          front: 'Welcher Strukturunterschied besteht zwischen **Epithelgewebe** und **Bindegewebe** (Folie 23)?',
          back: 'Epithelgewebe besteht aus lückenlos aneinanderliegenden Zellverbänden ohne nennenswerten Extrazellularraum; Bindegewebe ist zellärmer mit reichlich Interzellularsubstanz.',
        },
        {
          id: 'ct-h4',
          front: 'Ordne alle 3 Äste von Folie 3 exakt ihren charakteristischen Zellen bzw. Geweben zu.',
          back: 'Fettgewebe → **Fettzellen**; Stützgewebe → **Knochen & Knorpel**; Bindegewebe → **Fibrinozyten**.',
        },
        {
          id: 'ct-h5',
          front: 'Warum überlebt ein Organismus eine moderate Abmagerung ohne Organabsenkung?',
          back: 'Zuerst wird **Speicherfett** abgebaut; das **Baufett** (z. B. Nierenkapsel Abb. 3, Augenhöhle) wird erst bei extremer Auszehrung angegriffen.',
        },
        {
          id: 'ct-h6',
          front: 'Auf welchem physiologischen Prinzip beruht die **Wärmebildung** im braunen Fett (Folie 8)?',
          back: 'Entkopplung der Atmungskette in zahlreichen Mitochondrien → Energie wird direkt als Wärme statt als ATP freigesetzt.',
        },
        {
          id: 'ct-h7',
          front: 'Welche drei anatomischen Begriffe sind im Detailausschnitt von Abb. 5 (Folie 10) beschriftet?',
          back: '*Chondrocyte* (Knorpelzelle), *Lacuna* (Knorpelhöhle) und *Extracellular substance* (Interzellularsubstanz).',
        },
        {
          id: 'ct-h8',
          front: 'Nenne alle 8 Knorpel-Lokalisationen, die im Schaubild Abb. 5 (Folie 10) eingezeichnet sind.',
          back: 'Ohrmuschel (Pinna), Nasenscheidewand (Nasal septum), Kehlkopf (Larynx), Rippen (Ribs), Bandscheiben (Intervertebral discs), Meniskus, Hüftkopf (Femoral head) und Schambeinfuge (Pubic symphysis).',
        },
        {
          id: 'ct-h9',
          front: 'Wie lassen sich **Faserknorpel** (Abb. 8), **elastischer Knorpel** (Abb. 11) und **hyaliner Knorpel** (Abb. 14) histologisch sicher unterscheiden?',
          back: 'Faserknorpel: dicke Kollagenfaserbündel; Elastischer Knorpel: dunkles Netz elastischer Fasern; Hyaliner Knorpel: glatte, faserarme Grundsubstanz mit Chondrozyten-Gruppen.',
        },
        {
          id: 'ct-h10',
          front: 'Welche mechanische Kombination muss der **Faserknorpel** in Bandscheibe und Meniskus aushalten?',
          back: 'Gleichzeitige hohe axiale **Druckbelastung** und starke **Zug- bzw. Scherkräfte**.',
        },
        {
          id: 'ct-h11',
          front: 'Warum hat **elastischer Knorpel** neben Druckfestigkeit eine hohe **Biegeelastizität**?',
          back: 'Durch das enge Geflecht aus **elastischen Fasern** (Abb. 11), das Verformungen verlustfrei zurückfedert.',
        },
        {
          id: 'ct-h12',
          front: 'Warum erscheinen bei **hyalinem Knorpel** (Abb. 14) im Lichtmikroskop kaum Fasern sichtbar?',
          back: 'Die dünnen Kollagenfibrillen haben nahezu denselben Lichtbrechungsindex wie die Grundsubstanz („faserarme Grundsubstanz“).',
        },
        {
          id: 'ct-h13',
          front: 'Welche Gefahr besteht bei ruhiggestellten Gelenken wegen Folie 15 („KEINE Blutgefäße“)?',
          back: 'Ohne wechselnde Be- und Entlastung („Schwamm-Effekt“) sinkt die Nährstoffdiffusion in den Knorpel → Knorpelschaden/Arthrose.',
        },
        {
          id: 'ct-h14',
          front: 'Worin liegt der Bau- und Funktionsunterschied zwischen **Abb. 15** und **Abb. 16** (Folien 17–18)?',
          back: 'Abb. 15 (parallelfaserig): unidirektionale Zugfestigkeit (Sehnen/Bänder). Abb. 16 (geflechtartig): multidirektionale Zugfestigkeit (Organkapseln, Lederhaut).',
        },
        {
          id: 'ct-h15',
          front: 'Welche Zellen produzieren die Kollagenbündel im straffen und lockeren Bindegewebe?',
          back: 'Aktive Fibroblasten, die im reifen Ruhezustand als **Fibrinozyten** (Fibrozyten) im Gewebe liegen.',
        },
        {
          id: 'ct-h16',
          front: 'Warum spielt **lockeres Bindegewebe** (Abb. 17) eine wichtige Rolle für das Immunsystem?',
          back: 'In der wasserreichen, offenen Grundsubstanz können Abwehrzellen leicht wandern und Entzündungsreaktionen bekämpfen.',
        },
        {
          id: 'ct-h17',
          front: 'Wie funktioniert das **retikuläre Bindegewebe** (Abb. 18) im Zusammenspiel mit Lymphozyten?',
          back: 'Retikulumzellen bilden ein schwammartiges Gerüst aus retikulären Fasern, in dessen Maschen Immun- und Blutzellen reifen.',
        },
        {
          id: 'ct-h18',
          front: 'Vergleiche die Faseranordnung von **retikulärem Bindegewebe** und **lockerem kollagenem Bindegewebe**.',
          back: 'Retikuläres Bindegewebe bildet ein regelmäßig verknüpftes feines Netzgerüst; lockeres Bindegewebe enthält unregelmäßig verteilte Kollagen- und elastische Fasern mit viel Grundsubstanz.',
        },
        {
          id: 'ct-h19',
          front: 'Welche Strukturen auf Abb. 7 (Folie 12) liegen direkt dorsal (rückwärts) hinter der Bandscheibe?',
          back: 'Das **Rückenmark** und die austretenden **Spinalnerven**.',
        },
        {
          id: 'ct-h20',
          front: 'Welcher Knorpeltyp überzieht Gelenkflächen eines Röhrenknochens und warum gerade dieser?',
          back: '**Hyaliner Knorpel** (Folie 14) – seine faserarme, spiegelglatte Oberfläche minimiert die Reibung im Gelenk.',
        },
        {
          id: 'ct-h21',
          front: 'Welche Quelle ist auf den Folien 13 und 14 für die Histologie-Zeichnungen (Abb. 11 & 14) zitiert?',
          back: 'Menche (2003), *Pflege Heute*, S. 63.',
        },
        {
          id: 'ct-h22',
          front: 'Welchen zwei Unterkategorien gehört das **Fettgewebe** der Niere (Abb. 3) an?',
          back: 'Übergeordnet dem **weißen Fett** und dort speziell dem **Baufett**.',
        },
        {
          id: 'ct-h23',
          front: 'Warum bezeichnet man **Faserknorpel** (Abb. 8) als Mischform zwischen straffem Bindegewebe und hyalinem Knorpel?',
          back: 'Er kombiniert typische Knorpelzellen in Lakunen mit extrem dicht gepackten Kollagenfaserbündeln.',
        },
        {
          id: 'ct-h24',
          front: 'Was passiert mit der Elastizität des **Rippenknorpels** beim Einatmen (Abb. 12)?',
          back: 'Der hyaline Rippenknorpel tordiert leicht elastisch, sodass sich der Brustkorb beim Atmen heben und weiten kann.',
        },
        {
          id: 'ct-h25',
          front: 'Welche 3 Arten von **Muskelgewebe** zeigt die vergleichende Schlussfolie 23?',
          back: 'Glatte Muskelfasern (spindelförmig), quergestreifte Skelettmuskelfasern (unverzweigt) und quergestreifte Herzmuskelfasern (verzweigt).',
        },
        {
          id: 'ct-h26',
          front: 'Welche 3 Formen von **Binde- und Stützgewebe** sind auf Folie 23 bildlich dargestellt?',
          back: 'Lockeres kollagenes Bindegewebe, Fettgewebe und Knochengewebe (Osteon-Querschnitt).',
        },
        {
          id: 'ct-h27',
          front: 'Nenne alle drei Faserarten von Folie 4 und gib je ein typisches Gewebebeispiel an.',
          back: '**Kollagen** → straffes Bindegewebe/Faserknorpel; **Elastisch** → elastischer Knorpel; **Retikulär** → retikuläres Bindegewebe.',
        },
        {
          id: 'ct-h28',
          front: 'Warum heißt die äußere Umhüllung um viele Knorpelarten (außer Gelenkflächen) *Perichondrium*?',
          back: 'Es ist eine bindegewebige Knorpelhaut mit Blutgefäßen, von der aus Nährstoffe per Diffusion in den gefäßfreien Knorpel gelangen.',
        },
        {
          id: 'ct-h29',
          front: 'Welche Richtungseigenschaft fehlt dem **lockeren Bindegewebe** gegenüber dem **straffen parallelfaserigen**?',
          back: 'Die strenge Ausrichtung auf eine Hauptzugrichtung – lockeres Bindegewebe ist allseitig verschiebbar, aber nicht hoch zugfest.',
        },
        {
          id: 'ct-h30',
          front: 'Welche Zelle gehört zum **Nervengewebe** auf Folie 23?',
          back: 'Eine **Nervenzelle mit Fortsätzen** (Dendriten und langes Axon).',
        },
        {
          id: 'ct-h31',
          front: 'Warum hat **Faserknorpel** (Abb. 8) weniger freie Grundsubstanz als hyaliner Knorpel (Abb. 14)?',
          back: 'Weil der Zwischenraum fast vollständig von dichten Bündeln aus Kollagenfasern ausgefüllt wird.',
        },
        {
          id: 'ct-h32',
          front: 'Wo liegt die **Nasenscheidewand** (Abb. 13) im Bezug auf die Knorpeltypen?',
          back: 'Im vorderen Teil besteht sie aus **hyalinem Knorpel** (formgebend und glatt für die Atemluft).',
        },
        {
          id: 'ct-h33',
          front: 'Warum zählt **Fettgewebe** histologisch zur Familie des Binde- und Stützgewebes?',
          back: 'Weil es sich aus demselben embryonalen Grundgewebe (Mesenchym) entwickelt und von Bindegewebsfasern durchzogen ist.',
        },
        {
          id: 'ct-h34',
          front: 'Was passiert bei einem **Meniskusriss** im Knie (Abb. 6) aufgrund von Folie 15?',
          back: 'Nur die äußerste Randzone hat minimalen Gefäßanschluss; im gefäßfreien inneren Faserknorpel heilt der Riss kaum spontan.',
        },
        {
          id: 'ct-h35',
          front: 'Wie lassen sich **Außen-** und **Innenmeniskus** (Abb. 6) anatomisch beschreiben?',
          back: 'Zwei halbmondförmige Faserknorpel-Scheiben im Kniegelenk, die Oberschenkel- und Schienbeinkondylen passgenau ausgleichen.',
        },
        {
          id: 'ct-h36',
          front: 'Welche zwei Fachbegriffe für den Kehlkopf/Atemweg zeigt Abb. 10 (Folie 13)?',
          back: '**Kehlkopf** (Larynx) und **Luftröhre** (Trachea).',
        },
        {
          id: 'ct-h37',
          front: 'Welche Eigenschaft teilen **Flimmerepithel** und **Plattenepithel** auf Folie 23?',
          back: 'Beide gehören zum **Epithelgewebe**, das innere und äußere Körperoberflächen lückenlos bedeckt.',
        },
        {
          id: 'ct-h38',
          front: 'Welche Rolle spielt **Wasser** innerhalb der Grundsubstanz (Folie 4)?',
          back: 'Es bildet das Transportmedium für Nährstoffe/Abfallprodukte und sorgt gemeinsam mit Proteoglykanen für Turgor/Druckelastizität.',
        },
        {
          id: 'ct-h39',
          front: 'Welcher Unterschied besteht beim straffen Bindegewebe zwischen **Sehnen** und **Organkapseln**?',
          back: 'Sehnen sind **parallelfaserig** (Zug in 1 Achse), Organkapseln/Lederhaut sind **geflechtartig** (Zug in alle Richtungen).',
        },
        {
          id: 'ct-h40',
          front: 'Warum werden die Zellen im **hyalinen Knorpel** (Abb. 14) häufig als Pärchen oder Vierergruppen sichtbar?',
          back: 'Sie entstehen durch Zellteilung einer Ursprungszelle innerhalb derselben Knorpelhöhle („isogene Gruppen“).',
        },
        {
          id: 'ct-h41',
          front: 'Wie unterscheidet sich **Knochengewebe** (auf Folie 23 rechts) vom **Knorpelgewebe** hinsichtlich Durchblutung?',
          back: 'Knochengewebe besitzt eigene Blutgefäße und regeneriert gut; Knorpelgewebe besitzt **keine Blutgefäße** und regeneriert schlecht.',
        },
        {
          id: 'ct-h42',
          front: 'Warum gehört **straffes** und **lockeres Bindegewebe** beides zum „Kollagenen Bindegewebe“ (Folie 16/19)?',
          back: 'Weil bei beiden Varianten **Kollagenfasern** die dominante Faserstruktur bilden – einmal dicht gepackt, einmal locker.',
        },
        {
          id: 'ct-h43',
          front: 'Was ist der Unterschied zwischen **Fibroblast** und **Fibrinozyt** (Folie 3)?',
          back: 'Der Fibroblast ist die aktive, faserbildende Form; der Fibrinozyt (Fibrozyt) ist die ruhende Bindegewebszelle.',
        },
        {
          id: 'ct-h44',
          front: 'Welche zwei Hauptfunktionen vereint **weißes Fett** laut Folie 7 in Summe?',
          back: 'Energiespeicherung & Wärmeisolation (**Speicherfett**) sowie mechanische Polsterung (**Baufett**).',
        },
        {
          id: 'ct-h45',
          front: 'Wie sieht dein 4-Wort-Prüfungscheck zu Folie 15 aus?',
          back: '**Keine Blutgefäße → schlechte Regeneration**.',
        },
      ],
    },
  ],
  practiceTests: [
    VARIANT_A,
    VARIANT_B,
    createRandomizedVariantFromPool([VARIANT_A, VARIANT_B], 1),
  ],
  sourceNote:
    'Erstellt 1:1 aus allen 23 PowerPoint-Folien („Histologie – Binde-, Fett- und Stützgewebe“) sowie den 4 NotebookLM-Sets.',
};
