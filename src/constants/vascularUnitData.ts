import type {
  DiagramLabelTask,
  FlashcardDeck,
  LearningUnitContent,
  MindmapNode,
  OpenQuestion,
  PracticeTestVariant,
  SlideItem,
  SummarySection,
} from '../types';
import { createRandomizedVariantFromPool } from '../utils/practiceVariantGenerator';

export const VASCULAR_SLIDES: SlideItem[] = [
  {
    id: 'vs-slide-01',
    slideNumber: 1,
    title: 'Folie 1 · Gefäßsystem: Lungen- & Körperkreislauf',
    imageUrl: '/assets/aistudio/0d8e000ee9d328d102517285713ec8db-0_32f3588a.png',
    audioStartSec: 0,
    takeaways: [
      'Lungenkreislauf (= kleiner Kreislauf): Rechte Kammer → Lungenarterie (A. pulmonalis, O₂-arm) → Kapillargebiet der Lunge → Lungenvene (V. pulmonalis, O₂-reich) → linker Vorhof.',
      'Körperkreislauf (= großer Kreislauf): Linke Kammer → Aorta → Kapillargebiet der oberen & unteren Körperhälfte → obere Hohlvene (V. cava superior) & untere Hohlvene (V. cava inferior) → rechter Vorhof.',
      'Wichtige Prüfungsfalle: Arterien führen immer vom Herzen WEG, Venen immer ZUM Herzen HIN — unabhängig vom Sauerstoffgehalt!',
    ],
  },
  {
    id: 'vs-slide-02',
    slideNumber: 2,
    title: 'Folie 2 · Blutgefäße: Bauprinzip, Pfortader & Anastomosen',
    imageUrl: '/assets/aistudio/0d8e000ee9d328d102517285713ec8db-1_624ba368.png',
    audioStartSec: 285,
    takeaways: [
      'Generelles Bauprinzip: Blut fließt über Arteriolen durch genau 1 Kapillargebiet in Venolen.',
      'Pfortadersystem (2 Kapillargebiete hintereinander): Venöses Blut aus dem ersten Kapillarbett (z. B. Darm) zieht über eine Pfortader in ein zweites Kapillargebiet (z. B. Leber).',
      'Anastomosen sind natürliche Querverbindungen: arteriovenöse Anastomose (Kurzschluss unter Umgehung des Kapillarbetts), arterielle Anastomose und venöse Anastomose (Sicherung der Durchblutung bei Ausfall).',
    ],
  },
  {
    id: 'vs-slide-03',
    slideNumber: 3,
    title: 'Folie 3 · Feinbau: Arterie vs. Vene (3 Wandschichten)',
    imageUrl: '/assets/aistudio/0d8e000ee9d328d102517285713ec8db-2_83de3bd2.png',
    audioStartSec: 580,
    takeaways: [
      'Drei gemeinsame Wandschichten von innen nach außen: Tunica interna (Intima), Tunica media (Media) und Tunica externa (Adventitia).',
      'Tunica interna (Intima): Endothel, lockeres Bindegewebe und Lamina elastica interna — in Venen bildet sie zusätzlich die Venenklappen.',
      'Tunica media: Bei Arterien sehr dick (glatte Muskulatur & elastische Fasern für hohen Blutdruck), bei Venen deutlich dünner; Tunica externa verankert das Gefäß im Gewebe.',
    ],
  },
  {
    id: 'vs-slide-04',
    slideNumber: 4,
    title: 'Folie 4 · Feinbau: Arterie & Windkesselfunktion',
    imageUrl: '/assets/aistudio/0d8e000ee9d328d102517285713ec8db-3_6b836e5e.png',
    audioStartSec: 870,
    takeaways: [
      'Herznahe elastische Arterien (z. B. Aorta) speichern während der Systole durch elastische Dehnung einen Teil des Schlagvolumens (Windkesselfunktion).',
      'In der Diastole schließt die Aortenklappe und die gedehnte Arterienwand zieht sich elastisch zusammen → das Blut fließt gleichmäßig und kontinuierlich weiter.',
      'Integrierte Windkessel-Animation auf dieser Plattform direkt im Video-Tab abrufbar.',
    ],
  },
  {
    id: 'vs-slide-05',
    slideNumber: 5,
    title: 'Folie 5 · Feinbau: Vene, Venenklappen & Muskelpumpe',
    imageUrl: '/assets/aistudio/0d8e000ee9d328d102517285713ec8db-4_502725be.png',
    audioStartSec: 1160,
    takeaways: [
      'Schritt 1 (vor Muskelkontraktion): Blut strömt passiv von unten in das Venensegment ein.',
      'Schritt 2 (Muskelkontraktion): Skelettmuskel komprimiert die Vene → Druck steigt → obere Klappe öffnet, untere schließt → Blut fließt Richtung Herz.',
      'Schritt 3 (nach Muskelentspannung): Obere Klappe schließt (verhindert Rückfluss), untere Klappe öffnet → Segment füllt sich erneut mit Blut.',
    ],
  },
  {
    id: 'vs-slide-06',
    slideNumber: 6,
    title: 'Folie 6 · Venenklappen: Gesund vs. Insuffizienz vs. Varikosis',
    imageUrl: '/assets/aistudio/0d8e000ee9d328d102517285713ec8db-5_a71da459.png',
    audioStartSec: 1455,
    takeaways: [
      'Gesunde Venenklappen schließen bei Muskelentspannung absolut dicht ab und lassen Blut ausschließlich herzwärts strömen.',
      'Klappeninsuffizienz: Durch sinkende Wandspannung (↓) schließen die Klappensegel nicht mehr vollständig → venöser Rückfluss (Reflux).',
      'Schwere Varikosis (Krampfadern): Stark erweiterte, geschlängelte Venenwand mit funktionslosen Klappen und ausgeprägtem Rückstau in den Beinvenen.',
    ],
  },
  {
    id: 'vs-slide-07',
    slideNumber: 7,
    title: 'Folie 7 · Feinbau: Kapillarbett, Endothel & Perizyt',
    imageUrl: '/assets/aistudio/0d8e000ee9d328d102517285713ec8db-6_362b67c2.png',
    audioStartSec: 1745,
    takeaways: [
      'Blutstrom-Richtung im Mikrogefäßnetz: Arteriole (O₂-reich) → Kapillaren (Stoff- und Gasaustausch) → Venole (O₂-arm).',
      'Glatte Gefäßmuskelzellen umgeben Arteriolen und steuern als „Widerstandsgefäße“ den Blutdruck und die Durchblutung des Kapillarbetts.',
      'Endothelzellen kleiden das Lumen als dünne Einzelschicht aus; Perizyten sitzen außen auf den Kapillaren, stabilisieren sie und regulieren die Permeabilität.',
    ],
  },
  {
    id: 'vs-slide-08',
    slideNumber: 8,
    title: 'Folie 8 · Feinbau: Die 3 Kapillartypen (A, B, C)',
    imageUrl: '/assets/aistudio/0d8e000ee9d328d102517285713ec8db-7_41ca70e8.png',
    audioStartSec: 2040,
    takeaways: [
      'A · Kontinuierlicher Typ: Geschlossene Endothelzellschicht (tight & adherens junctions), enger Interzellularspalt und durchgehende Basalmembran (z. B. Muskel, Gehirn).',
      'B · Fenestrierter Typ: Durchgehende Basalmembran, aber Endothel mit großen Poren (Fenestrae) für hohen Flüssigkeitsaustausch (z. B. Niere, Darm, endokrine Drüsen).',
      'C · Diskontinuierlicher Typ (Sinusoide): Lückenhafte Basalmembran plus große inter- und intrazelluläre Lücken (z. B. Leber, Milz, Knochenmark).',
    ],
  },
  {
    id: 'vs-slide-09',
    slideNumber: 9,
    title: 'Folie 9 · Versorgung der Gefäßwand: Vasa Vasorum',
    imageUrl: '/assets/aistudio/0d8e000ee9d328d102517285713ec8db-8_e4edb870.png',
    audioStartSec: 2325,
    takeaways: [
      'Vasa vasorum („Gefäße der Gefäße“): Eigenes feines Kapillar- und Gefäßnetz zur Ernährung der dicken Wand großer Arterien und Venen.',
      'Vasa Vasorum Interna (VVI) entspringen direkt aus dem Arterienlumen und versorgen innere/mittlere Wandschichten.',
      'Vasa Vasorum Externa (VVE) treten von außen in Tunica externa und äußere Media ein; Venous Vasa Vasorum (VVV) leiten das Blut in eine begleitende Vene ab.',
    ],
  },
];

export const VASCULAR_MINDMAP: MindmapNode = {
  id: 'v-root',
  title: 'Gefäßsystem & Blutgefäße',
  summary:
    'Komplette Übersicht aller 9 Unterrichtsfolien: Kreisläufe, Gefäßschaltungen, Wandaufbau, Windkesselfunktion, Muskelpumpe, Kapillartypen und Vasa vasorum.',
  children: [
    {
      id: 'v-kreislauf',
      title: '1. Kreisläufe & Gefäßschaltungen',
      summary:
        'Unterscheidung von Lungen- und Körperkreislauf sowie besondere Gefäßverbindungen (Folien 1–2).',
      children: [
        {
          id: 'v-klein',
          title: 'Lungenkreislauf (kleiner Kreislauf)',
          summary:
            'Rechte Herzkammer → A. pulmonalis (O₂-arm!) → Lungenkapillaren (Gasaustausch) → Vv. pulmonales (O₂-reich!) → linker Vorhof.',
        },
        {
          id: 'v-gross',
          title: 'Körperkreislauf (großer Kreislauf)',
          summary:
            'Linke Herzkammer → Aorta → Kapillargebiete der oberen & unteren Körperhälfte → V. cava superior & inferior → rechter Vorhof.',
        },
        {
          id: 'v-pfortader',
          title: 'Pfortadersystem & Anastomosen',
          summary:
            'Generelles Bauprinzip: 1 Kapillargebiet. Pfortadersystem: 2 Kapillargebiete in Serie (z. B. Darm → Leber). Anastomosen: arteriovenöse, arterielle & venöse Querverbindungen.',
        },
      ],
    },
    {
      id: 'v-wandbau',
      title: '2. Feinbau der 3 Wandschichten',
      summary:
        'Gemeinsamer Dreischichten-Aufbau von Arterien und Venen mit typischen Anpassungen an Druck und Fluss (Folie 3).',
      children: [
        {
          id: 'v-intima',
          title: 'Tunica interna (Intima)',
          summary:
            'Innerste Schicht aus Endothel, lockerem Bindegewebe und Lamina elastica interna. In Venen bildet sie Falten als Venenklappen.',
        },
        {
          id: 'v-media',
          title: 'Tunica media (Media)',
          summary:
            'Mittelschicht aus glatter Muskulatur und elastischen Fasern: bei Arterien sehr dick und druckresistent, bei Venen deutlich dünner.',
        },
        {
          id: 'v-externa',
          title: 'Tunica externa (Adventitia)',
          summary:
            'Äußere Bindegewebsschicht zur Verankerung des Gefäßes im Umgebungsgewebe; führt bei großen Gefäßen Nerven und Vasa vasorum.',
        },
      ],
    },
    {
      id: 'v-arterie-windkessel',
      title: '3. Arterien & Windkesselfunktion',
      summary:
        'Wie herznahe elastische Arterien den stoßweisen Auswurf des Herzens in einen gleichmäßigen Blutstrom umwandeln (Folie 4).',
      children: [
        {
          id: 'v-systole',
          title: 'Systole (Auswurf & Speicherung)',
          summary:
            'Das Herz pumpt Blut unter hohem Druck in die Aorta; die elastischen Fasern der Tunica media dehnen sich und speichern Druckenergie.',
        },
        {
          id: 'v-diastole',
          title: 'Diastole (Rückstellung & Kontinuität)',
          summary:
            'Die Aortenklappe schließt; die gedehnte Arterienwand zieht sich elastisch zusammen und hält den peripheren Blutfluss kontinuierlich aufrecht.',
        },
      ],
    },
    {
      id: 'v-vene-pumpe',
      title: '4. Venen, Muskelpumpe & Pathologie',
      summary:
        'Rücktransport zum Herzen gegen die Schwerkraft und Folgen schwacher Klappen oder Venenwände (Folien 5–6).',
      children: [
        {
          id: 'v-muskelpumpe',
          title: '3 Phasen der Muskelpumpe',
          summary:
            '1) Bluteinstrom vor Kontraktion → 2) Muskelkontraktion drückt Blut hoch (obere Klappe auf, untere zu) → 3) Entspannung: obere Klappe schließt, untere öffnet zum Nachfüllen.',
        },
        {
          id: 'v-varikosis',
          title: 'Klappeninsuffizienz & Varikosis',
          summary:
            'Nimmt die Wandspannung ab (↓), schließen die Klappen nicht mehr dicht → Rückfluss (Reflux). Erweiterte, geschlängelte Venen nennt man schwere Varikosis (Krampfadern).',
        },
      ],
    },
    {
      id: 'v-kapillaren-vasa',
      title: '5. Kapillartypen & Vasa Vasorum',
      summary:
        'Ort des Stoffaustauschs im Kapillarbett (Arteriole → Venole) und Eigenversorgung dicker Gefäßwände (Folien 7–9).',
      children: [
        {
          id: 'v-mikro',
          title: 'Kapillarbett & Zelltypen',
          summary:
            'Blutstrom von Arteriole über Kapillaren zur Venole. Beteiligte Zellen: Glatte Gefäßmuskelzelle (Tonus), Endothelzelle (Auskleidung) & Perizyt (Stabilisierung).',
        },
        {
          id: 'v-kap-abc',
          title: '3 Kapillartypen (A, B, C)',
          summary:
            'A) Kontinuierlich (geschlossenes Endothel & Basalmembran), B) Fenestriert (Poren/Fenestrae + intakte Basalmembran), C) Diskontinuierlich (lückenhafte Basalmembran & große Spalten).',
        },
        {
          id: 'v-vasa',
          title: 'Vasa Vasorum (VVI, VVE, VVV)',
          summary:
            'Ernährung dicker Gefäßwände: VVI zweigen aus dem Arterienlumen ab, VVE treten von außen in die Wand ein, Venous Vasa Vasorum (VVV) drainieren in eine Begleitvene.',
        },
      ],
    },
  ],
};

