import type {
  DiagramLabelTask,
  FlashcardDeck,
  LearningUnitContent,
  MindmapNode,
  PracticeTestVariant,
  SlideItem,
} from '../types';
import { createRandomizedVariantFromPool } from '../utils/practiceVariantGenerator';

const HERO_HEART_IMAGE = '/src/assets/images/anatomy_heart_hero_1797258882915.jpg';
const NOTEBOOK_MEDIA_AND_MINDMAP_URL = 'https://notebooklm.link.google/RgAEht0D9WpL';

const SLIDES: SlideItem[] = [
  {
    id: 'herz-s1',
    slideNumber: 1,
    title: 'Folie 01 · Bau des Herzen (Überblick & Lage)',
    imageUrl: '/assets/aistudio/85a2f9395d5f4b048f8e5ec72e388b7a-0_f6ceb715.png',
    audioStartSec: 0,
    takeaways: [
      'Das Herz liegt im Brustkorb (Mediastinum) zwischen den beiden Lungenflügeln, zu rund zwei Dritteln links der Körpermitte.',
      'Die Herzspitze (Apex cordis) weist schräg nach vorne unten links; oben entspringen die großen Gefäßstämme.',
      'Blau dargestellt sind sauerstoffarme Gefäße (Hohlvenen, Lungenarterien), rot sauerstoffreiche Gefäße (Aorta, Lungenvenen).',
    ],
  },
  {
    id: 'herz-s2',
    slideNumber: 2,
    title: 'Folie 02 · Herzwandschichten (Endokard bis Perikard)',
    imageUrl: '/assets/aistudio/85a2f9395d5f4b048f8e5ec72e388b7a-1_5d910485.png',
    audioStartSec: 385,
    takeaways: [
      'Endokard (Herzinnenhaut): kleidet alle Herzhöhlen glatt aus und bildet die Herzklappen.',
      'Myokard (Herzmuskelschicht): kräftigste Schicht für die Pumparbeit — links rund 3× dicker als rechts wegen des hohen Widerstands im Körperkreislauf.',
      'Epikard & Perikard: das Epikard überzieht das Herz außen (inneres Blatt des Herzbeutels), das Perikard bildet den äußeren schützenden Herzbeutel mit Perikardspalt.',
    ],
  },
  {
    id: 'herz-s3',
    slideNumber: 3,
    title: 'Folie 03 · Die 4 Herzhöhlen & Septum',
    imageUrl: '/assets/aistudio/85a2f9395d5f4b048f8e5ec72e388b7a-2_ecf7169b.png',
    audioStartSec: 770,
    takeaways: [
      'Merke die Patientensicht: Anatomisch rechts steht in der Frontansicht links im Bild (Atrium dextrum & Ventriculus dexter).',
      'Atrium dextrum (rechter Vorhof) und Ventriculus dexter (rechte Kammer) pumpen O₂-armes Blut Richtung Lunge.',
      'Atrium sinistrum (linker Vorhof) und Ventriculus sinister (linke Kammer) pumpen O₂-reiches Blut in die Aorta; das muskulöse Septum trennt beide Hälften dicht.',
    ],
  },
  {
    id: 'herz-s4',
    slideNumber: 4,
    title: 'Folie 04 · Große Gefäße am Herzen',
    imageUrl: '/assets/aistudio/85a2f9395d5f4b048f8e5ec72e388b7a-3_a58af837.png',
    audioStartSec: 1155,
    takeaways: [
      'Vena cava superior & inferior bringen sauerstoffarmes Blut aus oberem und unterem Körper in den rechten Vorhof.',
      'Aus dem Aortenbogen zweigen Arterien für obere Extremität (Arme) und Kopf-Halsarterien ab, bevor das Gefäß als Bauchaorta absteigt.',
      'Rechte/linke Pulmonalarterien führen O₂-arm zur Lunge; rechte/linke Pulmonalvenen bringen O₂-reiches Blut zurück; Koronargefäße versorgen das Herz selbst.',
    ],
  },
  {
    id: 'herz-s5',
    slideNumber: 5,
    title: 'Folie 05 · Die 4 Herzklappen im Längsschnitt',
    imageUrl: '/assets/aistudio/85a2f9395d5f4b048f8e5ec72e388b7a-4_84c7d0b0.png',
    audioStartSec: 1540,
    takeaways: [
      'Segelklappen (AV-Klappen) zwischen Vorhof und Kammer: rechts Trikuspidalklappe (3 Segel), links Mitralklappe / Bikuspidalklappe (2 Segel).',
      'Taschenklappen zwischen Kammer und Ausflussgefäß: rechts Pulmonalklappe, links Aortenklappe (je 3 halbmondförmige Taschen).',
      'Alle 4 Klappen wirken als reine Einwegventile und verhindern einen Blutrückfluss.',
    ],
  },
  {
    id: 'herz-s6',
    slideNumber: 6,
    title: 'Folie 06 · Herzklappen-Aufsicht & Sehnenfäden-Mechanik',
    imageUrl: '/assets/aistudio/85a2f9395d5f4b048f8e5ec72e388b7a-5_19f99183.png',
    audioStartSec: 1925,
    takeaways: [
      'In der Klappenebene liegen alle 4 Herzklappen auf einer Höhe (vorne Pulmonal- & Aortenklappe, dahinter Trikuspidal- & Mitralklappe).',
      'Geöffnete Segelklappe: Sehnenfäden (Chordae tendineae) sind erschlafft, Blut strömt aus dem Vorhof in die Kammer.',
      'Geschlossene Segelklappe (Systole): Sehnenfäden und Papillarmuskel der Herzkammer spannen an und verhindern ein Durchschlagen der Segel in den Vorhof.',
    ],
  },
  {
    id: 'herz-s7',
    slideNumber: 7,
    title: 'Folie 07 · Blutfluss durch beide Herzhälften',
    imageUrl: '/assets/aistudio/85a2f9395d5f4b048f8e5ec72e388b7a-6_ea8f8be8.png',
    audioStartSec: 2310,
    takeaways: [
      'Rechtsweg: Obere/untere Hohlvene → Rechter Vorhof → Trikuspidalklappe → Rechte Kammer → Pulmonalklappe → Pulmonalarterie → Lunge.',
      'Linksweg: Lungenvene → Linker Vorhof → Mitralklappe → Linke Kammer → Aortenklappe → Aorta → Körper.',
      'Das Septum verhindert strikt jede Vermischung von sauerstoffarmem und sauerstoffreichem Blut.',
    ],
  },
  {
    id: 'herz-s8',
    slideNumber: 8,
    title: 'Folie 08 · Blutkreislauf & Tiervergleich der Kreislaufsysteme',
    imageUrl: '/assets/aistudio/85a2f9395d5f4b048f8e5ec72e388b7a-7_d4ef5697.png',
    audioStartSec: 2695,
    takeaways: [
      'Lungenkreislauf (kleiner Kreislauf) tauscht CO₂ gegen O₂ in der Lunge; Körperkreislauf (großer Kreislauf) versorgt Kopf und gesamten Körper.',
      'Gliederfüßer/Weichtiere: offenes Kreislaufsystem mit Hämolymphe ohne geschlossenes Kapillarnetz.',
      'Fische: einfacher Kreislauf über Kiemen (Herz → Kiemen → Körper); Reptilien: doppelter Kreislauf mit unvollständig getrennter Herzkammer (Mischblut).',
    ],
  },
  {
    id: 'herz-s9',
    slideNumber: 9,
    title: 'Folie 09 · Herzzyklus: Systole, Diastole & Druckkurve',
    imageUrl: '/assets/aistudio/85a2f9395d5f4b048f8e5ec72e388b7a-8_f42ba764.png',
    audioStartSec: 3080,
    takeaways: [
      'Systole = Anspannungsphase + Austreibungsphase (angespanntes Myokard, Pulmonal- & Aortenklappe geöffnet, Segelklappen zu).',
      'Diastole = Entspannungsphase + Füllungsphase (entspanntes Myokard, Trikuspidal- & Mitralklappe geöffnet, Taschenklappen zu).',
      'Druckwerte links (Folie 9): linker Vorhof ~0–12 mmHg, linke Kammer ~2–125 mmHg, Aorta ~80–120 mmHg (Windkesseldruck fällt diastolisch nicht auf 0).',
    ],
  },
  {
    id: 'herz-s10',
    slideNumber: 10,
    title: 'Folie 10 · Erregungsleitungssystem des Herzens',
    imageUrl: '/assets/aistudio/85a2f9395d5f4b048f8e5ec72e388b7a-9_9a4db72b.png',
    audioStartSec: 3465,
    takeaways: [
      'Das Herz arbeitet autonom (Myogene Autonomie): Der Sinusknoten im rechten Vorhof ist der primäre Schrittmacher.',
      'Reizleitungsweg: Sinusknoten → AV-Knoten (kurze Verzögerung, damit Vorhöfe erst auswerfen) → His-Bündel.',
      'Vom His-Bündel teilt sich das Signal in den rechten und linken Kammerschenkel bis zu den Purkinje-Fasern in beiden Kammern.',
    ],
  },
  {
    id: 'herz-s11',
    slideNumber: 11,
    title: 'Folie 11 · Blutversorgung des Herzens (Koronargefäße)',
    imageUrl: '/assets/aistudio/85a2f9395d5f4b048f8e5ec72e388b7a-10_e44ecf68.png',
    audioStartSec: 3850,
    takeaways: [
      'Der Herzmuskel kann seinen Sauerstoff nicht direkt aus dem Blut in den Herzhöhlen beziehen — er braucht eigene Herzkranzgefäße.',
      'Arteriell direkt oberhalb der Aortenklappe: linke Herzkranzarterie (A. coronaria sinistra) und rechte Herzkranzarterie (A. coronaria dextra) bis zur Herzspitze.',
      'Venöser Abfluss über große (V. cardiaca magna), mittlere (V. cardiaca media) und kleine Herzvene (V. cardiaca parva) in den Koronarvenensinus (Sinus coronarius) → rechter Vorhof.',
    ],
  },
];

