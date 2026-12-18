import type {
  SubjectId,
  TeacherDirectoryMap,
  TeacherSubjectId,
  TestItem,
} from '../types';
import type { AdminMaterialItem } from './adminMaterialsStore';

export function mapTeacherSubjectToSubjectIds(
  teacherSubject: TeacherSubjectId
): SubjectId[] {
  switch (teacherSubject) {
    case 'anatomie':
      return ['anatomie'];
    case 'chemie':
      return ['org_chemie', 'ana_chemie'];
    case 'biologie':
      return ['biologie'];
    case 'mathematik':
      return ['mathematik'];
    case 'physik':
      return ['physik'];
    case 'englisch':
      return ['englisch'];
  }
}

export function mapSubjectIdToTeacherSubject(
  subjectId: SubjectId
): TeacherSubjectId | null {
  switch (subjectId) {
    case 'anatomie':
      return 'anatomie';
    case 'org_chemie':
    case 'ana_chemie':
      return 'chemie';
    case 'biologie':
      return 'biologie';
    case 'mathematik':
      return 'mathematik';
    case 'physik':
      return 'physik';
    case 'englisch':
      return 'englisch';
    default:
      return null;
  }
}

export function resolveOwnedTeacherSubjects(input: {
  teacherSessionSubject?: TeacherSubjectId | null;
  matchedServerSubjects?: readonly TeacherSubjectId[];
  directory?: TeacherDirectoryMap;
  userEmail?: string | null;
}): TeacherSubjectId[] {
  const out = new Set<TeacherSubjectId>();
  if (input.teacherSessionSubject) {
    out.add(input.teacherSessionSubject);
  }
  if (Array.isArray(input.matchedServerSubjects)) {
    for (const s of input.matchedServerSubjects) {
      out.add(s);
    }
  }
  const cleanEmail = (input.userEmail || '').trim().toLowerCase();
  if (cleanEmail && input.directory) {
    for (const entry of Object.values(input.directory)) {
      if (entry?.email && entry.email.toLowerCase() === cleanEmail) {
        out.add(entry.subject);
      }
    }
  }
  return Array.from(out);
}

export function getHighlightedSubjectIds(
  ownedTeacherSubjects: readonly TeacherSubjectId[]
): Set<SubjectId> {
  const set = new Set<SubjectId>();
  for (const ts of ownedTeacherSubjects) {
    for (const subj of mapTeacherSubjectToSubjectIds(ts)) {
      set.add(subj);
    }
  }
  return set;
}

export function isGoogleProviderUser(
  user:
    | {
        emailVerified?: boolean | null;
        providerData?: readonly { providerId?: string | null }[] | null;
      }
    | null
    | undefined
): boolean {
  if (!user || !user.emailVerified) return false;
  return Boolean(
    user.providerData?.some((provider) => provider?.providerId === 'google.com')
  );
}

export function inferSubjectFromUnitId(
  unitId: string | null | undefined,
  tests: readonly Pick<TestItem, 'id' | 'subject'>[]
): SubjectId | null {
  if (!unitId) return null;
  const exact = tests.find((t) => t.id === unitId);
  if (exact) return exact.subject;
  if (unitId.startsWith('anatomie-')) return 'anatomie';
  if (unitId.startsWith('physik-')) return 'physik';
  if (unitId.startsWith('mathe-')) return 'mathematik';
  if (unitId.startsWith('englisch-')) return 'englisch';
  if (unitId.startsWith('biologie-')) return 'biologie';
  if (unitId.startsWith('org_chemie-')) return 'org_chemie';
  if (unitId.startsWith('ana_chemie-')) return 'ana_chemie';
  return null;
}

export function filterMaterialsForSubject(
  materials: readonly AdminMaterialItem[],
  selectedSubject: SubjectId,
  tests: readonly Pick<TestItem, 'id' | 'subject'>[]
): { subjectItems: AdminMaterialItem[]; generalItems: AdminMaterialItem[] } {
  const subjectItems: AdminMaterialItem[] = [];
  const generalItems: AdminMaterialItem[] = [];

  for (const item of materials) {
    if (item.subject) {
      if (item.subject === selectedSubject) {
        subjectItems.push(item);
      }
      continue;
    }

    const inferred = inferSubjectFromUnitId(item.unitId, tests);
    if (inferred) {
      if (inferred === selectedSubject) {
        subjectItems.push(item);
      }
      continue;
    }

    generalItems.push(item);
  }

  return { subjectItems, generalItems };
}

const PPTX_MIME =
  'application/vnd.openxmlformats-officedocument.presentationml.presentation';
const PPT_MIME = 'application/vnd.ms-powerpoint';

function normalizeMime(raw: string | null | undefined): string {
  return (raw || '').split(';')[0].trim().toLowerCase();
}

function hasExtension(raw: string | null | undefined, exts: readonly string[]): boolean {
  const lower = (raw || '').trim().toLowerCase();
  if (!lower) return false;
  const clean = lower.split(/[?#]/)[0];
  return exts.some((ext) => clean.endsWith(ext));
}

export function isPowerPointMaterial(
  item: Pick<AdminMaterialItem, 'fileName' | 'mimeType' | 'externalUrl'>
): boolean {
  const mime = normalizeMime(item.mimeType);
  if (mime === PPTX_MIME || mime === PPT_MIME) return true;
  if (hasExtension(item.fileName, ['.pptx', '.ppt'])) return true;
  if (hasExtension(item.externalUrl, ['.pptx', '.ppt'])) return true;
  return false;
}

export function canPreviewPowerPointMaterial(
  item: Pick<AdminMaterialItem, 'fileName' | 'mimeType' | 'url'>
): boolean {
  if (!item.url) return false;
  const mime = normalizeMime(item.mimeType);
  if (mime === PPTX_MIME) return true;
  return hasExtension(item.fileName, ['.pptx']);
}

export function filterPowerPointMaterialsForUnit(
  materials: readonly AdminMaterialItem[],
  unitId: string,
  subject: SubjectId,
  tests: readonly Pick<TestItem, 'id' | 'subject'>[]
): AdminMaterialItem[] {
  const { subjectItems } = filterMaterialsForSubject(materials, subject, tests);
  const pptItems = subjectItems.filter((item) => {
    if (!isPowerPointMaterial(item)) return false;
    return !item.unitId || item.unitId === unitId;
  });
  return pptItems.sort((a, b) => {
    const aExact = a.unitId === unitId ? 0 : 1;
    const bExact = b.unitId === unitId ? 0 : 1;
    return aExact - bExact;
  });
}