export const VASCULAR_SUMMARY_SECTIONS: SummarySection[] = [
  {
    id: 'kreislauf-anastomosen',
    number: '01',
    title: 'Lungen- & Körperkreislauf und Gefäßschaltungen',
    lead: 'Unser Herz-Kreislauf-System arbeitet als doppeltes Pump- und Leitungssystem mit klar definierten Flussrichtungen sowie Pfortader- und Umgehungs-Schaltungen.',
    images: [
      {
        url: '/src/assets/images/anatomy_vascular_hero_1797083167166.jpg',
        alt: 'Darstellung von Lungen- und Körperkreislauf, Herzquerschnitt, Venenklappe und Kapillarbett',
        caption:
          'Doppeltes Kreislaufsystem: Kleiner Lungenkreislauf zur Sauerstoffaufnahme und großer Körperkreislauf zur Organversorgung.',
      },
    ],
    keyPoints: [
      {
        term: 'Lungenkreislauf (kleiner Kreislauf)',
        detail:
          'Startet in der rechten Herzkammer: sauerstoffarmes Blut fließt über die Lungenarterie (A. pulmonalis) ins Kapillargebiet der Lunge, nimmt O₂ auf (und gibt CO₂ ab) und gelangt über die Lungenvenen (Vv. pulmonales) in den linken Vorhof.',
      },
      {
        term: 'Körperkreislauf (großer Kreislauf)',
        detail:
          'Startet in der linken Herzkammer: sauerstoffreiches Blut gelangt über die Aorta in die Kapillargebiete der oberen und unteren Körperhälfte und fließt über V. cava superior und V. cava inferior in den rechten Vorhof zurück.',
      },
      {
        term: 'Bauprinzip vs. Pfortadersystem',
        detail:
          'Im generellen Bauprinzip durchströmt Blut genau 1 Kapillargebiet (Arteriole → Kapillaren → Venole). Im Pfortadersystem sind dagegen 2 Kapillargebiete hintereinandergeschaltet (z. B. Darmkapillaren → Pfortader → Leberkapillaren).',
      },
      {
        term: 'Arteriovenöse, arterielle & venöse Anastomosen',
        detail:
          'Anastomosen sind natürliche Querverbindungen zwischen Gefäßen. Eine arteriovenöse Anastomose leitet Blut direkt von der Arteriole in die Venole (Umgehung des Kapillarbetts, z. B. zur Wärmeregulation); arterielle und venöse Anastomosen sichern Umgehungskreisläufe.',
      },
    ],
    examTip:
      'Merksatz für den Test: Arterien führen Blut IMMER vom Herzen weg (egal ob O₂-arm in der A. pulmonalis oder O₂-reich in der Aorta). Venen führen Blut IMMER zum Herzen hin!',
  },
  {
    id: 'wandbau-arterie-vene',
    number: '02',
    title: 'Feinbau der Gefäßwand: Arterie vs. Vene',
    lead: 'Arterien und Venen besitzen denselben dreischichtigen Grundaufbau, unterscheiden sich aber deutlich in der Dicke ihrer Muskelschicht und beim Klappenbesatz.',
    images: [
      {
        url: '/src/assets/images/anatomy_vessel_layers_1797097881845.jpg',
        alt: 'Anatomischer Schichtenvergleich zwischen Arterie links (dicke Tunica media) und Vene rechts (dünnere Media und Venenklappen)',
        caption:
          'Links: Arterie mit kräftiger Tunica media und engem, rundem Lumen. Rechts: Vene mit dünnerer Media, weiterem Lumen und segelförmigen Venenklappen in der Intima.',
      },
    ],
    keyPoints: [
      {
        term: 'Tunica interna (Intima)',
        detail:
          'Innerste Schicht aus Endothel (einschichtiges Plattenepithel), subendothelialem lockerem Bindegewebe und Lamina elastica interna. Besonderheit der Vene: Die Intima stülpt sich zu segelförmigen Venenklappen vor.',
      },
      {
        term: 'Tunica media (Media)',
        detail:
          'Mittelschicht aus glatter Muskulatur und elastischen Fasern. Bei Arterien wegen des deutlich höheren Blutdrucks sehr mächtig ausgebildet, bei Venen (Niederdrucksystem) viel dünner.',
      },
      {
        term: 'Tunica externa (Adventitia)',
        detail:
          'Äußerste Bindegewebsschicht zur Verankerung im umliegenden Gewebe; beherbergt Begleitnerven und bei großen Gefäßen eigene Wandgefäße (Vasa vasorum).',
      },
    ],
    examTip:
      'Wenn im Wandquerschnitt eine segelförmige Klappe ins Gefäßlumen ragt oder die Tunica media im Vergleich zum großen Lumen dünn ist, handelt es sich eindeutig um eine Vene.',
  },
  {
    id: 'windkessel-muskelpumpe',
    number: '03',
    title: 'Windkesselfunktion & Venenklappen-Muskelpumpe',
    lead: 'Elastische Arterien glätten den stoßweisen Auswurf des Herzens zu einem gleichmäßigen Fluss, während Skelettmuskeln und Venenklappen den Rücktransport zum Herzen sichern.',
    images: [
      {
        url: '/src/assets/images/anatomy_windkessel_muscle_pump_1797097881752.jpg',
        alt: 'Links Windkesselfunktion der Aorta in Systole und Diastole; rechts Muskelpumpe zwischen Skelettmuskeln an einer Beinvene',
        caption:
          'Links: Elastische Dehnung (Systole) und Rückstellung (Diastole) der Aorta. Rechts: Skelettmuskel-Kontraktion presst Blut durch die obere geöffnete Venenklappe herzwärts.',
      },
    ],
    visualWidget: 'vascular_mechanisms',
    keyPoints: [
      {
        term: 'Windkesselfunktion der Arterien',
        detail:
          'In der Systole dehnt das ausgeworfene Blut die elastische Aortenwand (Druckspeicher). In der Diastole verhindert die geschlossene Aortenklappe den Rückstrom und die elastische Rückstellkraft schiebt das Blut kontinuierlich weiter.',
      },
      {
        term: 'Muskelpumpe in 3 Phasen',
        detail:
          '1. Vor Kontraktion strömt Blut von unten ein. 2. Bei Muskelkontraktion steigt der Druck → obere Klappe öffnet, untere schließt → Blut steigt herzwärts. 3. Bei Entspannung schließt die obere Klappe gegen Rückfluss, die untere öffnet zum Nachfüllen.',
      },
      {
        term: 'Klappeninsuffizienz & Schwere Varikosis',
        detail:
          'Sinkt die Venenwandspannung (↓) und weitet sich das Gefäß, schließen die Klappensegel nicht mehr dicht (Klappeninsuffizienz mit Reflux). Bei schwerer Varikosis (Krampfadern) entstehen dauerhafte Aussackungen und venöser Blutstau.',
      },
    ],
    examTip:
      'Erkläre bei der Windkesselfunktion immer beide Herzphasen: Systole = elastische Dehnung und Druckspeicherung; Diastole = geschlossene Aortenklappe + elastisches Zusammenziehen für kontinuierlichen Fluss.',
  },
  {
    id: 'kapillarbett-typen',
    number: '04',
    title: 'Mikrozirkulation & Die 3 Kapillartypen',
    lead: 'Kapillaren bilden die eigentliche Austauschzone zwischen Blut und Gewebe — je nach Organ sind Endothel und Basalmembran unterschiedlich stark durchlässig.',
    images: [
      {
        url: '/src/assets/images/anatomy_capillary_types_v2_1797097902189.jpg',
        alt: 'Querschnitte der 3 Kapillartypen: kontinuierlich links, fenestriert mittig, diskontinuierlich mit Lücken rechts',
        caption:
          'Die 3 Kapillartypen im Querschnitt: Kontinuierlich (geschlossenes Endothel & dichte Basalmembran), Fenestriert (Poren im Endothel, dichte Basalmembran) und Diskontinuierlich (Lücken in Endothel & Basalmembran).',
      },
    ],
    visualWidget: 'vascular_capillaries',
    keyPoints: [
      {
        term: 'Kapillarbett: Arteriole → Kapillaren → Venole',
        detail:
          'Glatte Gefäßmuskelzellen um die Arteriole steuern den Zufluss und Gefäßwiderstand. Endothelzellen bilden das dünne Austauschrohr; außen anliegende Perizyten stützen das Kapillarbett und regulieren die Durchlässigkeit.',
      },
      {
        term: 'Typ A · Kontinuierliche Kapillare',
        detail:
          'Geschlossenes Endothel (Tight & Adherens Junctions), nur schmale Interzellularspalte und eine komplett durchgehende Basalmembran — z. B. in Skelett-/Herzmuskel, Lunge und Blut-Hirn-Schranke.',
      },
      {
        term: 'Typ B · Fenestrierte Kapillare',
        detail:
          'Durchgehende Basalmembran, aber Endothelzellen mit Poren (Fenestrae) für raschen Wasser- und Kleinmolekül-Austausch — z. B. in Nierenglomeruli, Darmschleimhaut und endokrinen Drüsen.',
      },
      {
        term: 'Typ C · Diskontinuierliche Kapillare (Sinusoid)',
        detail:
          'Sowohl das Endothel (große inter- und intrazelluläre Lücken) als auch die Basalmembran sind lückenhaft — lässt selbst große Plasmaproteine und Blutzellen passieren (z. B. Leber, Milz, rotes Knochenmark).',
      },
    ],
    examTip:
      'Unterscheide sicher zwischen „Endothelporen + durchgehende Basalmembran“ (Typ B, fenestriert) und „lückenhafte Basalmembran + große Endothel-Lücken“ (Typ C, diskontinuierlich)!',
  },
  {
    id: 'vasa-vasorum',
    number: '05',
    title: 'Eigenversorgung dicker Gefäßwände: Vasa Vasorum',
    lead: 'Große Arterien und Venen besitzen so dicke Wandschichten, dass die äußere Media und Adventitia nicht mehr allein durch Diffusion aus dem Hauptlumen versorgt werden können.',
    images: [
      {
        url: '/src/assets/images/anatomy_vasa_vasorum_1797097883346.jpg',
        alt: 'Längsschnitt einer großen Arterie mit Vasa vasorum in der Gefäßwand und Abfluss in eine blaue Begleitvene',
        caption:
          'Eigenversorgung großer Gefäßwände: Vasa Vasorum Interna (vom Arterienlumen), Vasa Vasorum Externa (von außen) und venöser Abfluss über Venous Vasa Vasorum in die Begleitvene.',
      },
    ],
    visualWidget: 'vascular_matrix',
    keyPoints: [
      {
        term: 'Vasa Vasorum Interna (VVI)',
        detail:
          'Feine Versorgungsgefäße, die direkt aus dem Hauptlumen der Arterie in die inneren und mittleren Schichten der Gefäßwand abzweigen.',
      },
      {
        term: 'Vasa Vasorum Externa (VVE)',
        detail:
          'Gefäßäste, die von außen an das große Gefäß herantreten und Tunica externa sowie äußere Tunica media mit Sauerstoff und Nährstoffen versorgen.',
      },
      {
        term: 'Venous Vasa Vasorum (VVV)',
        detail:
          'Sammeln das verbrauchte, sauerstoffarme Blut aus dem Kapillarnetz der Gefäßwand und leiten es in eine benachbarte Begleitvene ab.',
      },
    ],
    examTip:
      '„Vasa vasorum“ heißt wörtlich „Gefäße der Gefäße“ — merke dir alle drei Richtungen: VVI (innen vom Lumen), VVE (von außen in die Wand) und VVV (Abfluss in Begleitvene).',
  },
];