const DIAGRAM_TASKS: DiagramLabelTask[] = [
  {
    id: 'hd-diag-layers-chambers',
    title: 'Grafik 1 · Herzwandschichten & 4 Herzhöhlen (Folie 2 & 3)',
    instruction:
      'Ordne alle Herzhöhlen, das Septum sowie die Schichten der Herzwand (innen nach außen) den 8 Markierungen zu.',
    diagram: 'heart_layers_chambers',
    pins: [
      {
        id: 'hc-p1',
        number: 1,
        x: 30,
        y: 34,
        correctLabel: 'Atrium dextrum (rechter Vorhof)',
        hint: 'Anatomisch rechts = im Bild links oben; hier münden obere und untere Hohlvene.',
      },
      {
        id: 'hc-p2',
        number: 2,
        x: 31,
        y: 66,
        correctLabel: 'Ventriculus dexter (rechte Kammer)',
        hint: 'Unter dem rechten Vorhof mit dünnerer Muskelwand für den Lungenkreislauf.',
      },
      {
        id: 'hc-p3',
        number: 3,
        x: 45.5,
        y: 50,
        correctLabel: 'Septum (Herzscheidewand)',
        hint: 'Kräftige muskulöse Trennwand zwischen rechter und linker Herzhälfte.',
      },
      {
        id: 'hc-p4',
        number: 4,
        x: 56,
        y: 33,
        correctLabel: 'Atrium sinistrum (linker Vorhof)',
        hint: 'Im Bild rechts oben; nimmt das O₂-reiche Blut aus den Lungenvenen auf.',
      },
      {
        id: 'hc-p5',
        number: 5,
        x: 56,
        y: 67,
        correctLabel: 'Ventriculus sinister (linke Kammer)',
        hint: 'Im Bild rechts unten; besitzt die dickste Muskelschicht für die Aorta.',
      },
      {
        id: 'hc-p6',
        number: 6,
        x: 84,
        y: 25,
        correctLabel: 'Endokard (Herzinnenhaut)',
        hint: 'Innerste glatte Auskleidung der Herzhöhlen und Grundbaustein der Klappen.',
      },
      {
        id: 'hc-p7',
        number: 7,
        x: 84,
        y: 47,
        correctLabel: 'Myokard (Herzmuskelschicht)',
        hint: 'Mittlere, kräftigste Muskelschicht für Kontraktion und Pumpdruck.',
      },
      {
        id: 'hc-p8',
        number: 8,
        x: 84,
        y: 69,
        correctLabel: 'Epikard & Perikard (Außenhaut & Herzbeutel)',
        hint: 'Äußerste Schutzschichten mit schmalem Gleitspalt (Perikardspalt).',
      },
    ],
    labelPool: [
      'Atrium dextrum (rechter Vorhof)',
      'Ventriculus dexter (rechte Kammer)',
      'Septum (Herzscheidewand)',
      'Atrium sinistrum (linker Vorhof)',
      'Ventriculus sinister (linke Kammer)',
      'Endokard (Herzinnenhaut)',
      'Myokard (Herzmuskelschicht)',
      'Epikard & Perikard (Außenhaut & Herzbeutel)',
    ],
  },
  {
    id: 'hd-diag-vessels',
    title: 'Grafik 2 · Große Gefäße am Herzen (Folie 4 & 7)',
    instruction:
      'Beschrifte alle ein- und austretenden großen Herzgefäße inklusive der oberen Äste des Aortenbogens.',
    diagram: 'heart_vessels',
    pins: [
      {
        id: 'hv-p1',
        number: 1,
        x: 31,
        y: 23,
        correctLabel: 'Vena cava superior',
        hint: 'Obere Hohlvene; führt O₂-armes Blut aus Kopf und Armen zum rechten Vorhof.',
      },
      {
        id: 'hv-p2',
        number: 2,
        x: 53,
        y: 10,
        correctLabel: 'Kopf-Hals- & Armarterien (obere Extremität)',
        hint: 'Drei große Äste direkt oben auf dem Aortenbogen.',
      },
      {
        id: 'hv-p3',
        number: 3,
        x: 50,
        y: 28,
        correctLabel: 'Aorta (Aortenbogen)',
        hint: 'Größte Schlagader des Körpers mit charakteristischem Bogen nach links.',
      },
      {
        id: 'hv-p4',
        number: 4,
        x: 70,
        y: 38,
        correctLabel: 'Pulmonalarterien (Lungenarterien)',
        hint: 'Führen O₂-armes Blut aus der rechten Kammer nach rechts und links in die Lunge.',
      },
      {
        id: 'hv-p5',
        number: 5,
        x: 74,
        y: 55,
        correctLabel: 'Pulmonalvenen (Lungenvenen)',
        hint: 'Führen O₂-reiches Blut aus der Lunge in den linken Vorhof.',
      },
      {
        id: 'hv-p6',
        number: 6,
        x: 31,
        y: 81,
        correctLabel: 'Vena cava inferior',
        hint: 'Untere Hohlvene; sammelt Blut aus Bauch, Becken und Beinen.',
      },
      {
        id: 'hv-p7',
        number: 7,
        x: 58,
        y: 84,
        correctLabel: 'Bauchaorta (absteigende Aorta)',
        hint: 'Führt O₂-reiches Blut senkrecht abwärts in den Rumpf und die Beine.',
      },
    ],
    labelPool: [
      'Vena cava superior',
      'Kopf-Hals- & Armarterien (obere Extremität)',
      'Aorta (Aortenbogen)',
      'Pulmonalarterien (Lungenarterien)',
      'Pulmonalvenen (Lungenvenen)',
      'Vena cava inferior',
      'Bauchaorta (absteigende Aorta)',
    ],
  },
  {
    id: 'hd-diag-valves',
    title: 'Grafik 3 · Herzklappen in Aufsicht & Klappenmechanik (Folie 5 & 6)',
    instruction:
      'Benenne alle 4 Klappen in der Klappenebene (links) sowie die Haltestrukturen einer geschlossenen Segelklappe (rechts).',
    diagram: 'heart_valves',
    pins: [
      {
        id: 'hvl-p1',
        number: 1,
        x: 37,
        y: 26,
        correctLabel: 'Trikuspidalklappe (3 Segel)',
        hint: 'Große rechtsseitige Segelklappe zwischen rechtem Vorhof und rechter Kammer.',
      },
      {
        id: 'hvl-p2',
        number: 2,
        x: 19,
        y: 41,
        correctLabel: 'Pulmonalklappe (Taschenklappe)',
        hint: 'Ganz vorne links gelegene Taschenklappe vor dem Lungenkreislauf.',
      },
      {
        id: 'hvl-p3',
        number: 3,
        x: 31,
        y: 47,
        correctLabel: 'Aortenklappe (Taschenklappe)',
        hint: 'Zentrale Taschenklappe mit drei Taschen am Ursprung der Aorta.',
      },
      {
        id: 'hvl-p4',
        number: 4,
        x: 41,
        y: 69,
        correctLabel: 'Mitralklappe / Bikuspidalklappe (2 Segel)',
        hint: 'Linksseitige Segelklappe mit zwei großen Segeln (Bischofsmützenform).',
      },
      {
        id: 'hvl-p5',
        number: 5,
        x: 78,
        y: 30,
        correctLabel: 'Klappensegel (Segelklappe)',
        hint: 'Schließen während der Systole dicht gegeneinander ab.',
      },
      {
        id: 'hvl-p6',
        number: 6,
        x: 74,
        y: 51,
        correctLabel: 'Sehnenfäden (Chordae tendineae)',
        hint: 'Gespannte Haltefäden, die das Umschlagen der Segel in den Vorhof verhindern.',
      },
      {
        id: 'hvl-p7',
        number: 7,
        x: 84,
        y: 75,
        correctLabel: 'Papillarmuskel der Herzkammer',
        hint: 'Muskelzapfen der Kammerwand, an dem die Sehnenfäden ansetzen.',
      },
    ],
    labelPool: [
      'Trikuspidalklappe (3 Segel)',
      'Pulmonalklappe (Taschenklappe)',
      'Aortenklappe (Taschenklappe)',
      'Mitralklappe / Bikuspidalklappe (2 Segel)',
      'Klappensegel (Segelklappe)',
      'Sehnenfäden (Chordae tendineae)',
      'Papillarmuskel der Herzkammer',
    ],
  },
  {
    id: 'hd-diag-conduction',
    title: 'Grafik 4 · Erregungsleitungssystem des Herzens (Folie 10)',
    instruction:
      'Verfolge den elektrischen Impuls vom primären Schrittmacher bis in die Arbeitsmuskulatur der Kammern.',
    diagram: 'heart_conduction',
    pins: [
      {
        id: 'hco-p1',
        number: 1,
        x: 34,
        y: 27,
        correctLabel: 'Sinusknoten',
        hint: 'Primärer Taktgeber in der Wand des rechten Vorhofs.',
      },
      {
        id: 'hco-p2',
        number: 2,
        x: 41,
        y: 42,
        correctLabel: 'AV-Knoten',
        hint: 'Atrioventrikularknoten am Boden des rechten Vorhofs; bremst den Impuls kurz ab.',
      },
      {
        id: 'hco-p3',
        number: 3,
        x: 52,
        y: 47,
        correctLabel: 'His-Bündel',
        hint: 'Einzige elektrische Brücke durch die isolierende Klappenebene ins Septum.',
      },
      {
        id: 'hco-p4',
        number: 4,
        x: 41,
        y: 66,
        correctLabel: 'Rechter Kammerschenkel',
        hint: 'Leitet die Erregung entlang der rechten Septumseite zur rechten Kammer.',
      },
      {
        id: 'hco-p5',
        number: 5,
        x: 58,
        y: 62,
        correctLabel: 'Linker Kammerschenkel',
        hint: 'Leitet die Erregung entlang der linken Septumseite zur linken Kammer.',
      },
      {
        id: 'hco-p6',
        number: 6,
        x: 64,
        y: 78,
        correctLabel: 'Purkinje-Fasern',
        hint: 'Feinste Endverzweigungen direkt an der Arbeitsmuskulatur der Herzkammern.',
      },
    ],
    labelPool: [
      'Sinusknoten',
      'AV-Knoten',
      'His-Bündel',
      'Rechter Kammerschenkel',
      'Linker Kammerschenkel',
      'Purkinje-Fasern',
    ],
  },
  {
    id: 'hd-diag-coronary',
    title: 'Grafik 5 · Herzkranzgefäße & Blutversorgung (Folie 11)',
    instruction:
      'Beschrifte Arterien (Vorderansicht links) und Venen samt Koronarvenensinus (Hinteransicht rechts).',
    diagram: 'heart_coronary_cycle',
    pins: [
      {
        id: 'hcr-p1',
        number: 1,
        x: 16,
        y: 42,
        correctLabel: 'Rechte Herzkranzarterie (A. coronaria dextra)',
        hint: 'Entspringt aus der Aortenbasis rechts und zieht um den rechten Herzrand.',
      },
      {
        id: 'hcr-p2',
        number: 2,
        x: 36,
        y: 38,
        correctLabel: 'Linke Herzkranzarterie (A. coronaria sinistra)',
        hint: 'Versorgt vor allem die muskelstarke linke Kammer und vordere Scheidewand.',
      },
      {
        id: 'hcr-p3',
        number: 3,
        x: 34,
        y: 83,
        correctLabel: 'Herzspitze (Apex cordis)',
        hint: 'Unteres spitz zulaufendes Ende der linken Herzkammer.',
      },
      {
        id: 'hcr-p4',
        number: 4,
        x: 62,
        y: 46,
        correctLabel: 'Große Herzvene (V. cardiaca magna)',
        hint: 'Sammelt venöses Blut von der Vorderseite und zieht nach hinten links zum Sinus.',
      },
      {
        id: 'hcr-p5',
        number: 5,
        x: 76,
        y: 54,
        correctLabel: 'Koronarvenensinus (Sinus coronarius)',
        hint: 'Breites Sammelgefäß auf der Herzrückseite, das in den rechten Vorhof mündet.',
      },
      {
        id: 'hcr-p6',
        number: 6,
        x: 84,
        y: 68,
        correctLabel: 'Mittlere & kleine Herzvene (V. cardiaca media / parva)',
        hint: 'Verlaufen auf der Hinterwand bzw. am rechten Rand in Richtung Koronarvenensinus.',
      },
    ],
    labelPool: [
      'Rechte Herzkranzarterie (A. coronaria dextra)',
      'Linke Herzkranzarterie (A. coronaria sinistra)',
      'Herzspitze (Apex cordis)',
      'Große Herzvene (V. cardiaca magna)',
      'Koronarvenensinus (Sinus coronarius)',
      'Mittlere & kleine Herzvene (V. cardiaca media / parva)',
    ],
  },
];

const HEART_MINDMAP: MindmapNode = {
  id: 'hm-root',
  title: 'Bau des Herzens (Alle 11 Folien)',
  summary:
    'Das Herz ist ein faustgroßer Hohlmuskel im Mediastinum zwischen den Lungenflügeln. Es pumpt als Druck-Saug-Pumpe durch zwei getrennte Kreisläufe (Lungen- & Körperkreislauf).',
  children: [
    {
      id: 'hm-wand',
      title: '1. Lage, Herzwand & Höhlen',
      summary:
        '3 Herzwandschichten (innen → außen) + Herzbeutel und 4 strikt durch das Septum getrennte Herzhöhlen.',
      children: [
        {
          id: 'hm-wand-layers',
          title: 'Endokard · Myokard · Epikard · Perikard',
          summary:
            'Endokard kleidet Höhlen aus & bildet Klappen. Myokard ist der Herzmuskel (links viel dicker als rechts). Epikard liegt außen auf, Perikard umschließt alles mit schützendem Perikardspalt.',
        },
        {
          id: 'hm-wand-chambers',
          title: '4 Herzhöhlen & Septum',
          summary:
            'Rechts (im Bild links): Atrium dextrum + Ventriculus dexter (O₂-arm). Links (im Bild rechts): Atrium sinistrum + Ventriculus sinister (O₂-reich). Septum = Herzscheidewand.',
        },
      ],
    },
    {
      id: 'hm-vessels',
      title: '2. Große Gefäße & Kreisläufe',
      summary:
        'Venen führen stets ZUM Herzen, Arterien stets VOM Herzen WEG — unabhängig vom O₂-Gehalt!',
      children: [
        {
          id: 'hm-vessels-big',
          title: 'Hohlvenen, Aorta & Pulmonalgefäße',
          summary:
            'V. cava superior/inferior (O₂-arm → rechter Vorhof) · Pulmonalarterien (O₂-arm → Lunge) · Pulmonalvenen (O₂-reich → linker Vorhof) · Aortenbogen (Kopf-Hals- & Armarterien / obere Extremität) → Bauchaorta.',
        },
        {
          id: 'hm-vessels-evo',
          title: 'Blutkreislauf & Tiervergleich',
          summary:
            'Mensch: geschlossener doppelter Kreislauf. Gliederfüßer/Weichtiere: offener Kreislauf mit Hämolymphe. Fische: einfacher Kiemenkreislauf. Reptilien: doppelter Kreislauf mit unvollständig getrennter Kammer.',
        },
      ],
    },
    {
      id: 'hm-valves',
      title: '3. Herzklappen & Mechanik',
      summary:
        '4 Einwegventile in der Klappenebene erzwingen den gerichteten Blutstrom ohne Rückfluss.',
      children: [
        {
          id: 'hm-valves-av',
          title: 'Segelklappen (Trikuspidal & Mitral)',
          summary:
            'Trikuspidalklappe (3 Segel, rechts) und Mitralklappe / Bikuspidalklappe (2 Segel, links). Verankert über Sehnenfäden (Chordae tendineae) an den Papillarmuskeln — bei Verschluss gespannt, bei Öffnung erschlafft.',
        },
        {
          id: 'hm-valves-semi',
          title: 'Taschenklappen (Pulmonal & Aorta)',
          summary:
            'Pulmonalklappe (Ausgang rechte Kammer) und Aortenklappe (Ausgang linke Kammer) schließen passiv durch Rückstrom-Druck zu Beginn der Diastole.',
        },
      ],
    },
    {
      id: 'hm-cycle',
      title: '4. Herzzyklus & Druckkurve',
      summary:
        'Wechsel von Kontraktion (Systole) und Erschlaffung (Diastole) im Rhythmus der Klappenöffnung.',
      children: [
        {
          id: 'hm-cycle-sys',
          title: 'Systole (Anspannung & Austreibung)',
          summary:
            'Myokard spannt an: erst Anspannungsphase (alle 4 Klappen zu), dann Austreibungsphase (Pulmonal- & Aortenklappe offen, linke Kammer & Aorta ~120–125 mmHg).',
        },
        {
          id: 'hm-cycle-dia',
          title: 'Diastole (Entspannung & Füllung)',
          summary:
            'Myokard entspannt: Taschenklappen schließen, Trikuspidal- & Mitralklappe öffnen → Kammern füllen sich (Druck sinkt links nahe 0–5 mmHg, Aorta bleibt dank Windkessel bei ~80 mmHg).',
        },
      ],
    },
    {
      id: 'hm-conduction',
      title: '5. Erregungsleitung & Herzkranzgefäße',
      summary:
        'Autonome Taktgebung durch eigene Schrittmacher und Eigenblutversorgung über Koronargefäße.',
      children: [
        {
          id: 'hm-cond-path',
          title: 'Reizleitung (Sinusknoten → Purkinje)',
          summary:
            'Sinusknoten (rechter Vorhof) → AV-Knoten → His-Bündel → rechter & linker Kammerschenkel → Purkinje-Fasern.',
        },
        {
          id: 'hm-coronary',
          title: 'Koronargefäße & Koronarvenensinus',
          summary:
            'A. coronaria sinistra & dextra versorgen das Myokard bis zur Herzspitze; V. cardiaca magna, media & parva sammeln das O₂-arme Blut in den Sinus coronarius.',
        },
      ],
    },
  ],
};

