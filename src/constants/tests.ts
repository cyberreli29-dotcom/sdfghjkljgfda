import type { TestItem } from '../types';
import { BONE_LEARNING_UNIT } from './boneUnitData';
import { BINDEGEWEBE_LEARNING_UNIT } from './connectiveTissueUnitData';
import { VASCULAR_LEARNING_UNIT } from './vascularUnitData';
import { HEART_LEARNING_UNIT } from './heartUnitData';
import { PHYSICS_OSCILLATION_LEARNING_UNIT } from './physicsOscillationUnitData';
import { MATH_TRIGONOMETRY_LEARNING_UNIT } from './mathTrigonometryUnitData';
import { ENGLISH_BAR_CHARTS_TEST } from './englishBarChartsUnitData';

/**
 * Kuratierte Klassen-Tests & Lerneinheiten für 3BT1.
 */
export const CURATED_TESTS: TestItem[] = [
  {
    id: 'anatomie-knochen-1',
    title: 'Aufbau & Funktion unserer Knochen',
    subject: 'anatomie',
    date: 'Lerneinheit 1',
    desc: 'Komplette Prüfungsvorbereitung: Lernzusammenfassung, Audio-Podcast, Mindmap, 3-Level-Karteikarten (Grün/Orange/Rot) und mehrere Probetests mit Bilder-Beschriftung & Noten-Auswertung.',
    summary: BONE_LEARNING_UNIT.summaryIntro,
    tasks: 'Interaktive Probetests (Single Choice, Multiple Answer, Offene Fragen & Bilder beschriften) im Lernstudio öffnen.',
    mindmap: 'Interaktive Mindmap & NotebookLM-Verknüpfung im Lernstudio öffnen.',
    visibility: 'class',
    authorUid: 'curated',
    unit: BONE_LEARNING_UNIT,
  },
  {
    id: 'anatomie-bindegewebe-2',
    title: 'Histologie: Binde-, Fett- & Stützgewebe',
    subject: 'anatomie',
    date: 'Lerneinheit 2',
    desc: 'Komplette Prüfungsvorbereitung: 23 PowerPoint-Folien, Kapitel-Audio-Player, Lernzusammenfassung, Mindmap, 3-Level-Karteikarten (Grün/Orange/Rot) und Probetests mit Histologie-Grafiken.',
    summary: BINDEGEWEBE_LEARNING_UNIT.summaryIntro,
    tasks: 'Interaktive Probetests (Single Choice, Multiple Answer, Offene Fragen & Bindegewebe-Grafiken) im Lernstudio öffnen.',
    mindmap: 'Interaktive Mindmap & NotebookLM-Verknüpfung im Lernstudio öffnen.',
    visibility: 'class',
    authorUid: 'curated',
    unit: BINDEGEWEBE_LEARNING_UNIT,
  },
  {
    id: 'anatomie-gefaesssystem-3',
    title: 'Gefäßsystem & Feinbau der Blutgefäße',
    subject: 'anatomie',
    date: 'Lerneinheit 3',
    desc: 'Komplette Prüfungsvorbereitung: 9 PowerPoint-Folien, Windkessel-Video, Admin-Audio-Upload, Lernzusammenfassung, Mindmap, 3-Level-Karteikarten (Grün/Orange/Rot) und Probetests mit Gefäß-Grafiken.',
    summary: VASCULAR_LEARNING_UNIT.summaryIntro,
    tasks: 'Interaktive Probetests (Single Choice, Multiple Answer, Offene Fragen & Gefäß-Grafiken beschriften) im Lernstudio öffnen.',
    mindmap: 'Interaktive Mindmap & NotebookLM-Verknüpfung im Lernstudio öffnen.',
    visibility: 'class',
    authorUid: 'curated',
    unit: VASCULAR_LEARNING_UNIT,
  },
  {
    id: 'anatomie-herz-4',
    title: 'Bau des Herzens & Kreislaufsysteme',
    subject: 'anatomie',
    date: 'Lerneinheit 4',
    desc: 'Komplette Prüfungsvorbereitung: 11 PowerPoint-Folien, Lernzusammenfassung, NotebookLM Audio/Video & Mindmap, 3-Level-Karteikarten (Grün/Orange/Rot) und Probetests mit 5 Herz-Grafiken zum Beschriften.',
    summary: HEART_LEARNING_UNIT.summaryIntro,
    tasks: 'Interaktive Probetests (Single Choice, Multiple Answer, Offene Fragen & 5 Herz-Grafiken beschriften) im Lernstudio öffnen.',
    mindmap: 'Interaktive Mindmap & NotebookLM-Verknüpfung im Lernstudio öffnen.',
    visibility: 'class',
    authorUid: 'curated',
    unit: HEART_LEARNING_UNIT,
  },
  {
    id: 'physik-schwingungen-1',
    title: 'Mechanische Schwingungen & Wellen',
    subject: 'physik',
    date: 'Lerneinheit 1',
    desc: 'Interaktive Lernzusammenfassung mit 8 Physik-Experimenten, Mindmap sowie reine Freitext-Probetests in drei Sektionen (Rechnungen, Theoriefragen & Beispiele).',
    summary: PHYSICS_OSCILLATION_LEARNING_UNIT.summaryIntro,
    tasks: 'Offene Probetests mit drei eigenen Sektionen (1. Rechnungen, 2. Theoriefragen, 3. Beispiele) + Musterlösungen & Notenauswertung im Lernstudio öffnen.',
    mindmap: 'Interaktive Mindmap zu mechanischen Schwingungen & Wellen im Lernstudio öffnen.',
    visibility: 'class',
    authorUid: 'curated',
    unit: PHYSICS_OSCILLATION_LEARNING_UNIT,
  },
  {
    id: 'mathe-trigonometrie-1',
    title: 'Trigonometrie – Teil 1: Einheitskreis, Summensätze & Gleichungen',
    subject: 'mathematik',
    date: 'Lerneinheit 1',
    desc: 'Ausführliche Theorie-Erklärung, durchgerechnete Buchbeispiele (5.32–5.102), 7 interaktive Trigonometrie-Labore, Mindmap sowie Rechen-Probetests samt Mathe-Formel-Tastatur.',
    summary: MATH_TRIGONOMETRY_LEARNING_UNIT.summaryIntro,
    tasks: 'Rechen- und Theorie-Probetests in drei Sektionen (1. Rechnungen, 2. Theoriefragen, 3. Beispiele) mit Trigonometrie-Formel-Tastatur & Musterlösungen.',
    mindmap: 'Interaktive Mindmap zu Einheitskreis, Arcusfunktionen, Summensätzen & Gleichungen.',
    visibility: 'class',
    authorUid: 'curated',
    unit: MATH_TRIGONOMETRY_LEARNING_UNIT,
  },
  ENGLISH_BAR_CHARTS_TEST,
];