const EASY_CARDS: FlashcardDeck['cards'] = [
  { id: 'vf-e1', front: 'Wie heißt der Lungenkreislauf noch?', back: 'Kleiner Kreislauf.' },
  { id: 'vf-e2', front: 'Wie heißt der Körperkreislauf noch?', back: 'Großer Kreislauf.' },
  { id: 'vf-e3', front: 'Aus welcher Herzkammer entspringt die Aorta?', back: 'Aus der linken Herzkammer (linker Ventrikel).' },
  { id: 'vf-e4', front: 'Aus welcher Herzkammer entspringt die Lungenarterie (A. pulmonalis)?', back: 'Aus der rechten Herzkammer (rechter Ventrikel).' },
  { id: 'vf-e5', front: 'In welchen Vorhof münden die obere und untere Hohlvene?', back: 'In den rechten Vorhof (Atrium dextrum).' },
  { id: 'vf-e6', front: 'In welchen Vorhof münden die Lungenvenen (Vv. pulmonales)?', back: 'In den linken Vorhof (Atrium sinistrum).' },
  { id: 'vf-e7', front: 'Wie heißen die beiden großen Hohlvenen lateinisch?', back: 'Vena cava superior (obere) und Vena cava inferior (untere Hohlvene).' },
  { id: 'vf-e8', front: 'Was transportiert immer Blut VOM Herzen WEG?', back: 'Eine Arterie (unabhängig vom Sauerstoffgehalt).' },
  { id: 'vf-e9', front: 'Was transportiert immer Blut ZUM Herzen HIN?', back: 'Eine Vene (unabhängig vom Sauerstoffgehalt).' },
  { id: 'vf-e10', front: 'Wie viele Kapillargebiete durchläuft das Blut im generellen Bauprinzip?', back: 'Genau 1 Kapillargebiet.' },
  { id: 'vf-e11', front: 'Wie viele Kapillargebiete sind im Pfortadersystem hintereinandergeschaltet?', back: '2 Kapillargebiete.' },
  { id: 'vf-e12', front: 'Welche Gefäße liegen unmittelbar vor den Kapillaren?', back: 'Arteriolen.' },
  { id: 'vf-e13', front: 'Welche Gefäße liegen unmittelbar hinter den Kapillaren?', back: 'Venolen.' },
  { id: 'vf-e14', front: 'Was verbindet eine arteriovenöse Anastomose?', back: 'Eine Arteriole direkt mit einer Venole (unter Umgehung des Kapillarbetts).' },
  { id: 'vf-e15', front: 'Wie heißt die innerste Wandschicht eines Blutgefäßes?', back: 'Tunica interna (Intima).' },
  { id: 'vf-e16', front: 'Wie heißt die mittlere Wandschicht eines Blutgefäßes?', back: 'Tunica media (Media).' },
  { id: 'vf-e17', front: 'Wie heißt die äußerste Wandschicht eines Blutgefäßes?', back: 'Tunica externa (Adventitia).' },
  { id: 'vf-e18', front: 'Welche Zellschicht kleidet das Gefäßlumen ganz innen aus?', back: 'Das Endothel.' },
  { id: 'vf-e19', front: 'Welche Gefäßart besitzt eine deutlich dickere Tunica media?', back: 'Die Arterie (wegen des höheren Blutdrucks).' },
  { id: 'vf-e20', front: 'Welche Gefäße besitzen Venenklappen in der Intima?', back: 'Venen.' },
  { id: 'vf-e21', front: 'Wozu dienen Venenklappen?', back: 'Sie wirken als Rückschlagventile und verhindern ein Zurückfließen des Blutes.' },
  { id: 'vf-e22', front: 'Wie heißt das Prinzip, bei dem die Aorta Druck speichert?', back: 'Windkesselfunktion.' },
  { id: 'vf-e23', front: 'Wie unterstützt die Skelettmuskulatur den Blutfluss in Venen?', back: 'Durch die Muskelpumpe (Zusammenpressen der Venen bei Kontraktion).' },
  { id: 'vf-e24', front: 'Was ist eine Klappeninsuffizienz?', back: 'Venenklappen schließen nicht mehr dicht genug, sodass Blut zurückfließt.' },
  { id: 'vf-e25', front: 'Was versteht man umgangssprachlich unter Varikosis?', back: 'Krampfadern (stark erweiterte, geschlängelte Venen).' },
  { id: 'vf-e26', front: 'In welcher Richtung fließt der Blutstrom im Kapillarbett?', back: 'Von der Arteriole durch die Kapillaren zur Venole.' },
  { id: 'vf-e27', front: 'Wo findet der Stoff- und Gasaustausch zwischen Blut und Gewebe statt?', back: 'In den Kapillaren.' },
  { id: 'vf-e28', front: 'Welche drei Kapillartypen gibt es?', back: 'Kontinuierlicher, fenestrierter und diskontinuierlicher Typ.' },
  { id: 'vf-e29', front: 'Was bedeutet „Fenestrae“ beim fenestrierten Kapillartyp?', back: 'Poren bzw. „Fenster“ in den Endothelzellen.' },
  { id: 'vf-e30', front: 'Welche Zellen lagern sich außen um Kapillaren an?', back: 'Perizyten.' },
  { id: 'vf-e31', front: 'Was bedeutet der Begriff „Vasa vasorum“ wörtlich?', back: '„Gefäße der Gefäße“.' },
  { id: 'vf-e32', front: 'Welche Aufgabe haben Vasa vasorum?', back: 'Sie versorgen die dicken Wände großer Blutgefäße mit Sauerstoff und Nährstoffen.' },
  { id: 'vf-e33', front: 'Was bedeutet die Abkürzung VVI?', back: 'Vasa Vasorum Interna.' },
  { id: 'vf-e34', front: 'Was bedeutet die Abkürzung VVE?', back: 'Vasa Vasorum Externa.' },
  { id: 'vf-e35', front: 'Was bedeutet die Abkürzung VVV?', back: 'Venous Vasa Vasorum.' },
  { id: 'vf-e36', front: 'Welche Muskelart bildet die Tunica media von Blutgefäßen?', back: 'Glatte Gefäßmuskulatur (unwillkürlich gesteuert).' },
];