const EASY_CARDS: FlashcardDeck = {
  level: 'easy',
  title: 'Level 1 · Basiswissen Bau des Herzens (Grün)',
  subtitle:
    'Alle Grundlagen 1:1 aus dem Unterricht: Lage, Herzwandschichten, 4 Herzhöhlen, Klappen-Namen & Blutweg.',
  badgeLabel: 'Grün · Basis',
  externalUrl: 'https://notebooklm.link.google/T1s0vmKM4f0y',
  cards: [
    { id: 'hz-e01', front: 'Wo liegt das menschliche Herz genau im Körper?', back: 'Im Brustkorb (Mediastinum) zwischen den beiden Lungenflügeln, etwa zu zwei Dritteln links der Körpermitte.', hint: 'Folie 1' },
    { id: 'hz-e02', front: 'In welche Richtung zeigt die Herzspitze (Apex cordis)?', back: 'Schräg nach vorne, unten und links.', hint: 'Folie 1' },
    { id: 'hz-e03', front: 'Wie heißt die innerste Schicht der Herzwand?', back: 'Endokard (Herzinnenhaut). Es kleidet die Herzhöhlen glatt aus und bildet die Herzklappen.', hint: 'Folie 2' },
    { id: 'hz-e04', front: 'Wie heißt die kräftige mittlere Muskelschicht der Herzwand?', back: 'Myokard (Herzmuskelschicht). Sie übernimmt die eigentliche Pumparbeit.', hint: 'Folie 2' },
    { id: 'hz-e05', front: 'Welche beiden Schichten bilden die äußere Hülle des Herzens?', back: 'Das Epikard (liegt direkt auf dem Herzmuskel) und das Perikard (äußerer Herzbeutel mit Perikardspalt dazwischen).', hint: 'Folie 2' },
    { id: 'hz-e06', front: 'Welche Herzhälfte hat das deutlich dickere Myokard?', back: 'Die linke Herzhälfte (Ventriculus sinister), weil sie das Blut mit hohem Druck in den gesamten Körperkreislauf pumpen muss.', hint: 'Folie 2' },
    { id: 'hz-e07', front: 'Wie heißt der rechte Vorhof in der medizinischen Fachsprache?', back: 'Atrium dextrum.', hint: 'Folie 3' },
    { id: 'hz-e08', front: 'Wie heißt die rechte Herzkammer lateinisch?', back: 'Ventriculus dexter.', hint: 'Folie 3' },
    { id: 'hz-e09', front: 'Wie heißt der linke Vorhof in der Fachsprache?', back: 'Atrium sinistrum.', hint: 'Folie 3' },
    { id: 'hz-e10', front: 'Wie heißt die linke Herzkammer lateinisch?', back: 'Ventriculus sinister.', hint: 'Folie 3' },
    { id: 'hz-e11', front: 'Wie heißt die Herzscheidewand zwischen rechter und linker Herzhälfte?', back: 'Septum.', hint: 'Folie 3' },
    { id: 'hz-e12', front: 'Auf welcher Bildseite befindet sich das rechte Herz in einer anatomischen Zeichnung?', back: 'Auf der linken Seite des Betrachters (Patientensicht!).', hint: 'Folie 3' },
    { id: 'hz-e13', front: 'Welche beiden großen Venen bringen sauerstoffarmes Blut aus dem Körper zum rechten Vorhof?', back: 'Vena cava superior (obere Hohlvene) und Vena cava inferior (untere Hohlvene).', hint: 'Folie 4' },
    { id: 'hz-e14', front: 'Wie heißt die größte Schlagader des Körpers, die aus der linken Herzkammer entspringt?', back: 'Aorta (Hauptschlagader); nach unten im Bauchraum als Bauchaorta fortgesetzt.', hint: 'Folie 4' },
    { id: 'hz-e15', front: 'Wohin führen die Pulmonalarterien das Blut?', back: 'Vom Herzen weg in die rechte und linke Lunge (sauerstoffarmes Blut!).', hint: 'Folie 4' },
    { id: 'hz-e16', front: 'Was transportieren die Pulmonalvenen?', back: 'Sauerstoffreiches Blut aus der Lunge zurück in den linken Vorhof.', hint: 'Folie 4' },
    { id: 'hz-e17', front: 'Welche vier Herzklappen besitzt das menschliche Herz?', back: 'Trikuspidalklappe, Pulmonalklappe, Mitralklappe (Bikuspidalklappe) und Aortenklappe.', hint: 'Folie 5' },
    { id: 'hz-e18', front: 'Welche Klappe trennt den rechten Vorhof von der rechten Herzkammer?', back: 'Die Trikuspidalklappe (dreizipflige Segelklappe).', hint: 'Folie 5' },
    { id: 'hz-e19', front: 'Welche Klappe liegt zwischen linkem Vorhof und linker Herzkammer?', back: 'Die Mitralklappe (zweizipflige Segelklappe / Bikuspidalklappe).', hint: 'Folie 5' },
    { id: 'hz-e20', front: 'Welche beiden Klappen zählen zu den Taschenklappen?', back: 'Pulmonalklappe (Ausgang rechte Kammer) und Aortenklappe (Ausgang linke Kammer).', hint: 'Folie 5' },
    { id: 'hz-e21', front: 'Welche Aufgabe haben die Herzklappen ganz allgemein?', back: 'Sie wirken als Einwegventile und verhindern einen Rückfluss des Blutes.', hint: 'Folie 5/6' },
    { id: 'hz-e22', front: 'Woran sind die Segel der Segelklappen in der Kammer verankert?', back: 'Über Sehnenfäden (Chordae tendineae) an den Papillarmuskeln der Herzkammer.', hint: 'Folie 6' },
    { id: 'hz-e23', front: 'Welche Farbe wird in Lehrbüchern meist für sauerstoffreiches bzw. sauerstoffarmes Blut genutzt?', back: 'Rot = sauerstoffreich, Blau = sauerstoffarm.', hint: 'Folie 7/8' },
    { id: 'hz-e24', front: 'Durch welche zwei großen Kreisläufe pumpt das Herz?', back: 'Durch den Lungenkreislauf (kleiner Kreislauf) und den Körperkreislauf (großer Kreislauf).', hint: 'Folie 8' },
    { id: 'hz-e25', front: 'Wie heißt die Anspannungs- und Auswurfphase des Herzens?', back: 'Systole.', hint: 'Folie 9' },
    { id: 'hz-e26', front: 'Wie heißt die Entspannungs- und Füllungsphase des Herzens?', back: 'Diastole.', hint: 'Folie 9' },
    { id: 'hz-e27', front: 'Welche Klappen sind während der Austreibungsphase der Systole geöffnet?', back: 'Die Pulmonalklappe und die Aortenklappe (Taschenklappen).', hint: 'Folie 9' },
    { id: 'hz-e28', front: 'Welche Klappen sind während der Füllungsphase der Diastole geöffnet?', back: 'Die Trikuspidalklappe und die Mitralklappe (Segelklappen).', hint: 'Folie 9' },
    { id: 'hz-e29', front: 'Welcher Knoten ist der natürliche Taktgeber (Schrittmacher) des Herzens?', back: 'Der Sinusknoten im rechten Vorhof.', hint: 'Folie 10' },
    { id: 'hz-e30', front: 'Wohin gibt der Sinusknoten seinen elektrischen Impuls als Nächstes weiter?', back: 'An den AV-Knoten (Atrioventrikularknoten).', hint: 'Folie 10' },
    { id: 'hz-e31', front: 'Wie heißen die feinsten Ausläufer des Erregungsleitungssystems in den Herzkammern?', back: 'Purkinje-Fasern.', hint: 'Folie 10' },
    { id: 'hz-e32', front: 'Welche Gefäße versorgen den Herzmuskel selbst mit Sauerstoff und Nährstoffen?', back: 'Die Herzkranzgefäße (Koronargefäße: A. coronaria sinistra & dextra).', hint: 'Folie 11' },
    { id: 'hz-e33', front: 'Aus welchem großen Gefäß entspringen die beiden Herzkranzarterien?', back: 'Direkt aus dem Anfangsteil der Aorta (oberhalb der Aortenklappe).', hint: 'Folie 11' },
    { id: 'hz-e34', front: 'Wie heißt das große venöse Sammelgefäß auf der Rückseite des Herzens?', back: 'Koronarvenensinus (Sinus coronarius).', hint: 'Folie 11' },
    { id: 'hz-e35', front: 'Wohin mündet der Koronarvenensinus mit dem verbrauchten Blut des Herzmuskels?', back: 'In den rechten Vorhof (Atrium dextrum).', hint: 'Folie 11' },
    { id: 'hz-e36', front: 'Was passiert mit einem Fisch- oder Reptilienkreislauf im Vergleich zum Menschen?', back: 'Fische haben einen einfachen Kreislauf über Kiemen; Reptilien haben eine unvollständig getrennte Kammer; der Mensch hat zwei komplett getrennte Kreisläufe.', hint: 'Folie 8' },
  ],
};

const MEDIUM_CARDS: FlashcardDeck = {
  level: 'medium',
  title: 'Level 2 · Zusammenhänge & Mechanismen (Orange)',
  subtitle:
    'Blutfluss-Reihenfolge, Klappenmechanik mit Papillarmuskeln, Phasen von Systole/Diastole & Erregungsleitung.',
  badgeLabel: 'Orange · Vertiefung',
  externalUrl: 'https://notebooklm.link.google/kakPjFbKKTcYz',
  cards: [
    { id: 'hz-m01', front: 'Nenne alle vier Schichten rund um das Herz von innen nach außen in korrekter Reihenfolge.', back: '1. Endokard (innen) → 2. Myokard (Muskel) → 3. Epikard (Außenhaut) → Perikardspalt → 4. Perikard (Herzbeutel außen).', hint: 'Folie 2' },
    { id: 'hz-m02', front: 'Warum darf das Septum im gesunden Herzen keine Öffnung zwischen linker und rechter Kammer haben?', back: 'Damit sich sauerstoffarmes Blut (rechts) und sauerstoffreiches Blut (links) nicht vermischen und der hohe Druck links erhalten bleibt.', hint: 'Folie 3/7' },
    { id: 'hz-m03', front: 'Welche großen Äste gehen nach Folie 4 direkt oben vom Aortenbogen ab?', back: 'Arterien zur oberen Extremität (Arme) sowie die Kopf-Halsarterien.', hint: 'Folie 4' },
    { id: 'hz-m04', front: 'Warum sind Pulmonalarterien in Abbildungen blau/violett und Pulmonalvenen rot?', back: 'Arterie bedeutet „vom Herzen weg“ (zur Lunge → noch O₂-arm); Vene bedeutet „zum Herzen hin“ (aus der Lunge → bereits O₂-reich).', hint: 'Folie 4/7' },
    { id: 'hz-m05', front: 'Verfolge den exakten Weg eines Blutkörperchens ab dem rechten Vorhof bis in die Lunge.', back: 'Rechter Vorhof → Trikuspidalklappe → Rechte Kammer → Pulmonalklappe → Pulmonalarterie → Lunge.', hint: 'Folie 7' },
    { id: 'hz-m06', front: 'Verfolge den Blutweg von der Lunge bis in die Hauptschlagader (Aorta).', back: 'Lungenvenen → Linker Vorhof → Mitralklappe → Linke Kammer → Aortenklappe → Aorta.', hint: 'Folie 7' },
    { id: 'hz-m07', front: 'Wie verhalten sich Sehnenfäden und Papillarmuskeln bei geöffneter bzw. geschlossener Segelklappe?', back: 'Geöffnete Segelklappe (Diastole): Sehnenfäden sind erschlafft. Geschlossene Segelklappe (Systole): Papillarmuskeln und Sehnenfäden sind gespannt und verhindern ein Zurückschlagen in den Vorhof.', hint: 'Folie 6' },
    { id: 'hz-m08', front: 'Wie viele Klappen liegen in der Klappenebene zusammen und welche liegen weiter vorne?', back: 'Alle vier Klappen liegen auf einer Ebene; vorne sitzen Pulmonal- und Aortenklappe (Taschenklappen), dahinter Trikuspidal- und Mitralklappe (Segelklappen).', hint: 'Folie 6' },
    { id: 'hz-m09', front: 'Nenne die zwei Teilphasen der Systole nach Folie 9.', back: '1. Anspannungsphase (alle Klappen zu, Kammerdruck steigt steil an) und 2. Austreibungsphase (Taschenklappen offen, Blut strömt aus).', hint: 'Folie 9' },
    { id: 'hz-m10', front: 'Nenne die zwei Teilphasen der Diastole nach Folie 9.', back: '1. Entspannungsphase (Taschenklappen schließen, Druck fällt steil ab) und 2. Füllungsphase (Segelklappen öffnen, Kammern füllen sich).', hint: 'Folie 9' },
    { id: 'hz-m11', front: 'Warum ist während der Anspannungsphase der Systole keine einzige Herzklappe geöffnet?', back: 'Die Segelklappen sind schon zu (Druck > Vorhof), aber der Kammerdruck hat den Aorten- bzw. Pulmonaldruck noch nicht überschritten, sodass Taschenklappen noch geschlossen bleiben.', hint: 'Folie 9' },
    { id: 'hz-m12', front: 'Welche Druckwerte erreichen linke Kammer, linker Vorhof und Aorta während eines Herzzyklus?', back: 'Linker Vorhof ca. 5–12 mmHg · Linke Kammer ca. 2–125 mmHg · Aorta ca. 80–120 mmHg.', hint: 'Folie 9' },
    { id: 'hz-m13', front: 'Warum sinkt der Druck in der Aorta in der Diastole nur auf ca. 80 mmHg ab, während er in der linken Kammer fast auf 0–5 mmHg fällt?', back: 'Die geschlossene Aortenklappe dichtet rückwärts ab, und die elastische Aortenwand (Windkessel) hält den Blutdruck zwischen den Schlägen hoch.', hint: 'Folie 9' },
    { id: 'hz-m14', front: 'Nenne alle 6 Stationen des Erregungsleitungssystems in strenger Reihenfolge.', back: '1. Sinusknoten → 2. AV-Knoten → 3. His-Bündel → 4. Rechter & 5. Linker Kammerschenkel → 6. Purkinje-Fasern.', hint: 'Folie 10' },
    { id: 'hz-m15', front: 'Welche wichtige Aufgabe hat die Verzögerung der Erregung im AV-Knoten?', back: 'Sie sorgt dafür, dass sich zuerst die Vorhöfe vollständig zusammenziehen und die Kammern füllen, bevor die Kammern kontrahieren.', hint: 'Folie 10' },
    { id: 'hz-m16', front: 'Welche Funktion hat das His-Bündel anatomisch?', back: 'Es leitet den elektrischen Impuls vom AV-Knoten durch die sonst elektrisch isolierende Klappenebene ins Kammerseptum.', hint: 'Folie 10' },
    { id: 'hz-m17', front: 'Welche beiden Hauptarterien versorgen die vordere und hintere Herzwand?', back: 'Die linke Herzkranzarterie (A. coronaria sinistra) und die rechte Herzkranzarterie (A. coronaria dextra).', hint: 'Folie 11' },
    { id: 'hz-m18', front: 'Welche drei Herzvenen nennt Folie 11, die in den Sinus coronarius münden?', back: 'Große Herzvene (V. cardiaca magna), mittlere Herzvene (V. cardiaca media) und kleine Herzvene (V. cardiaca parva).', hint: 'Folie 11' },
    { id: 'hz-m19', front: 'Wie unterscheidet sich das Kreislaufsystem der Gliederfüßer/Weichtiere von dem der Wirbeltiere?', back: 'Gliederfüßer/Weichtiere besitzen ein offenes Kreislaufsystem: statt Blut in geschlossenen Kapillaren zirkuliert Hämolymphe frei in Körperhöhlen.', hint: 'Folie 8' },
    { id: 'hz-m20', front: 'Wie funktioniert der einfache Kreislauf bei Fischen laut Folie 8?', back: 'Das Herz pumpt Blut in einem einzigen geschlossenen Ring durch die Kiemen (Sauerstoffaufnahme) und direkt weiter in den Körper zurück zum Herzen.', hint: 'Folie 8' },
    { id: 'hz-m21', front: 'Warum entsteht bei Reptilien im Herz oft Mischblut?', back: 'Sie besitzen zwar Lungen- und Körperkreislauf, aber die Herzkammer ist nur unvollständig durch ein unvollständiges Septum getrennt.', hint: 'Folie 8' },
    { id: 'hz-m22', front: 'Warum arbeiten beide Herzkammern trotz unterschiedlichem Druck mit exakt demselben Schlagvolumen?', back: 'Weil Lungen- und Körperkreislauf in Reihe hintereinandergeschaltet sind — bei ungleichem Auswurf gäbe es sofort Rückstau in Lunge oder Körper.', hint: 'Folie 2/8' },
    { id: 'hz-m23', front: 'Was zeigt die Klappenstellung auf Folie 6 (links vs. rechts)?', back: 'Links sind die Segelklappen (Trikuspidal & Mitral) geschlossen und Taschenklappen offen (Austreibung); rechts sind die Segelklappen geöffnet (Füllung) und Taschenklappen geschlossen.', hint: 'Folie 6' },
    { id: 'hz-m24', front: 'Warum heißt die Mitralklappe auch Bikuspidalklappe?', back: 'Weil sie im Gegensatz zur dreiseglign Trikuspidalklappe genau zwei („bi“) Segel besitzt, die an eine Bischofsmütze (Mitra) erinnern.', hint: 'Folie 5' },
    { id: 'hz-m25', front: 'Wie hoch ist der systolische Druck etwa in der rechten Kammer im Vergleich zur linken Kammer (Folie 9)?', back: 'Rechte Kammer ca. 25–32 mmHg (Niederdrucksystem Lunge) vs. linke Kammer ca. 120–125 mmHg (Hochdrucksystem Körper).', hint: 'Folie 9' },
    { id: 'hz-m26', front: 'Wohin zieht das Blut nach der Entspannungsphase der Diastole direkt?', back: 'In der Füllungsphase passiv und am Ende durch Vorhofkontraktion aus beiden Vorhöfen in die jeweiligen Herzkammern.', hint: 'Folie 9' },
    { id: 'hz-m27', front: 'Was bedeutet „Bauchaorta“ auf Folie 4?', back: 'Den Teil der absteigenden Hauptschlagader unterhalb des Zwerchfells, der Bauchorgane und untere Extremitäten versorgt.', hint: 'Folie 4' },
    { id: 'hz-m28', front: 'Welche Rolle spielt das Endokard für die Blutgerinnung im Herzen?', back: 'Als spiegelglatte Innenauskleidung verhindert es Verwirbelungen und unerwünschte Blutgerinnsel (Thromben) in den Herzhöhlen.', hint: 'Folie 2' },
    { id: 'hz-m29', front: 'Welche beiden Strukturen verhindern bei starkem Druckanstieg in der linken Kammer ein Umklappen der Mitralklappe?', back: 'Die straff gespannten Sehnenfäden (Chordae tendineae) und die Kontraktion der Papillarmuskeln.', hint: 'Folie 6' },
    { id: 'hz-m30', front: 'Wann wird der Herzmuskel selbst über die Herzkranzarterien besonders stark durchblutet?', back: 'Vor allem während der Diastole, wenn das entspannte Myokard die Kranzgefäße nicht mehr zusammendrückt und der Aortendruck bei ~80 mmHg bleibt.', hint: 'Folie 9/11' },
    { id: 'hz-m31', front: 'Wie teilt sich der rechte und linke Kammerschenkel im Herzen auf?', back: 'Beide verlaufen beiderseits entlang des Septums abwärts zur Herzspitze und gehen dort außen an den Kammerwänden in die Purkinje-Fasern über.', hint: 'Folie 10' },
    { id: 'hz-m32', front: 'Wie lautet der vollständige deutsche und lateinische Name der drei Herzvenen aus Folie 11?', back: 'Große Herzvene (V. cardiaca magna), mittlere Herzvene (V. cardiaca media) und kleine Herzvene (V. cardiaca parva).', hint: 'Folie 11' },
    { id: 'hz-m33', front: 'Welcher Vorhof nimmt drei venöse Zuflüsse auf (obere Hohlvene, untere Hohlvene, Koronarvenensinus)?', back: 'Der rechte Vorhof (Atrium dextrum).', hint: 'Folie 4/11' },
    { id: 'hz-m34', front: 'Welche Aufgabe übernimmt der Flüssigkeitsspalt zwischen Epikard und Perikard (Perikardspalt)?', back: 'Er enthält eine geringe Menge seröser Flüssigkeit, damit das schlagende Herz nahezu reibungsfrei im Herzbeutel gleiten kann.', hint: 'Folie 2' },
    { id: 'hz-m35', front: 'Wo liegt die Trikuspidalklappe im Verhältnis zur Pulmonalklappe in der Aufsicht?', back: 'Die Trikuspidalklappe liegt rechts-hinten von der Pulmonalklappe; die Aortenklappe sitzt zentral dazwischen.', hint: 'Folie 6' },
    { id: 'hz-m36', front: 'Wie erkennt man auf einer Querschnitt-Abbildung ohne Beschriftung sofort die linke Herzkammer?', back: 'An ihrer rundlichen Form und der rund dreimal dickeren Myokard-Muskelschicht im Vergleich zur sichelförmigen, dünneren rechten Kammer.', hint: 'Folie 2/3' },
  ],
};

