import type { GlowStyleId, SubjectId, TeacherSubjectId } from '../types';

export const BOOTSTRAPPED_ADMIN_EMAIL = 'cyber.reli29@gmail.com';

export const TEACHER_SUBJECT_OPTIONS: { id: TeacherSubjectId; label: string; hint: string }[] = [
  { id: 'anatomie', label: 'Anatomie', hint: 'Anatomie' },
  { id: 'chemie', label: 'Chemie', hint: 'Organische & Analytische Chemie' },
  { id: 'biologie', label: 'Biologie', hint: 'Biologie' },
  { id: 'mathematik', label: 'Mathematik', hint: 'Mathematik' },
  { id: 'physik', label: 'Physik', hint: 'Physik' },
  { id: 'englisch', label: 'Englisch', hint: 'Englisch' },
];

export interface SubjectMeta {
  id: SubjectId;
  label: string;
  tagClass: string;
}

export const SUBJECTS: SubjectMeta[] = [
  { id: 'anatomie', label: 'Anatomie', tagClass: 'bg-sky-100 text-sky-900' },
  { id: 'biologie', label: 'Biologie', tagClass: 'bg-emerald-100 text-emerald-900' },
  { id: 'org_chemie', label: 'Organische Chemie', tagClass: 'bg-teal-100 text-teal-900' },
  { id: 'ana_chemie', label: 'Analytische Chemie', tagClass: 'bg-green-100 text-green-900' },
  { id: 'italienisch', label: 'Italienisch', tagClass: 'bg-amber-100 text-amber-900' },
  { id: 'deutsch', label: 'Deutsch', tagClass: 'bg-rose-100 text-rose-900' },
  { id: 'geschichte', label: 'Geschichte', tagClass: 'bg-purple-100 text-purple-900' },
  { id: 'englisch', label: 'Englisch', tagClass: 'bg-indigo-100 text-indigo-900' },
  { id: 'mathematik', label: 'Mathematik', tagClass: 'bg-orange-100 text-orange-900' },
  { id: 'physik', label: 'Physik', tagClass: 'bg-cyan-100 text-cyan-900' },
  { id: 'religion', label: 'Religion', tagClass: 'bg-slate-200 text-slate-800' },
];

export const SUBJECT_MAP: Record<SubjectId, SubjectMeta> = SUBJECTS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<SubjectId, SubjectMeta>
);

export const GLOW_STYLES: { id: GlowStyleId; label: string }[] = [
  { id: '', label: 'Kein Leuchteffekt' },
  { id: 'glow-cyber', label: 'Cyber-Neon (Türkis-Grün)' },
  { id: 'glow-gold', label: 'Phönix-Gold (Gold-Rot)' },
  { id: 'glow-holo', label: 'Galaxie-Holo (Regenbogen)' },
  { id: 'glow-plasma', label: 'BioTech-Plasma (Neon-Grün)' },
  { id: 'glow-vip', label: 'Rubin-VIP (Pink-Violett)' },
  { id: 'glow-royal-ruby', label: 'Royal-Rubin (Klassensprecher)' },
  { id: 'glow-cyber-creator', label: 'Cyber-Creator (Ersteller)' },
];

export const TITLE_PRESETS: { text: string; glow: GlowStyleId }[] = [
  { text: 'KLASSENSPRECHER', glow: 'glow-royal-ruby' },
  { text: 'ERSTELLER', glow: 'glow-cyber-creator' },
  { text: 'Bio-Genie', glow: 'glow-plasma' },
  { text: 'Labor-Profi', glow: 'glow-cyber' },
  { text: 'Spenden-König', glow: 'glow-gold' },
  { text: '3BT1-Legende', glow: 'glow-holo' },
];