const MEDIUM_CARDS: FlashcardDeck['cards'] = [
  { id: 'vf-m1', front: 'Warum führt die A. pulmonalis sauerstoffarmes Blut?', back: 'Weil sie Blut aus der rechten Herzkammer ZUR Lunge (weg vom Herzen) zur O₂-Aufnahme leitet.' },
  { id: 'vf-m2', front: 'Warum führt die V. pulmonalis sauerstoffreiches Blut?', back: 'Weil sie frisch mit O₂ beladenes Blut aus den Lungenkapillaren ZUM linken Vorhof zurückbringt.' },
  { id: 'vf-m3', front: 'Worin liegt der Nutzen arterieller und venöser Anastomosen?', back: 'Sie bilden Umgehungswege (Kollateralen), falls ein Gefäßast verengt oder verlegt wird.' },
  { id: 'vf-m4', front: 'Wozu kann eine arteriovenöse Anastomose in der Haut dienen?', back: 'Zur schnellen Regulation von Durchblutung und Wärmeabgabe durch Umgehung des Kapillarbetts.' },
  { id: 'vf-m5', front: 'Welche 3 Bestandteile gehören laut Folie 3 zur Tunica interna (Intima)?', back: 'Endothel, lockeres Bindegewebe und Lamina elastica interna (bei Venen inkl. Venenklappen).' },
  { id: 'vf-m6', front: 'Warum kollabiert eine leere Vene im Schnitt leichter als eine Arterie?', back: 'Weil die Vene eine deutlich dünnere Tunica media und weniger elastische/muskuläre Spannung besitzt.' },
  { id: 'vf-m7', front: 'Was passiert in Phase 1 der Windkesselfunktion (Systole)?', back: 'Blut wird aus der linken Kammer ausgeworfen → elastische Arterienwand dehnt sich aus und speichert Druck.' },
  { id: 'vf-m8', front: 'Was passiert in Phase 2 der Windkesselfunktion (Diastole)?', back: 'Die Aortenklappe schließt; die gedehnte Arterienwand zieht sich elastisch zurück und treibt den Blutstrom kontinuierlich voran.' },
  { id: 'vf-m9', front: 'Welches Problem droht ohne Windkesselfunktion (z. B. bei starrer Aorta)?', back: 'Der systolische Blutdruck steigt stark an und in der Diastole würde der Blutfluss fast zum Erliegen kommen.' },
  { id: 'vf-m10', front: 'Was passiert bei Phase 1 der Muskelpumpe (vor der Kontraktion)?', back: 'Blut strömt von der Peripherie passiv in das Venensegment ein.' },
  { id: 'vf-m11', front: 'Wie stehen die Klappen bei Phase 2 der Muskelpumpe (Muskelkontraktion)?', back: 'Durch den Druckanstieg öffnet die obere Klappe und schließt die untere Klappe — das Blut fließt Richtung Herz.' },
  { id: 'vf-m12', front: 'Wie stehen die Klappen bei Phase 3 (nach Muskelentspannung)?', back: 'Die obere Klappe schließt (verhindert Rückfluss), die untere Klappe öffnet — das Segment füllt sich wieder.' },
  { id: 'vf-m13', front: 'Welche pathophysiologische Veränderung löst Klappeninsuffizienz aus?', back: 'Eine Abnahme der Venenwandspannung (Wandspannung ↓), wodurch sich die Klappensegel nicht mehr berühren.' },
  { id: 'vf-m14', front: 'Woran erkennt man auf Folie 6 den Übergang zur schweren Varikosis?', back: 'Deutlich verbreitertes Lumen, ausgesackte/geschlängelte Venenwand und abwärts gerichteter Rückfluss (Reflux).' },
  { id: 'vf-m15', front: 'Welche Funktion hat die glatte Gefäßmuskelzelle an der Arteriole?', back: 'Durch Kontraktion oder Erschlaffung reguliert sie den Gefäßwiderstand und den Blutzufluss ins Kapillarbett.' },
  { id: 'vf-m16', front: 'Welche Aufgaben erfüllen Perizyten im Kapillarbett?', back: 'Sie umgreifen Kapillaren außen, stabilisieren die Endothelröhre und beteiligen sich an Durchlässigkeit und Gefäßneubildung.' },
  { id: 'vf-m17', front: 'Wie verläuft die Basalmembran beim kontinuierlichen Kapillartyp?', back: 'Komplett durchgehend und lückenlos.' },
  { id: 'vf-m18', front: 'Wie ist der Zell-Zellkontakt beim kontinuierlichen Endothel aufgebaut?', back: 'Dicht verschlossen durch tight junctions und adherens junctions mit nur sehr engen Interzellularspalten.' },
  { id: 'vf-m19', front: 'Was unterscheidet Typ B (fenestriert) von Typ A (kontinuierlich)?', back: 'Typ B hat zwar ebenfalls eine durchgehende Basalmembran, aber das Endothel besitzt große Poren (Fenestrae).' },
  { id: 'vf-m20', front: 'Was unterscheidet Typ C (diskontinuierlich) von Typ B (fenestriert)?', back: 'Typ C hat zusätzlich zu großen inter- und intrazellulären Lücken auch eine lückenhafte Basalmembran.' },
  { id: 'vf-m21', front: 'Wo im Körper findet man kontinuierliche Kapillaren?', back: 'In Skelett- und Herzmuskulatur, Lunge, Bindegewebe und als Blut-Hirn-Schranke im Gehirn.' },
  { id: 'vf-m22', front: 'Wo im Körper findet man fenestrierte Kapillaren?', back: 'In Nierenkörperchen (Glomeruli), Darmschleimhaut und endokrinen Drüsen.' },
  { id: 'vf-m23', front: 'Wo im Körper findet man diskontinuierliche Kapillaren (Sinusoide)?', back: 'In der Leber, der Milz und im roten Knochenmark.' },
  { id: 'vf-m24', front: 'Warum reichen Sauerstoff und Nährstoffe aus dem Lumen bei großen Gefäßen nicht aus?', back: 'Die Diffusionsstrecke durch die dicke Intima, Media und Externa ist für die äußeren Wandschichten zu groß.' },
  { id: 'vf-m25', front: 'Woher beziehen Vasa Vasorum Interna (VVI) ihr Blut?', back: 'Sie zweigen direkt aus dem Lumen des Hauptgefäßes (Artery Lumen) in die Gefäßwand ab.' },
  { id: 'vf-m26', front: 'Von wo dringen Vasa Vasorum Externa (VVE) in das Gefäß ein?', back: 'Von außen über die Tunica externa (Adventitia) in die äußeren und mittleren Wandschichten.' },
  { id: 'vf-m27', front: 'Wohin münden die Venous Vasa Vasorum (VVV)?', back: 'Sie leiten das venöse Blut aus der Gefäßwand in eine direkt begleitende Vene ab.' },
  { id: 'vf-m28', front: 'Welcher Kreislauf versorgt das Kapillargebiet der oberen Körperhälfte?', back: 'Der Körperkreislauf (großer Kreislauf) über Äste des Aortenbogens → Rückstrom über V. cava superior.' },
  { id: 'vf-m29', front: 'Welche Gefäßschicht liegt zwischen Endothel und Lamina elastica interna?', back: 'Lockeres Bindegewebe (Teil der Tunica interna).' },
  { id: 'vf-m30', front: 'Warum hat die Tunica externa großer Venen oft kräftige längsverlaufende Bindegewebs- und Muskelzüge?', back: 'Sie stabilisiert die dünnwandige Vene gegen Sog- und Druckschwankungen im Körperstamm.' },
];

const HARD_CARDS: FlashcardDeck['cards'] = [
  { id: 'vf-h1', front: 'Beschreibe den kompletten Blutweg durch beide Kreisläufe ab der V. cava.', back: 'V. cava sup./inf. → rechter Vorhof → rechte Kammer → A. pulmonalis → Lungenkapillaren → V. pulmonalis → linker Vorhof → linke Kammer → Aorta → Körperkapillaren → V. cava.' },
  { id: 'vf-h2', front: 'Welchen histologischen Strukturunterschied zeigt Folie 3 zwischen Arterie und Vene innerhalb der Intima?', back: 'Beide besitzen Endothel, lockeres Bindegewebe und Lamina elastica interna; die Vene bildet daraus zusätzlich paarige Venenklappen in das Lumen hinein.' },
  { id: 'vf-h3', front: 'Warum darf ein Pfortadersystem nicht mit einer arteriovenösen Anastomose verwechselt werden?', back: 'Das Pfortadersystem schaltet ZWEI Kapillargebiete hintereinander, während die AV-Anastomose ein Kapillargebiet komplett kurzschließt/umgeht.' },
  { id: 'vf-h4', front: 'Erkläre hämodynamisch, warum der Windkessel das Herz entlastet und Organe schützt.', back: 'Er wandelt den diskontinuierlichen Auswurf (Systole/Diastole) in eine gleichmäßige Druckwelle um, senkt Druckspitzen und sichert diastolische Organdurchblutung (inkl. Koronararterien).' },
  { id: 'vf-h5', front: 'Welche Konsequenz hat eine zunehmende Gefäßsteifigkeit (Arteriosklerose) auf die Windkesselfunktion?', back: 'Die elastische Dehnbarkeit der Media nimmt ab → systolischer Blutdruck steigt stark, diastolischer Druck sinkt (hohe Blutdruckamplitude).' },
  { id: 'vf-h6', front: 'Welcher genaue Mechanismus verhindert in Phase 3 der Muskelpumpe das Absacken des Blutes in die Beine?', back: 'Durch die Muskelentspannung fällt der Druck im unteren Segment ab; der hydrostatische Gegendruck von oben drückt die obere Venenklappe sofort zu, bevor Reflux entsteht.' },
  { id: 'vf-h7', front: 'Stelle den Teufelskreis bei Klappeninsuffizienz → Varikosis dar.', back: 'Abnahme der Wandspannung (↓) → Venendilatation → Klappensegel schließen nicht mehr → Reflux erhöht venösen Druck weiter → fortschreitende Aussackung = schwere Varikosis.' },
  { id: 'vf-h8', front: 'Warum sind im Kapillarbett selbst keine glatten Muskelzellen wie in Arteriolen vorhanden?', back: 'Eine Muskelschicht würde die Wanddicke erhöhen und die extrem kurze Diffusionsstrecke für Gase, Wasser und Nährstoffe behindern.' },
  { id: 'vf-h9', front: 'Vergleiche tight junctions und adherens junctions beim kontinuierlichen Endothel.', back: 'Tight junctions versiegeln den Interzellularspalt gegen unkontrollierten Durchtritt (z. B. Blut-Hirn-Schranke), adherens junctions verankern benachbarte Endothelzellen mechanisch.' },
  { id: 'vf-h10', front: 'Welche Molekülgrößen können beim diskontinuierlichen Typ passieren, die bei Typ A und B blockiert sind?', back: 'Selbst große Makromoleküle (Plasmaproteine) und ganze Blutzellen, da sowohl große inter-/intrazelluläre Endothel-Lücken als auch eine lückenhafte Basalmembran vorliegen.' },
  { id: 'vf-h11', front: 'Warum besitzt gerade die fenestrierte Kapillare der Niere noch eine durchgehende Basalmembran?', back: 'Sie hält große Plasmaproteine (wie Albumin) als Molekularsieb zurück, während Wasser und kleinmolekulare Stoffe schnell durch die Fenestrae filtriert werden.' },
  { id: 'vf-h12', front: 'Ordne den drei Vasa-Vasorum-Systemen (Folie 9) exakt Ausgangspunkt und Verlauf zu.', back: 'VVI: entspringt aus dem Arterienlumen in die innere Wand; VVE: dringt von außen durch die Adventitia in die Wand ein; VVV: drainiert venös aus der Gefäßwand in die Begleitvene.' },
  { id: 'vf-h13', front: 'Warum ist die Tunica media von Venen dünner als die gleich großer Arterien, obwohl beide dasselbe Minutenvolumen transportieren?', back: 'Im Niederdrucksystem der Venen herrscht nur ein Bruchteil des arteriellen Blutdrucks (~15–20 mmHg statt ~100 mmHg mittl. art. Druck), weshalb weniger Ringmuskulatur gegen Dehnung nötig ist.' },
  { id: 'vf-h14', front: 'Wie hängen Perizyt, Endothelzelle und glatte Muskelzelle funktionell im Mikrogefäßbett zusammen?', back: 'Glatte Muskelzellen an der Arteriole steuern die Vorlast des gesamten Betts; Endothelzellen bilden die Austauschbarriere; Perizyten stabilisieren die Kapillarwand und passen den Kapillardurchmesser fein an.' },
  { id: 'vf-h15', front: 'Weshalb begünstigt ein Verschluss oder eine Entzündung der Vasa vasorum eine Schwächung der Aortenwand?', back: 'Die äußere Media und Adventitia werden minderdurchblutet (Ischämie der Gefäßwand), elastische Fasern degenerieren → Aneurysma-Risiko.' },
  { id: 'vf-h16', front: 'Welches Gefäß auf Folie 1 führt sauerstoffreiches Blut, obwohl es rechts im Schema blau/rot umrandet vom Lungenkapillarbett kommt?', back: 'Die Lungenvene (V. pulmonalis), da sie oxygeniertes Blut aus der Lunge in den linken Vorhof führt.' },
  { id: 'vf-h17', front: 'Warum unterscheidet Folie 2 zwischen venöser und arterieller Anastomose?', back: 'Arterielle Anastomosen sichern den Zufluss in ein Kapillargebiet über mehrere zuführende Arteriolen; venöse Anastomosen sichern den Abfluss bei Kompression einer Vene.' },
  { id: 'vf-h18', front: 'Welche Struktur bildet die Grenze zwischen Tunica interna und Tunica media?', back: 'Die Lamina elastica interna.' },
];