const HARD_CARDS: FlashcardDeck = {
  level: 'hard',
  title: 'Level 3 · Prüfungsprofi & Klinik (Rot)',
  subtitle:
    'Detailfragen, Druckdiagramm-Analyse, Klappenfehler, Erregungsausfall, Koronarsystem & exakte Lateinbegriffe.',
  badgeLabel: 'Rot · Experten',
  externalUrl: 'https://notebooklm.link.google/ae7d9sKonLHm',
  cards: [
    { id: 'hz-h01', front: 'Ein Patient hat einen Verschluss der A. coronaria sinistra. Warum ist dieser besonders kritisch?', back: 'Die linke Herzkranzarterie versorgt den größten Teil des dicken linken Ventrikels und das vordere Septum — ein Ausfall schwächt die Pumpleistung in den Körperkreislauf massiv.', hint: 'Folie 11' },
    { id: 'hz-h02', front: 'Warum erfolgt der erste Herzton zu Beginn der Systole und der zweite zu Beginn der Diastole?', back: '1. Herzton = Anspannungston + Zuschlagen der Segelklappen (Trikuspidal & Mitral). 2. Herzton = Zuschlagen der Taschenklappen (Aorten- & Pulmonalklappe).', hint: 'Folie 9' },
    { id: 'hz-h03', front: 'Was passiert hämodynamisch, wenn die Sehnenfäden an einem Mitralsegel reißen?', back: 'Das Segel schlägt in der Systole in den linken Vorhof durch (akute Mitralinsuffizienz); Blut strömt aus der linken Kammer zurück in Vorhof und Lunge.', hint: 'Folie 6' },
    { id: 'hz-h04', front: 'Analysiere das Druckdiagramm (Folie 9): An welchem Schnittpunkt schließt die Mitralklappe?', back: 'Sobald der Druck im Ventriculus sinister am Beginn der Systole den Druck im Atrium sinistrum (~5–10 mmHg) überschreitet.', hint: 'Folie 9' },
    { id: 'hz-h05', front: 'An welchem exakten Punkt im Druckdiagramm öffnet sich die Aortenklappe?', back: 'Am Ende der Anspannungsphase, sobald der linke Kammerdruck den aktuellen diastolischen Aortendruck (~80 mmHg) übersteigt.', hint: 'Folie 9' },
    { id: 'hz-h06', front: 'Was bedeutet die Einheit „kPa“ neben „mmHg“ im Druckdiagramm auf Folie 9 (120 mmHg ≈ 16 kPa)?', back: 'Beides sind Druckeinheiten: 80 mmHg entsprechen ca. 10,6 kPa und 120 mmHg ca. 16 kPa.', hint: 'Folie 9' },
    { id: 'hz-h07', front: 'Was passiert, wenn der Sinusknoten komplett ausfällt — bleibt das Herz stehen?', back: 'Nein, dank hierarchischer Autonomie übernimmt der AV-Knoten als sekundärer Schrittmacher mit langsamerer Eigenfrequenz (~40–50/min).', hint: 'Folie 10' },
    { id: 'hz-h08', front: 'Warum erregt das Reizleitungssystem die Herzkammern über die Kammerschenkel zuerst an der Herzspitze und dann von unten nach oben?', back: 'Damit sich die Kammern von der Herzspitze aufwärts Richtung Ausflussklappen (Pulmonal- & Aortenklappe) wie eine Zahnpastatube effektiv auspressen.', hint: 'Folie 10' },
    { id: 'hz-h09', front: 'Warum liegt das Epikard direkt auf dem Myokard, während das Perikard die äußere Hülle bildet?', back: 'Das Epikard bildet die viszerale Serosa direkt am Herzmuskel, umschlägt an den Gefäßwurzeln ins parietale Perikard — dazwischen gleitet der Perikardspalt.', hint: 'Folie 2' },
    { id: 'hz-h10', front: 'Welche Auswirkung hat ein großer Bluterguss oder zu viel Flüssigkeit im Perikardspalt (Herzbeuteltamponade)?', back: 'Der unnachgiebige äußere Herzbeutel komprimiert das Herz von außen, sodass sich die Kammern in der Diastole nicht mehr ausreichend mit Blut füllen können.', hint: 'Folie 2/9' },
    { id: 'hz-h11', front: 'Ordne die vier Herzklappen von innen rechts/vorne bis links/hinten funktionell dem kleinen und großen Kreislauf zu.', back: 'Kleiner Kreislauf (rechts): Trikuspidalklappe (Einlass) + Pulmonalklappe (Auslass). Großer Kreislauf (links): Mitralklappe (Einlass) + Aortenklappe (Auslass).', hint: 'Folie 5/7' },
    { id: 'hz-h12', front: 'Welche genaue lateinische Struktur leitet auf Folie 11 das venöse Koronarblut von der Herzspitze links-seitlich nach hinten hoch?', back: 'Die große Herzvene — Vena cardiaca magna.', hint: 'Folie 11' },
    { id: 'hz-h13', front: 'Welche beiden anderen benannten Herzvenen aus Folie 11 fließen ebenfalls in den Sinus coronarius?', back: 'Die mittlere Herzvene (Vena cardiaca media) auf der Hinterseite und die kleine Herzvene (Vena cardiaca parva) vom rechten Herzrand.', hint: 'Folie 11' },
    { id: 'hz-h14', front: 'Warum ist eine vollständige Kammerscheidewand (Septum) erst bei Vögeln und Säugetieren evolutionär zwingend nötig?', back: 'Sie sind gleichwarm (homoiotherm) mit hohem Stoffwechsel und brauchen getrenntes rein O₂-reiches Blut unter hohem Körperdruck plus Niederdruck für die Lunge.', hint: 'Folie 3/8' },
    { id: 'hz-h15', front: 'Welche Druckwerte herrschen laut Folie 9 während der Systole bzw. Diastole im rechten Vorhof und der rechten Kammer?', back: 'Rechter Vorhof ca. 5 mmHg; rechte Kammer steigt systolisch auf ca. 25–32 mmHg und fällt diastolisch auf nahe 0–5 mmHg.', hint: 'Folie 9' },
    { id: 'hz-h16', front: 'Was trennt Vorhofmyokard und Kammermyokard elektrisch voneinander, sodass die Erregung nicht wild überspringt?', back: 'Die bindegewebige Klappenebene (Herz-Skelett) — einzige reguläre leitende Durchtrittstelle ist das His-Bündel.', hint: 'Folie 6/10' },
    { id: 'hz-h17', front: 'Welche Folge hätte eine verengte Aortenklappe (Aortenstenose) langfristig für das linke Myokard?', back: 'Der Ventriculus sinister muss gegen einen viel höheren Widerstand pumpen und verdickt sein Myokard (Linksherzhypertrophie).', hint: 'Folie 2/5' },
    { id: 'hz-h18', front: 'Welches Gefäß auf Folie 4 versorgt die rechte Lunge, und welches führt von der rechten Lunge zurück?', back: 'Rechte Pulmonalarterien führen O₂-armes Blut zur rechten Lunge; rechte Pulmonalvenen führen O₂-reiches Blut zurück in den linken Vorhof.', hint: 'Folie 4' },
    { id: 'hz-h19', front: 'Wo findet bei Insekten (Gliederfüßer) laut Folie 8 der Gastransport bzw. Kreislauf statt?', back: 'Offener Kreislauf: Das langgestreckte Herz pumpt Hämolymphe durch offene Bahnen direkt in den Körperraum (bei Insekten erfolgt O₂-Transport zudem über Tracheen).', hint: 'Folie 8' },
    { id: 'hz-h20', front: 'Welche Klappenverwechslung ist in Prüfungen ein Klassiker zwischen rechter und linker Segelklappe?', back: 'Rechts liegt die Trikuspidalklappe (3 Segel: „Tri“), links die Mitral- bzw. Bikuspidalklappe (2 Segel: „Bi“).', hint: 'Folie 5' },
    { id: 'hz-h21', front: 'Warum flacht der Druckabfall in der Aorta kurz nach Schluss der Aortenklappe durch eine kleine Zacke (Inzisur) leicht ab?', back: 'Weil ein winziger Rückstoß an der eben geschlossenen Aortenklappe abprallt und die elastische Aortenwand als Windkessel nachfedert.', hint: 'Folie 9' },
    { id: 'hz-h22', front: 'Welcher anatomische Begriff bezeichnet gemeinsam alle vier Herzhöhlen auf Folie 3 in Latein?', back: 'Atrium dextrum, Ventriculus dexter, Atrium sinistrum, Ventriculus sinister (getrennt durch das Septum).', hint: 'Folie 3' },
    { id: 'hz-h23', front: 'Welche Aussage zur Dicke des Myokards in Vorhöfen vs. Kammern trifft zu?', back: 'Die Vorhofwände sind relativ dünn (Füllhilfe über kurze Strecke), die rechte Kammer ist mittelstark (ca. 3–5 mm) und die linke Kammer am dicksten (ca. 10–14 mm).', hint: 'Folie 2/3' },
    { id: 'hz-h24', front: 'Warum schädigen unversorgte Koronararterien-Verschlüsse so schnell die Erregungsleitung?', back: 'Weil Sinusknoten, AV-Knoten, His-Bündel und Kammerschenkel ebenfalls als spezialisierte Herzmuskelzellen über Koronaräste mit O₂ versorgt werden.', hint: 'Folie 10/11' },
    { id: 'hz-h25', front: 'Welche vier Schritte laufen exakt nacheinander ab, wenn eine vollständige Herzaktion (1 Schlag) abläuft?', back: '1. Anspannungsphase (Systole) → 2. Austreibungsphase (Systole) → 3. Entspannungsphase (Diastole) → 4. Füllungsphase (Diastole).', hint: 'Folie 9' },
    { id: 'hz-h26', front: 'Was ist der Unterschied zwischen „Perikard“ und „Epikard“ beim Präparieren?', back: 'Das Perikard kann als äußerer Sack aufgeschnitten werden; das Epikard bleibt fest mit der Herzoberfläche und dem Fettgewebe um die Koronargefäße verwachsen.', hint: 'Folie 2/4' },
    { id: 'hz-h27', front: 'Welche Gefäße auf Folie 4 zeigen nach oben in Richtung Gehirn und Arme?', back: 'Die drei Äste des Aortenbogens (Kopf-Halsarterien und Arterien zur oberen Extremität) sowie die von oben einmündende Vena cava superior.', hint: 'Folie 4' },
    { id: 'hz-h28', front: 'Warum wird das Blut im einfachen Fischkreislauf nach den Kiemen deutlich langsamer?', back: 'Weil das feine Kapillarnetz der Kiemen bereits viel Pumpdruck verbraucht, bevor das Blut in den Körper weiterfließt.', hint: 'Folie 8' },
    { id: 'hz-h29', front: 'Welche Aufgabe haben die Purkinje-Fasern ganz konkret an der Kammermuskelzelle?', back: 'Sie verzweigen sich subendokardial über beide Kammern und übertragen den Aktionsimpuls rasend schnell auf das gesamte Arbeitsmyokard.', hint: 'Folie 10' },
    { id: 'hz-h30', front: 'Wie unterscheidet sich der linke Vorhofdruck vom rechten Vorhofdruck laut Folie 9?', back: 'Links liegt der mittlere Druck leicht höher (ca. 8–12 mmHg) als im rechten Vorhof (ca. 5 mmHg), weshalb bei angeborenem Vorhofseptumdefekt Blut von links nach rechts fließt.', hint: 'Folie 9' },
    { id: 'hz-h31', front: 'Warum entstehen bei der Endokarditis oft bleibende Herzklappenfehler?', back: 'Weil alle vier Herzklappen aus eingefalteten Endokard-Duplikaturen bestehen — vernarben sie, schließen oder öffnen sie nicht mehr sauber.', hint: 'Folie 2/5' },
    { id: 'hz-h32', front: 'Welche Klappe öffnet in dem Moment, in dem das Blut vom Atrium sinistrum in den Ventriculus sinister strömt?', back: 'Die Mitralklappe (Bikuspidalklappe) — während die Aortenklappe geschlossen bleibt.', hint: 'Folie 5/7' },
    { id: 'hz-h33', front: 'Welches Gefäß auf Folie 11 verläuft in der Furche zwischen Vorhöfen und Kammern auf der Rückseite?', back: 'Der Koronarvenensinus (Sinus coronarius), der die großen Herzvenen einsammelt.', hint: 'Folie 11' },
    { id: 'hz-h34', front: 'Wann genau entsteht ein Rückflussgeräusch in der Diastole bei geschädigter Aortenklappe?', back: 'Wenn die Taschen der Aortenklappe nicht dicht schließen und Blut bei entspanntem Ventrikel aus der Aorta (80 mmHg) zurück in die linke Kammer strömt.', hint: 'Folie 6/9' },
    { id: 'hz-h35', front: 'Welche Struktur auf Folie 10 liegt zwischen AV-Knoten und den beiden Kammerschenkeln?', back: 'Das His-Bündel.', hint: 'Folie 10' },
    { id: 'hz-h36', front: 'Fasse die komplette funktionelle Logik des Herzens in einem präzisen Prüfungssatz zusammen.', back: 'Das Herz ist eine vierhöhlige, klappengesteuerte Doppelpumpe, die mittels autonomer Erregungsleitung und eigener Koronardurchblutung Lungen- und Körperkreislauf im Takt von Systole und Diastole getrennt antreibt.', hint: 'Alle 11 Folien' },
  ],
};