export const VASCULAR_FLASHCARD_DECKS: FlashcardDeck[] = [
  {
    level: 'easy',
    title: 'Level 1 · Grundlagen (Grün)',
    subtitle: 'Kreisläufe, Gefäßtypen, Wandschichten & Basisbegriffe (1:1 zu NotebookLM)',
    badgeLabel: 'Leicht · Grün',
    externalUrl: 'https://notebooklm.link.google/KBwpzO9DjWBq',
    cards: EASY_CARDS,
  },
  {
    level: 'medium',
    title: 'Level 2 · Funktionen & Aufbau (Orange)',
    subtitle: 'Windkessel, Muskelpumpe, Anastomosen, Kapillarbett & Vasa vasorum',
    badgeLabel: 'Mittel · Orange',
    externalUrl: 'https://notebooklm.link.google/FkhtASWFkF9n',
    cards: MEDIUM_CARDS,
  },
  {
    level: 'hard',
    title: 'Level 3 · Prüfungsprofi (Rot)',
    subtitle: 'Hämodynamik, Varikosis-Mechanik, 3 Kapillartypen & Histologie im Detail',
    badgeLabel: 'Schwer · Rot',
    externalUrl: 'https://notebooklm.link.google/P4ZVVDeae5Pl',
    cards: HARD_CARDS,
  },
];

const DIAGRAM_TASK_CIRCULATION: DiagramLabelTask = {
  id: 'vd-circulation-vasa',
  title: 'Grafik 1: Kreislauf, Gefäßschaltungen & Vasa Vasorum beschriften',
  instruction:
    'Ordne die 6 markierten Strukturen aus Folien 1, 2 und 9 (Kreisläufe, Pfortader/Anastomose und Vasa vasorum) korrekt zu.',
  diagram: 'circulation_vasa',
  labelPool: [
    'Lungenkreislauf (kleiner Kreislauf)',
    'Körperkreislauf (großer Kreislauf)',
    'Pfortadersystem (2 Kapillargebiete)',
    'Arteriovenöse Anastomose',
    'Vasa Vasorum Interna (VVI)',
    'Venous Vasa Vasorum (VVV)',
    'Vasa Vasorum Externa (VVE)',
  ],
  pins: [
    {
      id: 'cv-1',
      number: 1,
      x: 20,
      y: 16,
      correctLabel: 'Lungenkreislauf (kleiner Kreislauf)',
      hint: 'Oberer kleiner Bogen über der Lunge (Folie 1).',
    },
    {
      id: 'cv-2',
      number: 2,
      x: 20,
      y: 84,
      correctLabel: 'Körperkreislauf (großer Kreislauf)',
      hint: 'Unterer großer Bogen durch obere & untere Körperhälfte (Folie 1).',
    },
    {
      id: 'cv-3',
      number: 3,
      x: 53,
      y: 25,
      correctLabel: 'Pfortadersystem (2 Kapillargebiete)',
      hint: 'Zwei hintereinandergeschaltete Kapillarnetze zwischen Arteriole und Venole (Folie 2).',
    },
    {
      id: 'cv-4',
      number: 4,
      x: 53,
      y: 72,
      correctLabel: 'Arteriovenöse Anastomose',
      hint: 'Direkter Kurzschluss unter Umgehung des Kapillarbetts (Folie 2).',
    },
    {
      id: 'cv-5',
      number: 5,
      x: 82,
      y: 27,
      correctLabel: 'Vasa Vasorum Interna (VVI)',
      hint: 'Zweigen direkt vom Arterienlumen in die Gefäßwand ab (Folie 9).',
    },
    {
      id: 'cv-6',
      number: 6,
      x: 88,
      y: 72,
      correctLabel: 'Venous Vasa Vasorum (VVV)',
      hint: 'Drainieren das Wandblut in eine begleitende blaue Vene (Folie 9).',
    },
  ],
};

const DIAGRAM_TASK_LAYERS: DiagramLabelTask = {
  id: 'vd-vessel-layers',
  title: 'Grafik 2: Wandschichten, Windkessel & Muskelpumpe beschriften',
  instruction:
    'Beschrifte die 3 Wandschichten im Feinbau, die Venenklappe sowie Windkesselfunktion und Muskelpumpe (Folien 3–6).',
  diagram: 'vessel_layers',
  labelPool: [
    'Tunica interna (Intima)',
    'Tunica media (Media)',
    'Tunica externa (Adventitia)',
    'Venenklappe',
    'Windkesselfunktion',
    'Muskelpumpe (Venenrückstrom)',
    'Lamina elastica interna',
  ],
  pins: [
    {
      id: 'vl-1',
      number: 1,
      x: 24,
      y: 27,
      correctLabel: 'Tunica interna (Intima)',
      hint: 'Innerste Schicht mit Endothel und lockerem Bindegewebe (Folie 3).',
    },
    {
      id: 'vl-2',
      number: 2,
      x: 24,
      y: 52,
      correctLabel: 'Tunica media (Media)',
      hint: 'Mittlere Muskelschicht — bei der Arterie besonders dick (Folie 3).',
    },
    {
      id: 'vl-3',
      number: 3,
      x: 24,
      y: 79,
      correctLabel: 'Tunica externa (Adventitia)',
      hint: 'Äußerste Bindegewebsschicht der Gefäßwand (Folie 3).',
    },
    {
      id: 'vl-4',
      number: 4,
      x: 41,
      y: 45,
      correctLabel: 'Venenklappe',
      hint: 'Segelförmiges Rückschlagventil im Lumen der Vene (Folien 3 & 5).',
    },
    {
      id: 'vl-5',
      number: 5,
      x: 76,
      y: 25,
      correctLabel: 'Windkesselfunktion',
      hint: 'Elastische Dehnung der Aorta in der Systole & Rückstellung in der Diastole (Folie 4).',
    },
    {
      id: 'vl-6',
      number: 6,
      x: 76,
      y: 72,
      correctLabel: 'Muskelpumpe (Venenrückstrom)',
      hint: 'Kontraktion des Skelettmuskels presst Blut nach oben durch die Venenklappen (Folien 5 & 6).',
    },
  ],
};

const DIAGRAM_TASK_CAPILLARIES: DiagramLabelTask = {
  id: 'vd-capillary-types',
  title: 'Grafik 3: Kapillarbett & Die 3 Kapillartypen (Folien 7 & 8)',
  instruction:
    'Ordne die Zellen/Gefäße des Kapillarbetts oben sowie die drei Kapillartypen A, B und C unten korrekt zu.',
  diagram: 'capillary_types',
  labelPool: [
    'Arteriole (glatte Gefäßmuskelzelle)',
    'Perizyt',
    'Venole',
    'Kontinuierlicher Typ (durchgehende Basalmembran)',
    'Fenestrierter Typ (Poren / Fenestrae)',
    'Diskontinuierlicher Typ (lückenhafte Basalmembran)',
    'Vasa Vasorum Externa (VVE)',
  ],
  pins: [
    {
      id: 'ct-1',
      number: 1,
      x: 17,
      y: 23,
      correctLabel: 'Arteriole (glatte Gefäßmuskelzelle)',
      hint: 'Zuführendes rotes Mikrogefäß mit ringförmiger glatter Muskulatur (Folie 7).',
    },
    {
      id: 'ct-2',
      number: 2,
      x: 50,
      y: 16,
      correctLabel: 'Perizyt',
      hint: 'Verzweigte Stützzelle außen auf dem Kapillarnetz (Folie 7).',
    },
    {
      id: 'ct-3',
      number: 3,
      x: 83,
      y: 23,
      correctLabel: 'Venole',
      hint: 'Abführendes blaues Sammelgefäß hinter den Kapillaren (Folie 7).',
    },
    {
      id: 'ct-4',
      number: 4,
      x: 18,
      y: 72,
      correctLabel: 'Kontinuierlicher Typ (durchgehende Basalmembran)',
      hint: 'Typ A links: komplett geschlossene Endothelzellen & durchgehende Basalmembran (Folie 8).',
    },
    {
      id: 'ct-5',
      number: 5,
      x: 50,
      y: 72,
      correctLabel: 'Fenestrierter Typ (Poren / Fenestrae)',
      hint: 'Typ B Mitte: durchgehende Basalmembran, aber Endothel mit Poren (Folie 8).',
    },
    {
      id: 'ct-6',
      number: 6,
      x: 82,
      y: 72,
      correctLabel: 'Diskontinuierlicher Typ (lückenhafte Basalmembran)',
      hint: 'Typ C rechts: lückenhafte Basalmembran plus große inter- und intrazelluläre Lücken (Folie 8).',
    },
  ],
};

const OPEN_QUESTIONS_A: OpenQuestion[] = [
  {
    id: 'voq-a1',
    prompt:
      'Erkläre den Unterschied zwischen dem Lungenkreislauf und dem Körperkreislauf inklusive der jeweiligen Herzkammern und großen Gefäße.',
    sampleAnswer:
      'Der Lungenkreislauf (kleiner Kreislauf) beginnt in der rechten Herzkammer: sauerstoffarmes Blut fließt über die A. pulmonalis ins Kapillargebiet der Lunge und kehrt über die V. pulmonalis sauerstoffreich in den linken Vorhof zurück. Der Körperkreislauf (großer Kreislauf) startet in der linken Kammer, verteilt Blut über die Aorta in die Körperkapillaren und führt über V. cava superior und inferior zum rechten Vorhof.',
    maxPoints: 5,
    keywords: [
      { label: 'Kleiner / Lungenkreislauf', patterns: ['lungenkreislauf', 'kleiner kreislauf'], points: 1 },
      { label: 'Rechte Kammer + A. pulmonalis', patterns: ['rechte kammer', 'pulmonalis', 'lungenarterie'], points: 1 },
      { label: 'Großer / Körperkreislauf', patterns: ['koerperkreislauf', 'grosser kreislauf'], points: 1 },
      { label: 'Linke Kammer + Aorta', patterns: ['linke kammer', 'aorta'], points: 1 },
      { label: 'Hohlvenen (V. cava)', patterns: ['hohlvene', 'cava'], points: 1 },
    ],
  },
  {
    id: 'voq-a2',
    prompt:
      'Was versteht man unter der Windkesselfunktion der Arterien und wie wirkt sie sich auf Systole und Diastole aus?',
    sampleAnswer:
      'Bei der Windkesselfunktion dehnen sich die elastischen Wände herznaher Arterien (v. a. Aorta) während der Systole unter dem Auswurfdruck aus und speichern Druckenergie. In der Diastole schließt die Aortenklappe und die gedehnte Wand zieht sich elastisch zusammen, sodass das Blut auch während der Entspannungsphase kontinuierlich weiterfließt.',
    maxPoints: 4,
    keywords: [
      { label: 'Elastische Wand / Aorta', patterns: ['elastisch', 'aorta'], points: 1 },
      { label: 'Systole (Dehnung/Speicherung)', patterns: ['systole', 'dehn', 'speicher'], points: 1 },
      { label: 'Diastole (Rückstellung)', patterns: ['diastole', 'zusammen', 'rueckstell'], points: 1 },
      { label: 'Kontinuierlicher Blutfluss', patterns: ['kontinuierlich', 'gleichmaessig', 'weiter'], points: 1 },
    ],
  },
  {
    id: 'voq-a3',
    prompt:
      'Beschreibe die 3 Phasen der Muskelpumpe in den Beinvenen (Folie 5).',
    sampleAnswer:
      '1. Vor einer Muskelkontraktion strömt Blut in das Venensegment ein. 2. Durch die Muskelkontraktion steigt der Druck in der Vene: Die obere Klappe öffnet sich und die untere schließt, sodass Blut herzwärts fließt. 3. Nach der Muskelentspannung schließt die obere Klappe (verhindert Rückfluss), während sich die untere Klappe öffnet und das Segment wieder füllt.',
    maxPoints: 4,
    keywords: [
      { label: 'Vor Kontraktion: Einströmen', patterns: ['vor', 'stroemt', 'fuellt'], points: 1 },
      { label: 'Kontraktion: Druckanstieg herzwärts', patterns: ['kontraktion', 'druck', 'herz'], points: 1 },
      { label: 'Obere/untere Klappe bei Kontraktion', patterns: ['obere klappe oeffnet', 'untere klappe schliesst', 'untere schliesst'], points: 1 },
      { label: 'Entspannung: Rückfluss verhindert', patterns: ['entspannung', 'rueckfluss', 'verhindert'], points: 1 },
    ],
  },
  {
    id: 'voq-a4',
    prompt:
      'Wozu dienen Vasa Vasorum und welche drei Typen (VVI, VVE, VVV) werden auf Folie 9 unterschieden?',
    sampleAnswer:
      'Vasa vasorum sind „Gefäße der Gefäße“, die dicke Gefäßwände mit Nährstoffen und Sauerstoff versorgen. Man unterscheidet Vasa Vasorum Interna (VVI, aus dem Arterienlumen), Vasa Vasorum Externa (VVE, von außen in die Wand eindringend) und Venous Vasa Vasorum (VVV, venöser Abfluss in eine Begleitvene).',
    maxPoints: 4,
    keywords: [
      { label: 'Versorgung dicker Gefäßwände', patterns: ['gefaesswand', 'versorg', 'ernaehr', 'dicke'], points: 1 },
      { label: 'VVI (Interna / Lumen)', patterns: ['vvi', 'interna', 'lumen'], points: 1 },
      { label: 'VVE (Externa / von außen)', patterns: ['vve', 'externa', 'aussen'], points: 1 },
      { label: 'VVV (Venous / Abfluss in Vene)', patterns: ['vvv', 'venous', 'vene'], points: 1 },
    ],
  },
];

const OPEN_QUESTIONS_B: OpenQuestion[] = [
  {
    id: 'voq-b1',
    prompt:
      'Vergleiche das generelle Bauprinzip der Blutgefäße mit dem Pfortadersystem und einer arteriovenösen Anastomose.',
    sampleAnswer:
      'Im generellen Bauprinzip durchströmt das Blut nach der Arteriole genau 1 Kapillargebiet und fließt in eine Venole. Im Pfortadersystem liegen 2 Kapillargebiete hintereinander. Bei einer arteriovenösen Anastomose verbindet ein Kurzschlussgefäß Arteriole und Venole direkt und umgeht das Kapillargebiet.',
    maxPoints: 4,
    keywords: [
      { label: 'Generell: 1 Kapillargebiet', patterns: ['1 kapillargebiet', 'ein kapillargebiet'], points: 1 },
      { label: 'Pfortadersystem: 2 Kapillargebiete', patterns: ['pfortader', '2 kapillargebiete', 'zwei kapillargebiete'], points: 1.5 },
      { label: 'AV-Anastomose (Umgehung/Kurzschluss)', patterns: ['anastomose', 'umgeh', 'kurzschluss', 'direkt'], points: 1.5 },
    ],
  },
  {
    id: 'voq-b2',
    prompt:
      'Nenne alle 3 Wandschichten von Arterie und Vene von innen nach außen und erkläre die beiden Hauptunterschiede.',
    sampleAnswer:
      'Von innen nach außen: Tunica interna (Intima mit Endothel, lockerem Bindegewebe, Lamina elastica interna), Tunica media (Media mit glatter Muskulatur/elastischen Fasern) und Tunica externa (Adventitia). Hauptunterschiede: Arterien haben eine deutlich dickere Tunica media, während Venen in der Intima Venenklappen besitzen.',
    maxPoints: 5,
    keywords: [
      { label: 'Tunica interna / Intima', patterns: ['interna', 'intima'], points: 1 },
      { label: 'Tunica media / Media', patterns: ['media'], points: 1 },
      { label: 'Tunica externa / Adventitia', patterns: ['externa', 'adventitia'], points: 1 },
      { label: 'Dicke Media bei Arterien', patterns: ['dicker', 'muskulatur', 'arterie'], points: 1 },
      { label: 'Venenklappen bei Venen', patterns: ['venenklappe', 'klappen'], points: 1 },
    ],
  },
  {
    id: 'voq-b3',
    prompt:
      'Unterscheide die 3 Kapillartypen (A, B, C) anhand von Endothel und Basalmembran.',
    sampleAnswer:
      'A (Kontinuierlich): Geschlossenes Endothel mit tight/adherens junctions und durchgehender Basalmembran. B (Fenestriert): Durchgehende Basalmembran, aber Endothel mit großen Poren (Fenestrae). C (Diskontinuierlich): Lückenhafte Basalmembran sowie große inter- und intrazelluläre Lücken.',
    maxPoints: 4,
    keywords: [
      { label: 'Kontinuierlich (geschlossen)', patterns: ['kontinuierlich', 'junctions', 'geschlossen'], points: 1 },
      { label: 'Fenestriert (Poren/Fenestrae)', patterns: ['fenestriert', 'fenestrae', 'poren'], points: 1 },
      { label: 'Diskontinuierlich (Lücken)', patterns: ['diskontinuierlich', 'luecken', 'spalt'], points: 1 },
      { label: 'Basalmembran-Vergleich', patterns: ['basalmembran'], points: 1 },
    ],
  },
  {
    id: 'voq-b4',
    prompt:
      'Wie entsteht aus gesunden Venenklappen über eine Klappeninsuffizienz eine schwere Varikosis?',
    sampleAnswer:
      'Nimmt die Spannung der Venenwand ab (Wandspannung ↓), dehnt sich das Gefäß aus und die Venenklappen schließen nicht mehr vollständig (Klappeninsuffizienz). Durch den entstehenden Blutrückfluss steigt der Druck weiter, die Vene sackt aus und bildet geschlängelte Krampfadern (schwere Varikosis).',
    maxPoints: 4,
    keywords: [
      { label: 'Wandspannung sinkt', patterns: ['wandspannung', 'erschlaff', 'dehn'], points: 1 },
      { label: 'Klappen schließen nicht dicht', patterns: ['insuffizienz', 'nicht dicht', 'schliessen nicht'], points: 1 },
      { label: 'Rückfluss / Reflux', patterns: ['rueckfluss', 'reflux', 'stau'], points: 1 },
      { label: 'Varikosis / Krampfadern', patterns: ['varikosis', 'krampfader', 'erweitert'], points: 1 },
    ],
  },
];