const VARIANT_A: PracticeTestVariant = {
  id: 'variante-a',
  title: 'Probetest A: Anatomie & Bau des Herzens',
  subtitle:
    '10 Single Choice, 10 Multiple Answer, 4 Offene Fragen + 4 Herz-Grafiken zum Beschriften.',
  estimatedMinutes: 25,
  singleChoice: [
    {
      id: 'hz-a-sc1',
      prompt: 'Wie heißen die vier Schichten rund um das Herz von innen nach außen?',
      options: [
        'Endokard → Myokard → Epikard → Perikard',
        'Perikard → Epikard → Myokard → Endokard',
        'Myokard → Endokard → Perikard → Epikard',
        'Epikard → Endokard → Myokard → Septum',
      ],
      correctIndex: 0,
      explanation:
        'Ganz innen liegt das glatte Endokard, dann folgt die Muskelschicht (Myokard), außen darauf das Epikard und ganz außen der Herzbeutel (Perikard).',
    },
    {
      id: 'hz-a-sc2',
      prompt: 'Warum ist die Muskelwand (Myokard) der linken Herzkammer rund 3× dicker als die der rechten?',
      options: [
        'Weil der linke Ventrikel den wesentlich höheren Druck für den gesamten Körperkreislauf aufbringen muss',
        'Weil die linke Herzkammer doppelt so viel Blutvolumen pro Schlag aufnimmt wie die rechte',
        'Weil in der linken Herzkammer keine Herzklappen den Rückfluss unterstützen',
        'Weil nur die linke Kammer eigene Herzkranzgefäße besitzt',
      ],
      correctIndex: 0,
      explanation:
        'Beide Kammern fördern dasselbe Schlagvolumen, aber der große Körperkreislauf erfordert ~120 mmHg statt ~25–30 mmHg im Lungenkreislauf.',
    },
    {
      id: 'hz-a-sc3',
      prompt: 'Welche lateinische Bezeichnung steht korrekt für die linke Herzkammer?',
      options: [
        'Ventriculus sinister',
        'Atrium sinistrum',
        'Ventriculus dexter',
        'Atrium dextrum',
      ],
      correctIndex: 0,
      explanation:
        'Ventriculus = Kammer, Atrium = Vorhof; sinister = links, dexter = rechts.',
    },
    {
      id: 'hz-a-sc4',
      prompt: 'Welche Herzklappe befindet sich zwischen dem rechten Vorhof und der rechten Herzkammer?',
      options: [
        'Trikuspidalklappe (Dreizipfelklappe)',
        'Mitralklappe (Bikuspidalklappe)',
        'Pulmonalklappe',
        'Aortenklappe',
      ],
      correctIndex: 0,
      explanation:
        'Rechts liegt die dreiseglign Trikuspidalklappe; die Mitralklappe sitzt links, Pulmonal- und Aortenklappe sind die Ausfluss-Taschenklappen.',
    },
    {
      id: 'hz-a-sc5',
      prompt: 'Welche Gefäße münden mit frisch mit Sauerstoff angereichertem Blut in das Atrium sinistrum?',
      options: [
        'Die rechten und linken Pulmonalvenen (Lungenvenen)',
        'Die Pulmonalarterien',
        'Vena cava superior und Vena cava inferior',
        'Der Koronarvenensinus (Sinus coronarius)',
      ],
      correctIndex: 0,
      explanation:
        'Lungenvenen (Venae pulmonales) transportieren sauerstoffreiches Blut von der Lunge in den linken Vorhof.',
    },
    {
      id: 'hz-a-sc6',
      prompt: 'Welche Aufgabe erfüllen die Sehnenfäden (Chordae tendineae) gemeinsam mit den Papillarmuskeln?',
      options: [
        'Sie halten die geschlossenen Segelklappen fest und verhindern ein Umschlagen in den Vorhof während der Systole',
        'Sie leiten elektrische Impulse vom Sinusknoten zum AV-Knoten',
        'Sie ziehen die Taschenklappen während der Diastole aktiv auf',
        'Sie versorgen das innere Endokard mit Sauerstoff',
      ],
      correctIndex: 0,
      explanation:
        'Bei der Kammerkontraktion spannen Papillarmuskeln und Sehnenfäden an und sichern den dichten Schluss der Trikuspidal- und Mitralklappe.',
    },
    {
      id: 'hz-a-sc7',
      prompt: 'Welcher Abschnitt des Erregungsleitungssystems bildet die einzige elektrische Verbindung von den Vorhöfen zu den Kammern?',
      options: [
        'Das His-Bündel (nach dem AV-Knoten)',
        'Der Sinusknoten allein',
        'Die Purkinje-Fasern direkt',
        'Die linke Herzkranzarterie',
      ],
      correctIndex: 0,
      explanation:
        'Die bindegewebige Klappenebene isoliert Vorhöfe und Kammern; das His-Bündel leitet den Impuls vom AV-Knoten ins Septum.',
    },
    {
      id: 'hz-a-sc8',
      prompt: 'Welche Herzklappen sind während der Austreibungsphase (Systole) geöffnet?',
      options: [
        'Pulmonal- und Aortenklappe (Taschenklappen)',
        'Trikuspidal- und Mitralklappe (Segelklappen)',
        'Alle vier Herzklappen gleichzeitig',
        'Keine der vier Herzklappen',
      ],
      correctIndex: 0,
      explanation:
        'In der Austreibungsphase pressen die Kammern Blut durch die offenen Taschenklappen (Pulmonal- & Aortenklappe); die Segelklappen bleiben dicht zu.',
    },
    {
      id: 'hz-a-sc9',
      prompt: 'Welches Kreislaufsystem besitzen Gliederfüßer und Weichtiere laut Folie 8?',
      options: [
        'Einen offenen Kreislauf mit Hämolymphe',
        'Einen geschlossenen doppelten Kreislauf mit Septum',
        'Einen einfachen geschlossenen Kiemenkreislauf wie Fische',
        'Ein reines Lymphherz ohne Flüssigkeit',
      ],
      correctIndex: 0,
      explanation:
        'Laut Abb. 10 (Folie 8) zirkuliert bei Gliederfüßern/Weichtieren Hämolymphe in einem offenen Kreislaufsystem.',
    },
    {
      id: 'hz-a-sc10',
      prompt: 'Wohin sammeln die große, mittlere und kleine Herzvene das sauerstoffarme Blut des Herzmuskels?',
      options: [
        'In den Koronarvenensinus (Sinus coronarius), der in den rechten Vorhof mündet',
        'Direkt in die linke Herzkammer',
        'Direkt in die aufsteigende Aorta',
        'Über das Septum in den linken Vorhof',
      ],
      correctIndex: 0,
      explanation:
        'V. cardiaca magna, media und parva führen ihr venöses Blut in den Sinus coronarius an der Herzrückseite → rechter Vorhof.',
    },
  ],
  multipleAnswer: [
    {
      id: 'hz-a-ma1',
      prompt: 'Welche Aussagen zur Herzwand und dem Herzbeutel treffen zu?',
      options: [
        'Das Endokard kleidet die Herzhöhlen glatt aus und bildet die Herzklappen',
        'Das Myokard ist die mittlere, arbeitende Muskelschicht des Herzens',
        'Das Epikard liegt außen auf dem Herzmuskel, umschlossen vom äußeren Perikard',
        'Die rechte Herzkammer besitzt ein wesentlich dickeres Myokard als die linke',
      ],
      correctIndices: [0, 1, 2],
      explanation:
        'Endokard, Myokard, Epikard und Perikard liegen in dieser Reihenfolge von innen nach außen; die linke Kammer hat das deutlich dickere Myokard.',
    },
    {
      id: 'hz-a-ma2',
      prompt: 'Welche Strukturen gehören in einer anatomischen Frontansicht zur rechten Herzhälfte (sauerstoffarm)?',
      options: [
        'Atrium dextrum (im Bild links oben)',
        'Ventriculus dexter (im Bild links unten)',
        'Trikuspidalklappe und Pulmonalklappe',
        'Mitralklappe und Atrium sinistrum',
      ],
      correctIndices: [0, 1, 2],
      explanation:
        'Rechts (für den Betrachter links) sitzen rechter Vorhof, Trikuspidalklappe, rechte Kammer und Pulmonalklappe.',
    },
    {
      id: 'hz-a-ma3',
      prompt: 'Welche großen Blutgefäße auf Folie 4 leiten sauerstoffreiches Blut?',
      options: [
        'Aorta und Bauchaorta',
        'Rechte und linke Pulmonalvenen',
        'Kopf-Halsarterien und Arterien zur oberen Extremität',
        'Vena cava superior und Pulmonalarterien',
      ],
      correctIndices: [0, 1, 2],
      explanation:
        'Lungenvenen bringen frisches O₂-Blut von der Lunge ins linke Herz; die Aorta samt Ästen verteilt es im Körper.',
    },
    {
      id: 'hz-a-ma4',
      prompt: 'Welche Fakten gelten für die beiden Segelklappen (AV-Klappen)?',
      options: [
        'Sie liegen jeweils zwischen Vorhof und Herzkammer',
        'Sie besitzen Sehnenfäden (Chordae tendineae), die an Papillarmuskeln verankert sind',
        'In der Füllungsphase (Diastole) sind sie geöffnet, ihre Sehnenfäden erschlafft',
        'Sie bestehen aus drei halbmondförmigen Taschen ohne Sehnenfäden',
      ],
      correctIndices: [0, 1, 2],
      explanation:
        'Trikuspidal- und Mitralklappe sind Segelklappen mit Sehnenfäden & Papillarmuskeln; nur Pulmonal- und Aortenklappe sind Taschenklappen.',
    },
    {
      id: 'hz-a-ma5',
      prompt: 'Welche der folgenden Stationen durchläuft das Blut im Lungenkreislauf (kleiner Kreislauf)?',
      options: [
        'Ventriculus dexter (rechte Kammer)',
        'Pulmonalklappe und Pulmonalarterien',
        'Lungenkapillaren (Gasaustausch)',
        'Aortenklappe und Bauchaorta',
      ],
      correctIndices: [0, 1, 2],
      explanation:
        'Der kleine Kreislauf verläuft vom rechten Ventrikel über Pulmonalklappe und Pulmonalarterien zur Lunge und über Pulmonalvenen zum linken Vorhof.',
    },
    {
      id: 'hz-a-ma6',
      prompt: 'Welche Stationen gehören zum Erregungsleitungssystem des Herzens in korrekter Folge?',
      options: [
        'Sinusknoten im rechten Vorhof als Taktgeber',
        'AV-Knoten und His-Bündel als Übertritt in das Septum',
        'Rechter und linker Kammerschenkel sowie Purkinje-Fasern',
        'Koronarvenensinus (Sinus coronarius)',
      ],
      correctIndices: [0, 1, 2],
      explanation:
        'Die elektrische Leitung geht vom Sinusknoten über AV-Knoten, His-Bündel und beide Kammerschenkel zu den Purkinje-Fasern. Der Sinus coronarius ist ein Blutgefäß!',
    },
    {
      id: 'hz-a-ma7',
      prompt: 'Welche Aussagen beschreiben den Herzzyklus (Folie 9) korrekt?',
      options: [
        'Die Systole gliedert sich in Anspannungsphase und Austreibungsphase',
        'Die Diastole gliedert sich in Entspannungsphase und Füllungsphase',
        'Während der Füllungsphase öffnen Trikuspidal- und Mitralklappe',
        'Der Druck in der Aorta fällt während der Diastole regelmäßig auf 0 mmHg ab',
      ],
      correctIndices: [0, 1, 2],
      explanation:
        'Durch geschlossene Aortenklappe und elastische Aortenwand bleibt der Aortendruck diastolisch bei ca. 80 mmHg.',
    },
    {
      id: 'hz-a-ma8',
      prompt: 'Welche Aussagen zum Tiervergleich (Folie 8) sind fachlich richtig?',
      options: [
        'Fische besitzen einen einfachen Kreislauf über die Kiemen',
        'Reptilien besitzen einen doppelten Kreislauf mit unvollständig getrennter Herzkammer',
        'Gliederfüßer/Weichtiere haben ein offenes System mit Hämolymphe',
        'Fische haben eine vollständig viergeteilte Doppelpumpe wie Säugetiere',
      ],
      correctIndices: [0, 1, 2],
      explanation:
        'Fische haben einen einfachen Kreislauf mit nur einem Vorhof und einer Kammer.',
    },
    {
      id: 'hz-a-ma9',
      prompt: 'Welche Gefäße gehören unmittelbar zur Eigenversorgung des Herzmuskels (Folie 11)?',
      options: [
        'Linke und rechte Herzkranzarterie (A. coronaria sinistra & dextra)',
        'Große, mittlere und kleine Herzvene (V. cardiaca magna, media, parva)',
        'Koronarvenensinus (Sinus coronarius)',
        'Vena cava inferior und Bauchaorta',
      ],
      correctIndices: [0, 1, 2],
      explanation:
        'Die Koronararterien versorgen das Myokard bis zur Herzspitze; die Herzvenen sammeln das Blut in den Sinus coronarius.',
    },
    {
      id: 'hz-a-ma10',
      prompt: 'Welche Zahlenwerte bzw. Details sind am Druckdiagramm (Folie 9) abzulesen?',
      options: [
        'In der linken Kammer steigt der Druck in der Systole bis ca. 120–125 mmHg (ca. 16 kPa)',
        'Der Druck im linken Vorhof bewegt sich niedrig um ca. 5–12 mmHg',
        'Der Aortendruck schwankt etwa zwischen 80 mmHg (diastolisch) und 120 mmHg (systolisch)',
        'In der rechten Kammer erreicht der Druck bis zu 240 mmHg',
      ],
      correctIndices: [0, 1, 2],
      explanation:
        'Im Niederdruck-Lungenkreislauf erreicht die rechte Kammer nur rund 25–32 mmHg, nicht 240 mmHg.',
    },
  ],
  openQuestions: [
    {
      id: 'hz-a-oq1',
      prompt: 'Beschreibe alle 4 Schichten rund um das Herz von innen nach außen und erkläre, warum die linke Herzkammer deutlich dicker ist.',
      sampleAnswer:
        'Von innen nach außen folgen: 1. Endokard (glatte Innenauskleidung, bildet die Klappen), 2. Myokard (Muskelschicht für die Pumparbeit), 3. Epikard (äußere Hüllschicht direkt am Herzmuskel) und 4. Perikard (äußerer Herzbeutel mit schützendem Perikardspalt). Die linke Herzkammer (Ventriculus sinister) hat ein viel dickeres Myokard, weil sie rund 5–6-mal höheren Druck (~120 mmHg) für den langen Körperkreislauf aufbauen muss.',
      maxPoints: 4,
      keywords: [
        { label: 'Endokard & Myokard genannt', patterns: ['endokard', 'myokard'], points: 1 },
        { label: 'Epikard & Perikard (Herzbeutel) genannt', patterns: ['epikard', 'perikard'], points: 1 },
        { label: 'Reihenfolge innen → außen korrekt', patterns: ['innen', 'aussen', 'außen'], points: 1 },
        { label: 'Druck / Körperkreislauf erklärt', patterns: ['koerperkreislauf', 'körperkreislauf', 'druck', 'widerstand', '120'], points: 1 },
      ],
    },
    {
      id: 'hz-a-oq2',
      prompt: 'Erkläre den genauen Aufbau und die Mechanik einer Segelklappe bei Öffnung (Diastole) und Verschluss (Systole).',
      sampleAnswer:
        'Die Segelklappen (rechts Trikuspidalklappe mit 3 Segeln, links Mitralklappe mit 2 Segeln) sind über Sehnenfäden (Chordae tendineae) an Papillarmuskeln der Herzkammer verankert. Bei geöffneter Segelklappe (Diastole) strömt Blut aus dem Vorhof in die Kammer und die Sehnenfäden sind erschlafft. Beim Verschluss in der Systole spannen Papillarmuskeln und Sehnenfäden an und verhindern, dass die Klappensegel in den Vorhof zurückschlagen.',
      maxPoints: 4,
      keywords: [
        { label: 'Trikuspidal- & Mitralklappe benannt', patterns: ['trikuspidal', 'mitral', 'bikuspidal'], points: 1 },
        { label: 'Sehnenfäden (Chordae) genannt', patterns: ['sehnenfaeden', 'sehnenfäden', 'chordae'], points: 1 },
        { label: 'Papillarmuskel genannt', patterns: ['papillar'], points: 1 },
        { label: 'Erschlafft (offen) vs. gespannt (kein Durchschlagen)', patterns: ['erschlafft', 'gespannt', 'durchschlagen', 'umschlagen', 'vorhof'], points: 1 },
      ],
    },
    {
      id: 'hz-a-oq3',
      prompt: 'Nenne alle Stationen des Erregungsleitungssystems des Herzens in exakter Reihenfolge vom Startpunkt bis in die Kammern.',
      sampleAnswer:
        'Der elektrische Reiz entsteht autonom im Sinusknoten (rechter Vorhof), wandert zum AV-Knoten (kurze Verzögerung für Vorhoffüllung), tritt über das His-Bündel durch die Klappenebene ins Septum ein, teilt sich in den rechten und linken Kammerschenkel und erreicht über die Purkinje-Fasern die Arbeitsmuskulatur der Herzkammern.',
      maxPoints: 4,
      keywords: [
        { label: 'Sinusknoten', patterns: ['sinusknoten'], points: 1 },
        { label: 'AV-Knoten & His-Bündel', patterns: ['av-knoten', 'av knoten', 'his'], points: 1 },
        { label: 'Rechter & linker Kammerschenkel', patterns: ['kammerschenkel', 'schenkel', 'tawara'], points: 1 },
        { label: 'Purkinje-Fasern', patterns: ['purkinje'], points: 1 },
      ],
    },
    {
      id: 'hz-a-oq4',
      prompt: 'Beschreibe den Blutfluss durch beide Herzhälften von der oberen/unteren Hohlvene bis zur Aorta (inklusive aller 4 Klappen).',
      sampleAnswer:
        'Sauerstoffarmes Blut gelangt über Vena cava superior und inferior in den rechten Vorhof → durch die Trikuspidalklappe in die rechte Kammer → durch die Pulmonalklappe in die Pulmonalarterien zur Lunge. Nach der O₂-Aufnahme fließt es über die Pulmonalvenen in den linken Vorhof → durch die Mitralklappe in die linke Kammer → durch die Aortenklappe in die Aorta in den Körperkreislauf.',
      maxPoints: 5,
      keywords: [
        { label: 'Hohlvenen → Rechter Vorhof', patterns: ['hohlvene', 'vena cava', 'rechter vorhof', 'atrium dextrum'], points: 1 },
        { label: 'Trikuspidalklappe → Rechte Kammer → Pulmonalklappe', patterns: ['trikuspidal', 'pulmonalklappe', 'pulmonalarterie'], points: 1.5 },
        { label: 'Lunge → Pulmonalvenen → Linker Vorhof', patterns: ['lungenvene', 'pulmonalvene', 'linker vorhof', 'atrium sinistrum'], points: 1 },
        { label: 'Mitralklappe → Linke Kammer → Aortenklappe → Aorta', patterns: ['mitral', 'aortenklappe', 'aorta'], points: 1.5 },
      ],
    },
  ],
  diagramTasks: [
    DIAGRAM_TASKS[0],
    DIAGRAM_TASKS[1],
    DIAGRAM_TASKS[2],
    DIAGRAM_TASKS[3],
  ],
};