const VARIANT_A: PracticeTestVariant = {
  id: 'gefaess-variante-a',
  title: 'Probetest A: Kreislauf, Wandschichten & Vasa Vasorum',
  subtitle: 'Schwerpunkt Folien 1–5 & 9: 10 Single Choice, 10 Multiple Answer, 4 Offene Fragen & 2 Grafiken',
  estimatedMinutes: 20,
  singleChoice: [
    {
      id: 'vsc-a1',
      prompt: 'Welches Gefäß führt sauerstoffarmes Blut vom rechten Ventrikel zur Lunge?',
      options: ['Aorta', 'Vena pulmonalis', 'Arteria pulmonalis', 'Vena cava inferior'],
      correctIndex: 2,
      explanation: 'Im Lungenkreislauf leitet die Arteria pulmonalis O₂-armes Blut aus der rechten Herzkammer in die Lunge.',
    },
    {
      id: 'vsc-a2',
      prompt: 'Was kennzeichnet laut Folie 2 ein Pfortadersystem?',
      options: [
        'Ein direkter Kurzschluss ohne jedes Kapillargebiet',
        'Zwei hintereinandergeschaltete Kapillargebiete',
        'Eine Arterie ohne Tunica media',
        'Eine Vene mit doppelter Aortenklappe',
      ],
      correctIndex: 1,
      explanation: 'Beim Pfortadersystem fließt das Blut durch 2 Kapillargebiete hintereinander.',
    },
    {
      id: 'vsc-a3',
      prompt: 'Welche Struktur kommt laut Folie 3 in der Tunica interna einer Vene vor, aber nicht in einer Arterie?',
      options: ['Endothel', 'Lamina elastica interna', 'Lockeres Bindegewebe', 'Venenklappen'],
      correctIndex: 3,
      explanation: 'Venenklappen sind Einfaltungen der Tunica interna und kommen nur im Venensystem vor.',
    },
    {
      id: 'vsc-a4',
      prompt: 'Während welcher Herzphase speichert die Aorta bei der Windkesselfunktion elastische Energie?',
      options: ['In der Diastole', 'In der Systole', 'Nur während tiefer Einatmung', 'Ausschließlich in den Venolen'],
      correctIndex: 1,
      explanation: 'In der Systole wirft das Herz Blut in die Aorta aus und dehnt deren elastische Wand.',
    },
    {
      id: 'vsc-a5',
      prompt: 'Was passiert bei der Muskelpumpe (Folie 5), wenn sich der Skelettmuskel zusammenzieht?',
      options: [
        'Beide Klappen schließen gleichzeitig',
        'Die obere Klappe schließt und das Blut fließt in den Fuß',
        'Die obere Klappe öffnet, die untere schließt und Blut fließt herzwärts',
        'Die Vene dehnt sich auf das Dreifache aus',
      ],
      correctIndex: 2,
      explanation: 'Der steigende Venendruck öffnet die herzwärts gelegene Klappe und drückt die untere Klappe zu.',
    },
    {
      id: 'vsc-a6',
      prompt: 'Welche Veränderung wird auf Folie 6 direkt bei der Klappeninsuffizienz genannt?',
      options: ['Wandspannung ↑', 'Wandspannung ↓', 'Dicke Tunica media ↑', 'Zusätzliche Perizyten'],
      correctIndex: 1,
      explanation: 'Bei der Klappeninsuffizienz nimmt die Wandspannung ab (Wandspannung ↓), sodass die Klappen nicht dicht schließen.',
    },
    {
      id: 'vsc-a7',
      prompt: 'Welche Gefäße entspringen bei der Gefäßwandversorgung direkt aus dem Arterienlumen (Folie 9)?',
      options: [
        'Vasa Vasorum Externa (VVE)',
        'Vasa Vasorum Interna (VVI)',
        'Venous Vasa Vasorum (VVV)',
        'Arteriovenöse Anastomosen',
      ],
      correctIndex: 1,
      explanation: 'Vasa Vasorum Interna (VVI) zweigen unmittelbar aus dem inneren Arterienlumen ab.',
    },
    {
      id: 'vsc-a8',
      prompt: 'Wohin münden die obere und untere Hohlvene (V. cava superior & inferior)?',
      options: ['Linker Vorhof', 'Rechter Vorhof', 'Linke Kammer', 'Rechte Kammer'],
      correctIndex: 1,
      explanation: 'Beide Hohlvenen führen sauerstoffarmes Körperblut in den rechten Vorhof zurück.',
    },
    {
      id: 'vsc-a9',
      prompt: 'Welcher Kapillartyp besitzt eine lückenhafte Basalmembran (Folie 8)?',
      options: [
        'Kontinuierlicher Typ (A)',
        'Fenestrierter Typ (B)',
        'Diskontinuierlicher Typ (C)',
        'Nur Arteriolen',
      ],
      correctIndex: 2,
      explanation: 'Nur der diskontinuierliche Typ (C) weist neben großen Zelllücken auch eine lückenhafte Basalmembran auf.',
    },
    {
      id: 'vsc-a10',
      prompt: 'Welche Zelle stützt laut Folie 7 das Kapillarbett von außen?',
      options: ['Osteozyt', 'Perizyt', 'Chondroblast', 'Adipozyt'],
      correctIndex: 1,
      explanation: 'Perizyten liegen den Kapillaren außen an und stabilisieren bzw. regulieren das Mikrogefäßnetz.',
    },
  ],
  multipleAnswer: [
    {
      id: 'vma-a1',
      prompt: 'Welche Aussagen zum Lungen- und Körperkreislauf (Folie 1) sind richtig?',
      options: [
        'Der Lungenkreislauf heißt auch kleiner Kreislauf.',
        'Die Lungenvene transportiert sauerstoffreiches Blut zum linken Vorhof.',
        'Der Körperkreislauf beginnt in der rechten Herzkammer.',
        'Die Vena cava inferior drainiert die untere Körperhälfte in den rechten Vorhof.',
      ],
      correctIndices: [0, 1, 3],
      explanation: 'Der Körperkreislauf entspringt aus der LINKEN Herzkammer über die Aorta.',
    },
    {
      id: 'vma-a2',
      prompt: 'Welche Gefäß-Schaltungsprinzipien sind auf Folie 2 dargestellt?',
      options: [
        'Generelles Bauprinzip mit 1 Kapillargebiet',
        'Pfortadersystem mit 2 Kapillargebieten',
        'Arteriovenöse Anastomose als Kurzschluss',
        'Dreifach-Herzklappen-System in Arteriolen',
      ],
      correctIndices: [0, 1, 2],
      explanation: 'Folie 2 zeigt generelles Bauprinzip, Pfortadersystem sowie AV-, arterielle und venöse Anastomosen.',
    },
    {
      id: 'vma-a3',
      prompt: 'Welche Schichten gehören zum Dreischichten-Aufbau von Arterien und Venen?',
      options: [
        'Tunica interna (Intima)',
        'Tunica media (Media)',
        'Tunica externa (Adventitia)',
        'Periost (Knochenhaut)',
      ],
      correctIndices: [0, 1, 2],
      explanation: 'Intima, Media und Adventitia bilden die drei klassischen Gefäßwandschichten.',
    },
    {
      id: 'vma-a4',
      prompt: 'Welche Bestandteile zählt Folie 3 explizit zur Tunica interna der Arterie?',
      options: [
        'Endothel',
        'Lockeres Bindegewebe',
        'Lamina elastica interna',
        'Venenklappen',
      ],
      correctIndices: [0, 1, 2],
      explanation: 'Venenklappen kommen nur in der Intima von Venen vor, nicht in Arterien.',
    },
    {
      id: 'vma-a5',
      prompt: 'Was trifft auf die Windkesselfunktion (Folie 4) zu?',
      options: [
        'Elastische Arterien speichern während der Systole Volumen und Druck.',
        'In der Diastole treibt die elastische Rückstellkraft das Blut weiter.',
        'Sie sorgt für einen gleichmäßigeren, kontinuierlichen Blutfluss.',
        'Sie findet hauptsächlich in Venolen statt.',
      ],
      correctIndices: [0, 1, 2],
      explanation: 'Der Windkesseleffekt ist eine Eigenschaft elastischer Arterien nahe dem Herzen (z. B. Aorta).',
    },
    {
      id: 'vma-a6',
      prompt: 'Welche Ereignisse treten in Schritt 3 (nach Muskelentspannung) der Muskelpumpe auf?',
      options: [
        'Die obere Venenklappe schließt und verhindert Rückfluss.',
        'Die untere Venenklappe öffnet sich.',
        'Das Venensegment füllt sich wieder mit Blut.',
        'Das Blut schießt rückwärts durch die Aortenklappe.',
      ],
      correctIndices: [0, 1, 2],
      explanation: 'Bei Muskelentspannung verhindert die obere Klappe den Rückfluss und die untere lässt Blut nachströmen.',
    },
    {
      id: 'vma-a7',
      prompt: 'Welche Merkmale sind auf Folie 6 bei „Schwere Varikosis“ und „Klappeninsuffizienz“ erkennbar?',
      options: [
        'Erweiterte und unregelmäßig ausgesackte Venenwand',
        'Verminderte Wandspannung (↓)',
        'Blut-Rückfluss nach unten durch undichte Klappen',
        'Völlige Verknöcherung der Tunica media',
      ],
      correctIndices: [0, 1, 2],
      explanation: 'Abnehmende Wandspannung führt zur Insuffizienz mit Reflux und schließlich zu Krampfadern (Varikosis).',
    },
    {
      id: 'vma-a8',
      prompt: 'Welche Strukturen sind auf Folie 7 im Mikrogefäßbett beschriftet?',
      options: ['Arteriole & Venole', 'Kapillaren & Endothelzelle', 'Perizyt & Glatte Gefäßmuskelzelle', 'Hyaliner Knorpel'],
      correctIndices: [0, 1, 2],
      explanation: 'Folie 7 beschriftet Venole, Arteriole, Blutstrom, Kapillaren, Perizyt, Endothelzelle und glatte Gefäßmuskelzelle.',
    },
    {
      id: 'vma-a9',
      prompt: 'Welche Eigenschaften gehören zum kontinuierlichen Kapillartyp (Folie 8)?',
      options: [
        'Durchgehende Basalmembran',
        'Tight junctions und adherens junctions zwischen Endothelzellen',
        'Enge Interzellularspalten',
        'Große Poren (Fenestrae) durch das Endothel',
      ],
      correctIndices: [0, 1, 2],
      explanation: 'Große Poren (Fenestrae) sind das Kennzeichen von Typ B (fenestriert), nicht von Typ A.',
    },
    {
      id: 'vma-a10',
      prompt: 'Welche Aussagen über Vasa Vasorum (Folie 9) sind zutreffend?',
      options: [
        'VVI entspringen direkt aus dem Arterienlumen.',
        'VVE treten von außen in die dicke Gefäßwand ein.',
        'VVV führen venöses Wandblut in eine benachbarte Vene ab.',
        'Nur Kapillaren benötigen eigene Vasa vasorum.',
      ],
      correctIndices: [0, 1, 2],
      explanation: 'Kapillaren sind einschichtig und brauchen keine Vasa vasorum; nur dicke Gefäßwände großer Arterien und Venen besitzen sie.',
    },
  ],
  openQuestions: OPEN_QUESTIONS_A,
  diagramTasks: [DIAGRAM_TASK_CIRCULATION, DIAGRAM_TASK_LAYERS],
};

const VARIANT_B: PracticeTestVariant = {
  id: 'gefaess-variante-b',
  title: 'Probetest B: Kapillartypen, Feinbau & Pathophysiologie',
  subtitle: 'Schwerpunkt Folien 3–8: 10 Single Choice, 10 Multiple Answer, 4 Offene Fragen & 2 Grafiken',
  estimatedMinutes: 20,
  singleChoice: [
    {
      id: 'vsc-b1',
      prompt: 'Welche Wandschicht trennt beim Blutgefäß das Lumen unmittelbar vom Blutstrom?',
      options: ['Endothel der Tunica interna', 'Tunica externa', 'Tunica media', 'Lamina elastica externa'],
      correctIndex: 0,
      explanation: 'Das Endothel als Teil der Tunica interna bildet die innerste glatte Auskleidung am Lumen.',
    },
    {
      id: 'vsc-b2',
      prompt: 'Wie heißen Querverbindungen zwischen benachbarten Arterien oder Venen (Folie 2)?',
      options: ['Fenestrae', 'Anastomosen', 'Vasa vasorum', 'Perizyten'],
      correctIndex: 1,
      explanation: 'Arterielle und venöse Anastomosen bilden Parallel- und Umgehungsverbindungen.',
    },
    {
      id: 'vsc-b3',
      prompt: 'Welcher Kapillartyp besitzt zwar eine durchgehende Basalmembran, aber zahlreiche Endothelporen (Folie 8)?',
      options: [
        'Kontinuierlicher Typ (A)',
        'Fenestrierter Typ (B)',
        'Diskontinuierlicher Typ (C)',
        'Sinusoidaler Pfortader-Typ',
      ],
      correctIndex: 1,
      explanation: 'Der fenestrierte Typ kombiniert eine intakte Basalmembran mit Fenestrae (Poren) im Endothel.',
    },
    {
      id: 'vsc-b4',
      prompt: 'Welche Struktur verhindert während der Diastole im Windkesselmodell, dass Blut ins linke Herz zurückfällt?',
      options: ['Venenklappe', 'Aortenklappe (Taschenklappe)', 'Tight junction', 'Arteriovenöse Anastomose'],
      correctIndex: 1,
      explanation: 'Die Aortenklappe schließt zu Beginn der Diastole dicht ab, sodass der elastische Druck das Blut in den Körper drückt.',
    },
    {
      id: 'vsc-b5',
      prompt: 'Welches Phänomen entsteht, wenn Venenklappen dauerhaft undicht sind und die Venen aussacken?',
      options: ['Windkesseleffekt', 'Schwere Varikosis (Krampfadern)', 'Pfortadersystem', 'Lamina elastica'],
      correctIndex: 1,
      explanation: 'Aus anhaltender Klappeninsuffizienz entsteht eine schwere Varikosis mit erweiterten Krampfadern.',
    },
    {
      id: 'vsc-b6',
      prompt: 'In welchem Organpaar oder Kapillartyp passt der diskontinuierliche Kapillartyp (Sinusoide) am besten?',
      options: ['Gehirn (Blut-Hirn-Schranke)', 'Leber & rotes Knochenmark', 'Skelettmuskel', 'Lungenalveolen'],
      correctIndex: 1,
      explanation: 'Leber, Milz und Knochenmark nutzen diskontinuierliche Kapillaren mit lückenhafter Basalmembran für freien Protein- und Zellübertritt.',
    },
    {
      id: 'vsc-b7',
      prompt: 'Welche Zellen an der Arteriole verengen oder erweitern das Gefäßlumen vor dem Kapillarbett?',
      options: ['Glatte Gefäßmuskelzellen', 'Venenklappen', 'Erythrozyten', 'Adventitia-Fibrozyten'],
      correctIndex: 0,
      explanation: 'Folie 7 zeigt ringförmige glatte Gefäßmuskelzellen um Arteriole und Venole zur Tonusregulation.',
    },
    {
      id: 'vsc-b8',
      prompt: 'Woher stammt das Blut der Vasa Vasorum Externa (VVE)?',
      options: [
        'Direkt aus dem eigenen Arterienlumen',
        'Von außen herantretend über umgebende Gefäße',
        'Aus der Venenklappe',
        'Aus den Fenestrae der Kapillaren',
      ],
      correctIndex: 1,
      explanation: 'VVE treten von außen in die Adventitia und äußere Media großer Blutgefäße ein.',
    },
    {
      id: 'vsc-b9',
      prompt: 'Welcher Abschnitt bildet den Übergang vom Lungenkapillargebiet in den linken Vorhof?',
      options: ['Aorta', 'Lungenarterie (A. pulmonalis)', 'Lungenvene (V. pulmonalis)', 'Obere Hohlvene'],
      correctIndex: 2,
      explanation: 'Die Lungenvenen leiten das sauerstoffreiche Blut aus der Lunge in den linken Vorhof.',
    },
    {
      id: 'vsc-b10',
      prompt: 'Wofür stehen die beiden Abkürzungen auf Folie 8 unter A: „tight & adherens junctions“?',
      options: [
        'Venenklappen-Paare',
        'Zell-Zellkontakte zwischen benachbarten Endothelzellen',
        'Elastische Fasern der Adventitia',
        'Muskelfasern der linken Herzkammer',
      ],
      correctIndex: 1,
      explanation: 'Tight und adherens junctions sind Zell-Zellkontakte, die kontinuierliche Endothelzellen fest miteinander verbinden.',
    },
  ],
  multipleAnswer: [
    {
      id: 'vma-b1',
      prompt: 'Welche der folgenden Gefäße führen im gesunden Körper O₂-ARMES Blut?',
      options: [
        'Arteria pulmonalis (Lungenarterie)',
        'Vena cava superior (obere Hohlvene)',
        'Vena cava inferior (untere Hohlvene)',
        'Aorta',
      ],
      correctIndices: [0, 1, 2],
      explanation: 'Die Aorta führt sauerstoffreiches Blut; Lungenarterie und beide Hohlvenen führen sauerstoffarmes Blut.',
    },
    {
      id: 'vma-b2',
      prompt: 'Welche Aussagen zum Vergleich zwischen Arterie und Vene (Folie 3) sind korrekt?',
      options: [
        'Beide besitzen Tunica interna, Tunica media und Tunica externa.',
        'Die Tunica media ist in der Arterie viel kräftiger als in der Vene.',
        'Nur die Vene zeigt Venenklappen in der Intima.',
        'Die Arterie besitzt keine Lamina elastica interna.',
      ],
      correctIndices: [0, 1, 2],
      explanation: 'Folie 3 beschriftet die Lamina elastica interna ausdrücklich sowohl bei der Arterie als auch bei der Vene.',
    },
    {
      id: 'vma-b3',
      prompt: 'Welche Vorteile bietet die Windkesselfunktion für den Organismus?',
      options: [
        'Glättung des stoßweisen Herz-Auswurfs',
        'Aufrechterhaltung des Blutflusses während der Diastole',
        'Speicherung von Druckenergie in elastischen Arterienwänden',
        'Komplette Umgehung des Lungenkreislaufs',
      ],
      correctIndices: [0, 1, 2],
      explanation: 'Die Windkesselfunktion glättet Druck und Fluss über Systole und Diastole.',
    },
    {
      id: 'vma-b4',
      prompt: 'Welche Aussagen zur Muskelpumpe (Folien 5–6) stimmen?',
      options: [
        'Bei Muskelanspannung ist die obere Klappe geöffnet und die untere geschlossen.',
        'Bei Muskelentspannung ist die obere Klappe geschlossen und die untere geöffnet.',
        'Sie wirkt der Schwerkraft beim venösen Rücktransport aus den Beinen entgegen.',
        'Sie funktioniert ohne Beteiligung von Skelettmuskeln.',
      ],
      correctIndices: [0, 1, 2],
      explanation: 'Die Kompression durch umliegende Skelettmuskeln treibt die Venenpumpe an.',
    },
    {
      id: 'vma-b5',
      prompt: 'Welche Kennzeichen treffen auf den diskontinuierlichen Kapillartyp (Folie 8 C) zu?',
      options: [
        'Lückenhafte Basalmembran',
        'Große inter- und intrazelluläre Lücken',
        'Breiter interzellulärer Spalt',
        'Völlig geschlossener Zellkontakt ohne Spalten',
      ],
      correctIndices: [0, 1, 2],
      explanation: 'Typ C maximiert die Durchlässigkeit durch lückenhafte Basalmembran und große Endothelspalten.',
    },
    {
      id: 'vma-b6',
      prompt: 'Welche Kennzeichen treffen auf den fenestrierten Kapillartyp (Folie 8 B) zu?',
      options: [
        'Durchgehende Basalmembran',
        'Große Poren (Fenestrae) im Endothel',
        'Vorhandene Interzellularspalten',
        'Dicke Tunica media mit 10 Muskellagen',
      ],
      correctIndices: [0, 1, 2],
      explanation: 'Kapillaren besitzen keine Tunica media; Typ B hat eine durchgehende Basalmembran und Fenestrae.',
    },
    {
      id: 'vma-b7',
      prompt: 'Was trifft auf die drei Vasa-Vasorum-Begriffe von Folie 9 zu?',
      options: [
        'VVI versorgt die Gefäßwand ausgehend vom Arterienlumen.',
        'VVE dringt von der Außenseite in die Gefäßwand ein.',
        'VVV sammelt das Blut aus der Wand in eine begleitende Vene.',
        'Alle drei Begriffe bezeichnen Herzklappen.',
      ],
      correctIndices: [0, 1, 2],
      explanation: 'VVI, VVE und VVV beschreiben Zufluss und venösen Abfluss der Gefäßwandversorgung.',
    },
    {
      id: 'vma-b8',
      prompt: 'Welche Bestandteile gehören laut Folie 8 unter A zu einer kontinuierlichen Kapillare?',
      options: [
        'Endothelzelle mit Zellkern',
        'Lumen',
        'Basalmembran',
        'Venenklappe',
      ],
      correctIndices: [0, 1, 2],
      explanation: 'In Kapillaren gibt es keine Venenklappen; Folie 8 zeigt Lumen, Endothelzelle mit Zellkern und Basalmembran.',
    },
    {
      id: 'vma-b9',
      prompt: 'Welche Effekte hat eine funktionierende arterielle/venöse Anastomose?',
      options: [
        'Bildung von Umgehungswegen (Kollateralkreisläufen)',
        'Aufrechterhaltung der Gewebeversorgung bei lokalem Engpass',
        'Vernetzung mehrerer paralleler Gefäße',
        'Unterbrechung des Lungenkreislaufs',
      ],
      correctIndices: [0, 1, 2],
      explanation: 'Anastomosen schaffen redundante Sicherheitsverbindungen zwischen parallelen Blutgefäßen.',
    },
    {
      id: 'vma-b10',
      prompt: 'Welche Gefäßabschnitte zählen zur Endstrombahn / Mikrozirkulation (Folie 7)?',
      options: ['Arteriole', 'Kapillaren', 'Venole', 'Vena cava superior'],
      correctIndices: [0, 1, 2],
      explanation: 'Die V. cava superior ist eine der größten Körpervenen, nicht Teil des Mikrokapillarbetts.',
    },
  ],
  openQuestions: OPEN_QUESTIONS_B,
  diagramTasks: [DIAGRAM_TASK_CAPILLARIES, DIAGRAM_TASK_LAYERS],
};

const VARIANT_C: PracticeTestVariant = createRandomizedVariantFromPool(
  [VARIANT_A, VARIANT_B],
  1
);

export const VASCULAR_LEARNING_UNIT: LearningUnitContent = {
  unitCode: 'Lerneinheit 03 · Anatomie',
  summaryKind: 'vascular',
  summaryTitle: 'Gefäßsystem & Feinbau der Blutgefäße',
  summaryBadge: 'Lernzusammenfassung · 5 Kapitel',
  heroImageUrl: '/src/assets/images/anatomy_vascular_hero_1797083167166.jpg',
  heroImageAlt:
    'Anatomische Illustration des menschlichen Gefäßsystems mit Herzquerschnitt, Arterie, Vene mit Klappe und Kapillarnetz',
  quickTileSummarySubtitle: 'Kreislauf, Windkessel & 3 Kapillartypen',
  audioUrl: '/assets/aistudio/Thialer_Gefaesse.mp3',
  audioTitle: 'Thialer Audio-Erklärung: Gefäßsystem & Feinbau der Blutgefäße',
  audioDurationLabel: '43:36',
  audioChapters: [
    {
      timeSec: 0,
      label: '01 · Lungen- & Körperkreislauf (Folie 1)',
      description: 'Kleiner & großer Kreislauf, Herzkammern, Aorta, Hohlvenen & Lungengefäße.',
    },
    {
      timeSec: 285,
      label: '02 · Blutgefäße, Pfortader & Anastomosen (Folie 2)',
      description: '1 vs. 2 Kapillargebiete sowie arteriovenöse, arterielle und venöse Anastomosen.',
    },
    {
      timeSec: 580,
      label: '03 · Feinbau: Arterie vs. Vene (Folie 3)',
      description: 'Tunica interna (Intima), Tunica media (Media) und Tunica externa (Adventitia).',
    },
    {
      timeSec: 870,
      label: '04 · Arterie & Windkesselfunktion (Folie 4)',
      description: 'Systolische Dehnung, diastolische Rückstellung & gleichmäßiger Blutstrom.',
    },
    {
      timeSec: 1160,
      label: '05 · Vene, Venenklappen & Muskelpumpe (Folie 5)',
      description: 'Alle 3 Phasen des venösen Rückstroms durch Skelettmuskulatur und Klappen.',
    },
    {
      timeSec: 1455,
      label: '06 · Gesunde Klappen, Insuffizienz & Varikosis (Folie 6)',
      description: 'Wandspannung ↓, Reflux und Entwicklung von Krampfadern.',
    },
    {
      timeSec: 1745,
      label: '07 · Kapillarbett, Endothel & Perizyten (Folie 7)',
      description: 'Blutstrom von Arteriole über Kapillaren zu Venole & beteiligte Zellen.',
    },
    {
      timeSec: 2040,
      label: '08 · Die 3 Kapillartypen A, B, C (Folie 8)',
      description: 'Kontinuierlich, fenestriert und diskontinuierlich im direkten Vergleich.',
    },
    {
      timeSec: 2325,
      label: '09 · Gefäßwand-Versorgung: Vasa Vasorum (Folie 9)',
      description: 'Vasa Vasorum Interna (VVI), Externa (VVE) & Venous Vasa Vasorum (VVV).',
    },
  ],
  videoUrl: 'https://www.youtube.com/watch?v=7vKPToC-oeY',
  videoTitle: 'Animation: Windkesselfunktion der Arterien (Folie 4)',
  videoNote:
    'Die komplette Thialer-Audio-Erklärung (43:36 Min.), alle 9 Unterrichtsfolien sowie die Original-Animation aus Folie 4 („Windkesselfunktion“) stehen hier direkt bereit.',
  slides: VASCULAR_SLIDES,
  mindmapExternalUrl: 'https://notebooklm.link.google/vawem59nnNoO',
  mindmapExternalLabel: 'Mindmap in NotebookLM öffnen',
  mindmapRoot: VASCULAR_MINDMAP,
  summaryIntro:
    'In dieser Einheit lernst du das menschliche Gefäßsystem in 5 logisch geordneten Kapiteln: vom großen und kleinen Blutkreislauf über den 3-Schichten-Wandbau, Windkesselfunktion und Muskelpumpe bis zu den 3 Kapillartypen und den Vasa vasorum.',
  summarySections: VASCULAR_SUMMARY_SECTIONS,
  flashcardDecks: VASCULAR_FLASHCARD_DECKS,
  practiceTests: [VARIANT_A, VARIANT_B, VARIANT_C],
  sourceNote:
    'Fachlich geprüfte Lernzusammenfassung der Lerneinheit „Gefäßsystem & Feinbau der Blutgefäße“ (Klasse 3BT1 · Anatomie).',
};