const VARIANT_B: PracticeTestVariant = {
  id: 'variante-b',
  title: 'Probetest B: Klappen, Herzzyklus & Koronargefäße',
  subtitle:
    '10 Single Choice, 10 Multiple Answer, 4 Offene Fragen + 4 Schwerpunkt-Grafiken.',
  estimatedMinutes: 25,
  singleChoice: [
    {
      id: 'hz-b-sc1',
      prompt: 'Welcher anatomische Begriff bezeichnet die Scheidewand zwischen den beiden Herzhälften?',
      options: ['Septum', 'Perikard', 'Sinusknoten', 'Sinus coronarius'],
      correctIndex: 0,
      explanation:
        'Das muskulöse Septum trennt rechte (O₂-arme) und linke (O₂-reiche) Herzhälfte komplett voneinander.',
    },
    {
      id: 'hz-b-sc2',
      prompt: 'Welche zwei Phasen bilden gemeinsam die Diastole laut Folie 9?',
      options: [
        'Entspannungsphase und Füllungsphase',
        'Anspannungsphase und Austreibungsphase',
        'Erregungsphase und Auswurfphase',
        'Klappenverschluss und Vorhofauswurf allein',
      ],
      correctIndex: 0,
      explanation:
        'Diastole = Entspannungsphase (Taschenklappen zu) + Füllungsphase (Segelklappen offen). Systole = Anspannung + Austreibung.',
    },
    {
      id: 'hz-b-sc3',
      prompt: 'Wie hoch steigt der Druck in der linken Herzkammer während der Austreibungsphase etwa an?',
      options: [
        'Auf ca. 120–125 mmHg (ca. 16 kPa)',
        'Auf ca. 12 mmHg',
        'Auf ca. 30 mmHg',
        'Auf über 350 mmHg',
      ],
      correctIndex: 0,
      explanation:
        'Auf Folie 9 liegt das systolische Maximum in linker Kammer und Aorta bei etwa 120–125 mmHg (16 kPa).',
    },
    {
      id: 'hz-b-sc4',
      prompt: 'Welches Tierbeispiel auf Folie 8 besitzt einen doppelten Kreislauf mit nur unvollständig getrennter Herzkammer?',
      options: ['Reptilien', 'Fische', 'Gliederfüßer', 'Weichtiere'],
      correctIndex: 0,
      explanation:
        'Fische besitzen einen einfachen Kiemenkreislauf, Gliederfüßer/Weichtiere ein offenes System und Reptilien eine unvollständig getrennte Kammer.',
    },
    {
      id: 'hz-b-sc5',
      prompt: 'Welcher Knoten verlangsamt die Erregung kurzzeitig, damit die Vorhöfe vor der Kammerkontraktion entleert werden?',
      options: [
        'Der AV-Knoten',
        'Der Sinusknoten',
        'Die Purkinje-Fasern',
        'Die Papillarmuskeln',
      ],
      correctIndex: 0,
      explanation:
        'Der AV-Knoten verzögert den Impuls kurz, bevor das Signal über das His-Bündel rasch in die Kammern weiterläuft.',
    },
    {
      id: 'hz-b-sc6',
      prompt: 'Wo befindet sich die Aortenklappe in der Aufsicht auf die Klappenebene (Folie 6)?',
      options: [
        'Zentral zwischen Pulmonal-, Trikuspidal- und Mitralklappe',
        'Ganz hinten am Koronarvenensinus',
        'Unterhalb der Herzspitze (Apex cordis)',
        'Direkt in der Vena cava superior',
      ],
      correctIndex: 0,
      explanation:
        'Die drei-taschige Aortenklappe sitzt zentral im Herzskelett; vorne liegt die Pulmonalklappe, seitlich-hinten Trikuspidal- und Mitralklappe.',
    },
    {
      id: 'hz-b-sc7',
      prompt: 'Welche Struktur verhindert während der Füllungsphase, dass Blut aus der Aorta in die entspannte linke Kammer zurückstürzt?',
      options: [
        'Die geschlossene Aortenklappe (Taschenklappe)',
        'Die geschlossene Mitralklappe',
        'Die Sehnenfäden der Trikuspidalklappe',
        'Das äußere Perikard',
      ],
      correctIndex: 0,
      explanation:
        'Mit Einsetzen der Diastole drückt die Blutsäule der Aorta die drei Taschen der Aortenklappe sofort dicht zusammen.',
    },
    {
      id: 'hz-b-sc8',
      prompt: 'Wo entspringen die linke und rechte Herzkranzarterie (A. coronaria sinistra & dextra)?',
      options: [
        'Direkt am Anfang der Aorta oberhalb der Aortenklappe',
        'Aus dem rechten Vorhof',
        'Aus der linken Pulmonalvene',
        'Aus der Vena cardiaca magna',
      ],
      correctIndex: 0,
      explanation:
        'Direkt oberhalb der Aortenklappe zweigen beide Koronararterien aus der Aortenwurzel in das Myokard ab.',
    },
    {
      id: 'hz-b-sc9',
      prompt: 'Was passiert mit den Sehnenfäden einer Segelklappe während der Kammerfüllung (geöffnete Segelklappe)?',
      options: [
        'Sie sind erschlafft und die Segel hängen frei in Richtung Kammer',
        'Sie sind extrem gespannt und drücken die Segel zu',
        'Sie kontrahieren elektrisch wie der Sinusknoten',
        'Sie ziehen sich in den Vorhof zurück',
      ],
      correctIndex: 0,
      explanation:
        'Laut Abb. 7 (Folie 6): Geöffnete Segelklappe = Sehnenfäden der Segelklappe erschlafft; Geschlossene Segelklappe = Sehnenfäden gespannt.',
    },
    {
      id: 'hz-b-sc10',
      prompt: 'Welche drei Gefäßgruppen bilden am Aortenbogen auf Folie 4 den Abgang in Richtung Kopf und Arme?',
      options: [
        'Kopf-Halsarterien und Arterien für die obere Extremität',
        'Vena cava superior und Koronarvenen',
        'Rechte und linke Pulmonalvenen',
        'Bauchaorta und Vena cava inferior',
      ],
      correctIndex: 0,
      explanation:
        'Oben am Aortenbogen entspringen die Gefäße für die obere Extremität und die Kopf-Halsarterien.',
    },
  ],
  multipleAnswer: [
    {
      id: 'hz-b-ma1',
      prompt: 'Welche Vorgänge gehören zur Systole des Herzens (Folie 9)?',
      options: [
        'Anspannungsphase mit angesporntem Myokard bei geschlossenen Klappen',
        'Austreibungsphase mit geöffneter Pulmonal- und Aortenklappe',
        'Gespannte Sehnenfäden an den geschlossenen Segelklappen',
        'Geöffnete Trikuspidal- und Mitralklappe zum Befüllen der Kammern',
      ],
      correctIndices: [0, 1, 2],
      explanation:
        'Während der Systole sind Segelklappen geschlossen (mit gespannten Sehnenfäden) und in der Austreibungsphase beide Taschenklappen geöffnet.',
    },
    {
      id: 'hz-b-ma2',
      prompt: 'Welche Strukturen liegen auf der Rück- bzw. Außenansicht der Koronarversorgung (Folie 11)?',
      options: [
        'Große Herzvene (V. cardiaca magna)',
        'Mittlere Herzvene (V. cardiaca media) & kleine Herzvene (V. cardiaca parva)',
        'Koronarvenensinus (Sinus coronarius)',
        'Pulmonalklappe und His-Bündel an der Außenhaut',
      ],
      correctIndices: [0, 1, 2],
      explanation:
        'Alle drei Herzvenen münden in den rückseitigen Koronarvenensinus, der in den rechten Vorhof abfließt.',
    },
    {
      id: 'hz-b-ma3',
      prompt: 'Welche Aufgaben oder Merkmale gehören zur linken Herzhälfte?',
      options: [
        'Atrium sinistrum nimmt das O₂-reiche Blut aus den Pulmonalvenen auf',
        'Die Mitralklappe (2 Segel) liegt zwischen linkem Vorhof und linker Kammer',
        'Ventriculus sinister wirft Blut durch die Aortenklappe in die Aorta aus',
        'Sie pumpt O₂-armes Blut durch die Pulmonalarterie in die Lunge',
      ],
      correctIndices: [0, 1, 2],
      explanation:
        'Das linke Herz bearbeitet ausschließlich sauerstoffreiches Blut für den Körperkreislauf.',
    },
    {
      id: 'hz-b-ma4',
      prompt: 'Welche der folgenden Klappen sind Taschenklappen mit drei halbmondförmigen Taschen?',
      options: [
        'Aortenklappe',
        'Pulmonalklappe',
        'Trikuspidalklappe',
        'Mitralklappe',
      ],
      correctIndices: [0, 1],
      explanation:
        'Aorten- und Pulmonalklappe sind Taschenklappen; Trikuspidal- und Mitralklappe sind Segelklappen.',
    },
    {
      id: 'hz-b-ma5',
      prompt: 'Welche der folgenden Begriffe bezeichnen Teile der Herzwand bzw. des Herzbeutels (Folie 2)?',
      options: ['Endokard', 'Myokard', 'Epikard', 'Perikard'],
      correctIndices: [0, 1, 2, 3],
      explanation:
        'Alle vier Begriffe beschreiben die Lagen von der Herzinnenhaut bis zum äußeren Herzbeutel.',
    },
    {
      id: 'hz-b-ma6',
      prompt: 'Welche Aussagen zum Erregungsleitungssystem (Folie 10) stimmen?',
      options: [
        'Der Sinusknoten liegt im rechten Vorhof und gibt den Takt vor',
        'Der Impuls wandert über den AV-Knoten zum His-Bündel',
        'Rechter und linker Kammerschenkel ziehen entlang des Septums nach unten',
        'Purkinje-Fasern verteilen das Signal in die Kammerwände',
      ],
      correctIndices: [0, 1, 2, 3],
      explanation:
        'Alle vier Punkte entsprechen exakt dem Ablauf auf Folie 10.',
    },
    {
      id: 'hz-b-ma7',
      prompt: 'Welche Behauptungen zu Arterien und Venen am Herzen sind korrekt?',
      options: [
        'Die Pulmonalarterie führt O₂-armes Blut vom Herzen zur Lunge',
        'Die Pulmonalvene führt O₂-reiches Blut von der Lunge zum Herzen',
        'Die Vena cava superior und inferior führen O₂-armes Blut zum rechten Vorhof',
        'Jede Arterie am Herzen transportiert zwingend O₂-reiches Blut',
      ],
      correctIndices: [0, 1, 2],
      explanation:
        'Arterien führen vom Herzen weg (deshalb ist das Blut in der Pulmonalarterie O₂-arm!), Venen zum Herzen hin.',
    },
    {
      id: 'hz-b-ma8',
      prompt: 'Was lässt sich zur Druckkurve auf Folie 9 festhalten?',
      options: [
        'Im linken Vorhof bleiben die Drücke sehr niedrig (unter ca. 12 mmHg)',
        'Während der Austreibung liegen die Kurven von linker Kammer und Aorta fast deckungsgleich (~120 mmHg)',
        'Zu Beginn der Diastole sinkt der Kammerdruck steil ab, während der Aortendruck um ~80 mmHg hoch bleibt',
        'In der Diastole steigt der linke Kammerdruck dauerhaft über 150 mmHg',
      ],
      correctIndices: [0, 1, 2],
      explanation:
        'In der Diastole erschlafft die linke Kammer und ihr Druck fällt nahezu auf 0–5 mmHg ab.',
    },
    {
      id: 'hz-b-ma9',
      prompt: 'Welche Vergleichsmerkmale stammen aus Folie 8 (Abb. 10)?',
      options: [
        'Gliederfüßer/Weichtiere: offenes Kreislaufsystem mit Hämolymphe',
        'Fische: einfacher Kreislauf Herz → Kiemen → Körper',
        'Reptilien: doppelter Kreislauf mit unvollständig getrennter Herzkammer',
        'Säugetiere/Vögel: vollständig getrenntes Herz ohne Mischblut',
      ],
      correctIndices: [0, 1, 2, 3],
      explanation:
        'Alle vier Aussagen beschreiben den evolutionären Kreislaufvergleich exakt.',
    },
    {
      id: 'hz-b-ma10',
      prompt: 'Wodurch wird ein Rückschlag der geschlossenen Mitralklappe in den linken Vorhof verhindert?',
      options: [
        'Durch gespannte Sehnenfäden (Chordae tendineae)',
        'Durch die Kontraktion der Papillarmuskeln in der Kammerwand',
        'Durch die reißfeste Bindegewebsstruktur der Klappensegel',
        'Durch den geschlossenen Perikardspalt außen am Herzen',
      ],
      correctIndices: [0, 1, 2],
      explanation:
        'Klappensegel, gespannte Sehnenfäden und Papillarmuskeln wirken als mechanisches Sicherungssystem zusammen.',
    },
  ],
  openQuestions: [
    {
      id: 'hz-b-oq1',
      prompt: 'Erkläre den Unterschied zwischen Lungenkreislauf und Körperkreislauf sowie die Rolle von rechter und linker Herzhälfte.',
      sampleAnswer:
        'Der kleine Lungenkreislauf startet im rechten Ventrikel, führt O₂-armes Blut über die Pulmonalarterien zur Lunge (Gasaustausch) und über Pulmonalvenen in den linken Vorhof (Niederdrucksystem). Der große Körperkreislauf startet in der muskelstarken linken Kammer, pumpt O₂-reiches Blut über die Aorta in Kopf und gesamten Körper und kehrt O₂-arm über Vena cava superior/inferior in den rechten Vorhof zurück.',
      maxPoints: 4,
      keywords: [
        { label: 'Lungenkreislauf: rechts → Lunge', patterns: ['lungenkreislauf', 'kleiner', 'pulmonal', 'lunge'], points: 1 },
        { label: 'Körperkreislauf: links → Aorta → Körper', patterns: ['koerperkreislauf', 'körperkreislauf', 'aorta', 'koerper', 'körper'], points: 1 },
        { label: 'O₂-arm vs. O₂-reich sauber zugeordnet', patterns: ['sauerstoffarm', 'sauerstoffreich', 'o2'], points: 1 },
        { label: 'Hohlvenen als Rückweg genannt', patterns: ['hohlvene', 'vena cava'], points: 1 },
      ],
    },
    {
      id: 'hz-b-oq2',
      prompt: 'Vergleiche Systole und Diastole: Was macht das Myokard, welche Klappen sind offen/geschlossen und wie verhalten sich die Druckkurven links?',
      sampleAnswer:
        'Systole (Anspannungs- und Austreibungsphase): Das Myokard kontrahiert, Segelklappen (Trikuspidal & Mitral) schließen dicht, Pulmonal- & Aortenklappe öffnen bei Überschreiten von ~80 mmHg, linker Kammerdruck und Aortendruck erreichen ~120–125 mmHg. Diastole (Entspannungs- und Füllungsphase): Myokard erschlafft, Taschenklappen schließen, Segelklappen öffnen sich, linker Kammerdruck sinkt nahe 0–5 mmHg, während die Aorta bei ~80 mmHg bleibt.',
      maxPoints: 5,
      keywords: [
        { label: 'Systole (Anspannung & Austreibung) erklärt', patterns: ['systole', 'anspannung', 'austreibung'], points: 1.5 },
        { label: 'Diastole (Entspannung & Füllung) erklärt', patterns: ['diastole', 'entspannung', 'fuellung', 'füllung'], points: 1.5 },
        { label: 'Klappenstellung je Phase korrekt', patterns: ['taschenklappe', 'segelklappe', 'aortenklappe', 'mitralklappe'], points: 1 },
        { label: 'Druckwerte (~80 / ~120 mmHg) angegeben', patterns: ['120', '80', 'mmhg', 'windkessel'], points: 1 },
      ],
    },
    {
      id: 'hz-b-oq3',
      prompt: 'Warum braucht der Herzmuskel eigene Koronargefäße, und über welche Venen gelangt das verbrauchte Blut zurück?',
      sampleAnswer:
        'Da die Herzwand viel zu dick ist für direkte Diffusion aus den Herzhöhlen, versorgen die linke und rechte Herzkranzarterie (A. coronaria sinistra & dextra, ab der Aortenbasis) das Myokard bis zur Herzspitze. Das verbrauchte venöse Blut fließt über die große (V. cardiaca magna), mittlere (V. cardiaca media) und kleine Herzvene (V. cardiaca parva) in den Koronarvenensinus (Sinus coronarius) und zurück in den rechten Vorhof.',
      maxPoints: 4,
      keywords: [
        { label: 'Versorgung von außen nötig (Myokarddicke)', patterns: ['diffusion', 'dick', 'myokard', 'sauerstoff'], points: 1 },
        { label: 'A. coronaria sinistra & dextra genannt', patterns: ['coronaria', 'herzkranzarterie', 'koronararterie'], points: 1 },
        { label: 'Herzvenen (magna / media / parva) genannt', patterns: ['cardiaca', 'herzvene', 'magna', 'media', 'parva'], points: 1 },
        { label: 'Sinus coronarius → rechter Vorhof', patterns: ['sinus coronarius', 'koronarvenensinus', 'rechter vorhof'], points: 1 },
      ],
    },
    {
      id: 'hz-b-oq4',
      prompt: 'Vergleiche den Aufbau des Kreislaufsystems bei Gliederfüßern, Fischen und Reptilien mit dem des Menschen (Folie 8).',
      sampleAnswer:
        'Gliederfüßer/Weichtiere haben einen offenen Kreislauf mit Hämolymphe ohne durchgängige Kapillaren. Fische besitzen einen einfachen Kreislauf über Kiemen (Herz → Kiemen → Körper). Reptilien haben bereits einen doppelten Kreislauf, aber eine unvollständig getrennte Herzkammer (Mischblut). Erst Vögel und Säuger/Menschen besitzen ein vollständig durch ein Septum getrenntes Doppelkreislauf-Herz.',
      maxPoints: 4,
      keywords: [
        { label: 'Gliederfüßer: offen + Hämolymphe', patterns: ['offen', 'haemolymphe', 'hämolymphe'], points: 1 },
        { label: 'Fische: einfacher Kreislauf + Kiemen', patterns: ['einfach', 'kiemen'], points: 1 },
        { label: 'Reptilien: doppelter Kreislauf, unvollständig getrennt', patterns: ['reptil', 'unvollstaendig', 'unvollständig', 'mischblut'], points: 1 },
        { label: 'Mensch: komplett getrennt durch Septum', patterns: ['getrennt', 'septum', 'doppelt'], points: 1 },
      ],
    },
  ],
  diagramTasks: [
    DIAGRAM_TASKS[2],
    DIAGRAM_TASKS[3],
    DIAGRAM_TASKS[4],
    DIAGRAM_TASKS[0],
  ],
};

const VARIANT_C: PracticeTestVariant = {
  ...createRandomizedVariantFromPool([VARIANT_A, VARIANT_B], 1),
  id: 'variante-c',
  title: 'Probetest C: Generalprobe mit allen 5 Herz-Grafiken',
  subtitle:
    'Gemischte 1:1 Prüfung aus allen 11 Folien — Schwerpunkt Bilder beschriften (alle 5 Herz-Grafiken!).',
  diagramTasks: DIAGRAM_TASKS,
};

export const HEART_LEARNING_UNIT: LearningUnitContent = {
  unitCode: 'Lerneinheit 04 · Anatomie',
  summaryKind: 'heart',
  summaryTitle: 'Bau des Herzens & Herzfunktion',
  summaryBadge: 'Lernzusammenfassung · Alle 11 Folien 1:1',
  heroImageUrl: HERO_HEART_IMAGE,
  heroImageAlt:
    'Anatomischer Querschnitt des menschlichen Herzens mit 4 Herzhöhlen, Septum, Klappen, Aorta, Hohlvenen und Koronargefäßen',
  quickTileSummarySubtitle: 'Wandschichten, Klappen, Zyklus & Erregung',
  audioUrl: '/assets/aistudio/Thialer_Herz.mp3',
  audioTitle: 'Thialer Audio-Erklärung: Bau des Herzens & Kreislaufsysteme',
  audioDurationLabel: '70:42',
  audioChapters: [
    {
      timeSec: 0,
      label: '01 · Lage des Herzens im Brustkorb',
      description: 'Brustraum (Mediastinum), Herzspitze links, große Gefäße (Folie 1).',
    },
    {
      timeSec: 385,
      label: '02 · Herzwandschichten (Endokard – Perikard)',
      description: 'Endokard, Myokard links dicker als rechts, Epikard & Perikard (Folie 2).',
    },
    {
      timeSec: 770,
      label: '03 · Die 4 Herzhöhlen & Septum',
      description: 'Atrium dextrum/sinistrum, Ventriculus dexter/sinister, Septum (Folie 3).',
    },
    {
      timeSec: 1155,
      label: '04 · Große Gefäße & Aortenbogen',
      description: 'Hohlvenen, Kopf-Hals-/Armarterien, Pulmonalarterien & -venen (Folie 4).',
    },
    {
      timeSec: 1540,
      label: '05 · Die 4 Herzklappen im Längsschnitt',
      description: 'Trikuspidal-, Pulmonal-, Mitral- und Aortenklappe (Folie 5).',
    },
    {
      timeSec: 1925,
      label: '06 · Klappenebene & Sehnenfäden-Mechanik',
      description: 'Aufsicht, geöffnete vs. geschlossene Segelklappe, Papillarmuskel (Folie 6).',
    },
    {
      timeSec: 2310,
      label: '07 · Blutweg durch beide Herzhälften',
      description: 'Durchlauf von der Hohlvene über Lunge bis zur Aorta (Folie 7).',
    },
    {
      timeSec: 2695,
      label: '08 · Doppelter Kreislauf & Tiervergleich',
      description: 'Gliederfüßer (Hämolymphe), Fische (Kiemen), Reptilien & Mensch (Folie 8).',
    },
    {
      timeSec: 3080,
      label: '09 · Herzzyklus & Druckkurve (Systole/Diastole)',
      description: 'Anspannung, Austreibung, Entspannung, Füllung & mmHg-Kurve (Folie 9).',
    },
    {
      timeSec: 3465,
      label: '10 · Erregungsleitungssystem',
      description: 'Sinusknoten → AV-Knoten → His-Bündel → Kammerschenkel → Purkinje (Folie 10).',
    },
    {
      timeSec: 3850,
      label: '11 · Herzkranzgefäße (Blutversorgung)',
      description: 'Koronararterien, große/mittlere/kleine Herzvene & Sinus coronarius (Folie 11).',
    },
  ],
  videoNote:
    'Die komplette Thialer-Audio-Erklärung (70:42 Min.) sowie alle 11 Unterrichtsfolien stehen hier direkt bereit; über den NotebookLM-Link kannst du zusätzlich Audio-Overview, Erklärvideo und Mindmap 1:1 aufrufen.',
  mediaExternalUrl: NOTEBOOK_MEDIA_AND_MINDMAP_URL,
  mediaExternalLabel: 'Audio, Video & Mindmap 1:1 in NotebookLM öffnen',
  slides: SLIDES,
  mindmapExternalUrl: NOTEBOOK_MEDIA_AND_MINDMAP_URL,
  mindmapExternalLabel: 'Mindmap, Audio & Video 1:1 in NotebookLM öffnen',
  mindmapRoot: HEART_MINDMAP,
  summaryIntro:
    'Dieser prüfungssichere Leitfaden deckt alle 11 Unterrichtsfolien zum Bau des Herzens 1:1 ab: Lage & Herzwandschichten, die vier Herzhöhlen mit lateinischen Namen, alle großen Gefäße, alle 4 Herzklappen samt Sehnenfäden-Mechanik, Blutfluss & Tiervergleich, Systole/Diastole mit Druckkurve, Erregungsleitung sowie die Herzkranzgefäße.',
  summarySections: [
    {
      id: 'lage-wandschichten',
      number: '01',
      title: 'Lage im Brustkorb & Aufbau der Herzwand',
      lead: 'Schutz durch den Herzbeutel und enorm kräftiges linkes Myokard für den Systemdruck (Folien 1–2).',
      images: [
        {
          url: '/assets/aistudio/85a2f9395d5f4b048f8e5ec72e388b7a-1_5d910485.png',
          alt: 'Herzwandschichten im Querschnitt: Endokard, Myokard, Epikard und Perikard',
          caption: 'Folie 2: Herzwandschichten von innen nach außen und deutlich dickeres Myokard der linken Herzkammer.',
        },
      ],
      keyPoints: [
        {
          term: 'Topographische Lage (Folie 1)',
          detail:
            'Das Herz liegt geschützt im Brustkorb zwischen den beiden Lungenflügeln; rund zwei Drittel liegen links der Körpermitte, die Herzspitze (Apex cordis) weist nach vorne unten links.',
        },
        {
          term: 'Endokard (Herzinnenhaut)',
          detail:
            'Spiegelglatte innerste Auskleidung aller vier Herzhöhlen. Sie verhindert Blutgerinnsel (Thromben) und bildet durch Einfaltungen die vier Herzklappen.',
        },
        {
          term: 'Myokard (Herzmuskelschicht)',
          detail:
            'Kräftigste, quergestreifte aber unwillkürliche Muskelschicht. Links (Ventriculus sinister) ist das Myokard ca. 3× dicker als rechts, um ~120 mmHg Körperdruck zu erzeugen.',
        },
        {
          term: 'Epikard & Perikard (Herzbeutel)',
          detail:
            'Das Epikard liegt außen direkt auf dem Myokard; das Perikard bildet den festen äußeren Herzbeutel. Dazwischen ermöglicht der flüssigkeitsgefüllte Perikardspalt reibungsfreies Schlagen.',
        },
      ],
      examTip:
        'Schichtfolge von innen nach außen immer merken: Endokard → Myokard → Epikard → Perikard!',
    },
    {
      id: 'herzhohlen-septum',
      number: '02',
      title: 'Die 4 Herzhöhlen & die Herzscheidewand (Septum)',
      lead: 'Vier klar getrennte Räume: Patientensicht auf Abbildungen beachten (Folie 3).',
      images: [
        {
          url: '/assets/aistudio/85a2f9395d5f4b048f8e5ec72e388b7a-2_ecf7169b.png',
          alt: 'Die vier Herzhöhlen: Atrium dextrum, Ventriculus dexter, Atrium sinistrum, Ventriculus sinister und Septum',
          caption: 'Folie 3: Die vier Herzhöhlen und das Septum (Anatomisch rechts steht in der Frontansicht links).',
        },
      ],
      keyPoints: [
        {
          term: 'Atrium dextrum (rechter Vorhof)',
          detail:
            'Liegt in der Frontansicht links oben. Sammelt das sauerstoffarme Blut aus der oberen und unteren Hohlvene sowie dem Koronarvenensinus.',
        },
        {
          term: 'Ventriculus dexter (rechte Kammer)',
          detail:
            'Liegt in der Frontansicht links unten. Besitzt ein schmaleres Myokard und pumpt O₂-armes Blut durch die Pulmonalklappe in den Lungenkreislauf.',
        },
        {
          term: 'Atrium sinistrum (linker Vorhof)',
          detail:
            'Liegt in der Frontansicht rechts oben. Empfängt frisch mit Sauerstoff angereichertes Blut aus den rechten und linken Pulmonalvenen.',
        },
        {
          term: 'Ventriculus sinister & Septum',
          detail:
            'Die linke Kammer wirft O₂-reiches Blut mit hohem Druck in die Aorta aus. Das muskulöse Septum trennt rechte und linke Herzhälfte absolut dicht.',
        },
      ],
      examTip:
        'Bei Bildbeschriftungen immer „spiegelverkehrt“ denken: Was für den Betrachter links liegt, ist die rechte Herzhälfte (dexter)!',
    },
    {
      id: 'grosse-gefaesse',
      number: '03',
      title: 'Große Gefäße am Herzen & Blutfluss durch die Herzhöhlen',
      lead: 'Alle Zu- und Abflüsse mit exakten Fachbegriffen (Folien 4 & 7).',
      images: [
        {
          url: '/assets/aistudio/85a2f9395d5f4b048f8e5ec72e388b7a-3_a58af837.png',
          alt: 'Große Herzgefäße: Vena cava superior/inferior, Aortenbogen, Kopf-Halsarterien, Pulmonalarterien und Pulmonalvenen',
          caption: 'Folie 4: Zu- und abführende große Gefäße sowie oberflächliche Koronargefäße.',
        },
      ],
      visualWidget: 'heart_flow_pathway',
      keyPoints: [
        {
          term: 'Vena cava superior & inferior',
          detail:
            'Obere Hohlvene (Kopf, Hals, Arme) und untere Hohlvene (Rumpf, Bauch, Beine) führen sauerstoffarmes Körperblut zurück ins Atrium dextrum.',
        },
        {
          term: 'Aorta, Aortenbogen & Bauchaorta',
          detail:
            'Aus dem Bogen der Hauptschlagader zweigen Arterien für die obere Extremität und Kopf-Halsarterien ab; abwärts setzt sie sich als Bauchaorta fort.',
        },
        {
          term: 'Pulmonalarterien vs. Pulmonalvenen',
          detail:
            'Rechte und linke Pulmonalarterien transportieren O₂-armes Blut vom Herzen ZUR Lunge; rechte und linke Pulmonalvenen führen O₂-reiches Blut VON der Lunge ZUM linken Vorhof.',
        },
        {
          term: 'Richtungsregel',
          detail:
            'Arterien führen IMMER vom Herzen weg, Venen führen IMMER zum Herzen hin — entscheidend ist die Flussrichtung, nicht der Sauerstoffgehalt!',
        },
      ],
      examTip:
        'Prüfungsklassiker: Pulmonalarterien sind O₂-arm, Pulmonalvenen sind O₂-reich!',
    },
    {
      id: 'herzklappen-mechanik',
      number: '04',
      title: 'Die 4 Herzklappen & Segelklappen-Mechanik',
      lead: 'Aufbau, Lage in der Klappenebene und Verankerung über Sehnenfäden und Papillarmuskeln (Folien 5–6).',
      images: [
        {
          url: '/assets/aistudio/85a2f9395d5f4b048f8e5ec72e388b7a-4_84c7d0b0.png',
          alt: 'Die vier Herzklappen im Längsschnitt: Trikuspidalklappe, Pulmonalklappe, Mitralklappe und Aortenklappe',
          caption: 'Folie 5: Alle vier Herzklappen in ihrer funktionellen Position im Längsschnitt.',
        },
        {
          url: '/assets/aistudio/85a2f9395d5f4b048f8e5ec72e388b7a-5_19f99183.png',
          alt: 'Klappenebene in Aufsicht und Segelklappenmechanik mit Sehnenfäden und Papillarmuskeln',
          caption: 'Folie 6: Aufsicht auf die Klappenebene und geöffnete vs. geschlossene Segelklappe.',
        },
      ],
      visualWidget: 'heart_valves_matrix',
      keyPoints: [
        {
          term: 'Trikuspidalklappe (3 Segel)',
          detail:
            'Rechtsseitige Segelklappe zwischen Atrium dextrum und Ventriculus dexter.',
        },
        {
          term: 'Mitralklappe / Bikuspidalklappe (2 Segel)',
          detail:
            'Linksseitige Segelklappe zwischen Atrium sinistrum und Ventriculus sinister.',
        },
        {
          term: 'Pulmonalklappe & Aortenklappe (Taschenklappen)',
          detail:
            'Besitzen jeweils drei halbmondförmige Taschen ohne Sehnenfäden; öffnen bei der Austreibung und schließen passiv zu Beginn der Diastole.',
        },
        {
          term: 'Sehnenfäden & Papillarmuskeln',
          detail:
            'Bei geöffneter Segelklappe erschlafft; bei geschlossener Segelklappe (Systole) gespannt, um ein Durchschlagen der Segel in die Vorhöfe zu verhindern.',
        },
      ],
      examTip:
        'Merke die Eselsbrücke: „Tri“ (3) sitzt rechts, „Bi“ / Mitral (2) sitzt links (links = Bischofsmütze).',
    },
    {
      id: 'kreislauf-tiervergleich',
      number: '05',
      title: 'Doppelter Blutkreislauf & Tiervergleich der Kreislaufsysteme',
      lead: 'Lungen- und Körperkreislauf des Menschen im Vergleich zu Gliederfüßern, Fischen und Reptilien (Folien 7–8).',
      images: [
        {
          url: '/assets/aistudio/85a2f9395d5f4b048f8e5ec72e388b7a-7_d4ef5697.png',
          alt: 'Blutkreislauf und Vergleich von Gliederfüßern/Weichtieren, Fischen und Reptilien',
          caption: 'Folie 8: Schemata des Lungen-/Körperkreislaufs sowie tierischer Kreislaufsysteme (Abb. 10).',
        },
      ],
      keyPoints: [
        {
          term: 'Mensch: Geschlossener doppelter Kreislauf',
          detail:
            'Strikte Trennung von Lungenkreislauf (Niederdruck) und Körperkreislauf (Hochdruck); O₂-armes Blut (blau) und O₂-reiches Blut (rot) mischen sich nie.',
        },
        {
          term: 'Gliederfüßer & Weichtiere',
          detail:
            'Offener Kreislauf: Ein Herz pumpt Hämolymphe frei durch Körperräume an den Organen vorbei statt durch geschlossene Kapillarnetze.',
        },
        {
          term: 'Fische (einfacher Kreislauf)',
          detail:
            'Nur eine Pumpstrecke in Reihe: Herz → Kiemen (Sauerstoffaufnahme) → Körper → zurück zum Herzen.',
        },
        {
          term: 'Reptilien (unvollständig getrennt)',
          detail:
            'Besitzen bereits einen Lungen- und Körperkreislauf, aber die Herzkammer ist nur unvollständig getrennt → teilweise Mischblut.',
        },
      ],
      examTip:
        'Für Folie 8 immer alle drei Vergleichstiere parat haben: Gliederfüßer (Hämolymphe, offen), Fische (Kiemen, einfach), Reptilien (doppelt, unvollständige Trennung).',
    },
    {
      id: 'herzzyklus-druckkurve',
      number: '06',
      title: 'Herzzyklus: Systole, Diastole & Druckkurve',
      lead: 'Vier exakte Arbeitsphasen und das Zusammenspiel von Vorhof-, Kammer- und Aortendruck (Folie 9).',
      images: [
        {
          url: '/assets/aistudio/85a2f9395d5f4b048f8e5ec72e388b7a-8_f42ba764.png',
          alt: 'Herzzyklus mit Systole, Diastole und Druckkurven für Aorta, linke Kammer und linken Vorhof',
          caption: 'Folie 9: Systole (Anspannung & Austreibung), Diastole (Entspannung & Füllung) und Druckdiagramm.',
        },
      ],
      visualWidget: 'heart_cycle_conduction',
      keyPoints: [
        {
          term: 'Systole · 1. Anspannungsphase',
          detail:
            'Myokard spannt an; alle vier Klappen sind vorübergehend geschlossen, der Druck in der linken Kammer steigt steil an.',
        },
        {
          term: 'Systole · 2. Austreibungsphase',
          detail:
            'Sobald der Kammerdruck über ~80 mmHg steigt, öffnen Pulmonal- & Aortenklappe und das Blut wird in Aorta (~120–125 mmHg) & Lungenarterie ausgeworfen.',
        },
        {
          term: 'Diastole · 3. Entspannungsphase',
          detail:
            'Myokard entspannt, Taschenklappen schlagen dicht zu (2. Herzton), der Kammerdruck stürzt steil ab; die Aorta hält ~80 mmHg dank Windkessel.',
        },
        {
          term: 'Diastole · 4. Füllungsphase',
          detail:
            'Fällt der Kammerdruck unter den Vorhofdruck (~5–12 mmHg), öffnen Trikuspidal- & Mitralklappe und beide Kammern füllen sich neu.',
        },
      ],
      examTip:
        'Achte auf Folie 9 auf die Werte links: Aorta 80–120 mmHg (10,6–16 kPa), linke Kammer 2–125 mmHg, linker Vorhof 5–12 mmHg!',
    },
    {
      id: 'erregung-koronargefaesse',
      number: '07',
      title: 'Erregungsleitung & Herzkranzgefäße (Eigenversorgung)',
      lead: 'Schrittmachersystem von Sinusknoten bis Purkinje-Fasern sowie arterielle und venöse Versorgung (Folien 10–11).',
      images: [
        {
          url: '/assets/aistudio/85a2f9395d5f4b048f8e5ec72e388b7a-9_9a4db72b.png',
          alt: 'Erregungsleitungssystem des Herzens: Sinusknoten, AV-Knoten, His-Bündel, Kammerschenkel, Purkinje-Fasern',
          caption: 'Folie 10: Ablauf der elektrischen Erregungsausbreitung im Herzen.',
        },
        {
          url: '/assets/aistudio/85a2f9395d5f4b048f8e5ec72e388b7a-10_e44ecf68.png',
          alt: 'Blutversorgung des Herzens: linke & rechte Herzkranzarterie, Herzspitze, große/mittlere/kleine Herzvene, Koronarvenensinus',
          caption: 'Folie 11: Herzkranzarterien (Vorderansicht) und Herzvenen mit Koronarvenensinus (Hinteransicht).',
        },
      ],
      keyPoints: [
        {
          term: 'Erregungsleitung (Schritt für Schritt)',
          detail:
            'Sinusknoten (primärer Schrittmacher im rechten Vorhof) → AV-Knoten (kurze Pause) → His-Bündel → rechter & linker Kammerschenkel → Purkinje-Fasern (bis in beide Kammern).',
        },
        {
          term: 'Arterielle Herzkranzgefäße',
          detail:
            'Entspringen direkt über der Aortenklappe: linke Herzkranzarterie (A. coronaria sinistra) und rechte Herzkranzarterie (A. coronaria dextra) versorgen das Myokard bis zur Herzspitze.',
        },
        {
          term: 'Herzvenen (Vorder- & Rückseite)',
          detail:
            'Die große Herzvene (V. cardiaca magna), mittlere Herzvene (V. cardiaca media) und kleine Herzvene (V. cardiaca parva) leiten das verbrauchte Blut zurück.',
        },
        {
          term: 'Koronarvenensinus (Sinus coronarius)',
          detail:
            'Sammelgefäß in der hinteren Herzfurche, über das das venöse Koronarblut direkt in den rechten Vorhof (Atrium dextrum) mündet.',
        },
      ],
      examTip:
        'Bei Beschriftungen auf Folie 11 unbedingt die drei lateinischen Venennamen magna / media / parva und den Sinus coronarius auseinanderhalten!',
    },
  ],
  flashcardDecks: [EASY_CARDS, MEDIUM_CARDS, HARD_CARDS],
  practiceTests: [VARIANT_A, VARIANT_B, VARIANT_C],
  sourceNote:
    'Alle Fakten, Fachbegriffe und Abbildungen basieren 1:1 auf den 11 Unterrichtsfolien „Bau des Herzens“ sowie den drei verknüpften NotebookLM-Sets der Klasse 3BT1.',
};
