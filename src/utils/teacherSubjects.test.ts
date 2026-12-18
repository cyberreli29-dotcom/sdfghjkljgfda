import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canPreviewPowerPointMaterial,
  filterMaterialsForSubject,
  filterPowerPointMaterialsForUnit,
  getHighlightedSubjectIds,
  isGoogleProviderUser,
  isPowerPointMaterial,
  mapSubjectIdToTeacherSubject,
  mapTeacherSubjectToSubjectIds,
  resolveOwnedTeacherSubjects,
} from './teacherSubjects';
import type { AdminMaterialItem } from './adminMaterialsStore';

test('mapTeacherSubjectToSubjectIds maps chemie to both organic and analytical chemistry', () => {
  assert.deepEqual(mapTeacherSubjectToSubjectIds('chemie'), ['org_chemie', 'ana_chemie']);
  assert.deepEqual(mapTeacherSubjectToSubjectIds('anatomie'), ['anatomie']);
  assert.equal(mapSubjectIdToTeacherSubject('org_chemie'), 'chemie');
  assert.equal(mapSubjectIdToTeacherSubject('ana_chemie'), 'chemie');
  assert.equal(mapSubjectIdToTeacherSubject('geschichte'), null);
});

test('resolveOwnedTeacherSubjects merges teacher session, matched server subjects, and email matches', () => {
  const owned = resolveOwnedTeacherSubjects({
    teacherSessionSubject: 'mathematik',
    matchedServerSubjects: ['physik'],
    directory: {
      physik: {
        subject: 'physik',
        email: 'moro@schule.de',
        teacherName: 'Moro',
        updatedAtIso: '2026-12-01T00:00:00.000Z',
      },
      biologie: {
        subject: 'biologie',
        email: 'covi@schule.de',
        teacherName: 'Covi',
        updatedAtIso: '2026-12-01T00:00:00.000Z',
      },
    },
    userEmail: 'MORO@Schule.de',
  });

  const highlighted = getHighlightedSubjectIds(owned);
  assert.equal(highlighted.has('mathematik'), true);
  assert.equal(highlighted.has('physik'), true);
  assert.equal(highlighted.has('biologie'), false);
});

test('isGoogleProviderUser requires verified email and google.com provider', () => {
  assert.equal(
    isGoogleProviderUser({
      emailVerified: true,
      providerData: [{ providerId: 'google.com' }],
    }),
    true
  );
  assert.equal(
    isGoogleProviderUser({
      emailVerified: false,
      providerData: [{ providerId: 'google.com' }],
    }),
    false
  );
  assert.equal(
    isGoogleProviderUser({
      emailVerified: true,
      providerData: [{ providerId: 'password' }],
    }),
    false
  );
});

test('filterMaterialsForSubject separates explicit subject items, unit-inferred items, and general items', () => {
  const base: Omit<AdminMaterialItem, 'id' | 'subject' | 'unitId'> = {
    kind: 'file',
    category: 'document',
    title: 'Test',
    description: '',
    visibility: 'public',
    fileName: 'a.pdf',
    storedFileName: 'a.pdf',
    url: '/assets/materials/a.pdf',
    externalUrl: null,
    mimeType: 'application/pdf',
    fileSize: 1024,
    createdAtIso: '2026-12-01T00:00:00.000Z',
    createdByEmail: 't@schule.de',
  };

  const items: AdminMaterialItem[] = [
    { ...base, id: 'm1', subject: 'biologie', unitId: null },
    { ...base, id: 'm2', subject: null, unitId: 'anatomie-knochen-1' },
    { ...base, id: 'm3', subject: null, unitId: null },
  ];

  const bio = filterMaterialsForSubject(items, 'biologie', [
    { id: 'anatomie-knochen-1', subject: 'anatomie' },
  ]);
  assert.deepEqual(
    bio.subjectItems.map((i) => i.id),
    ['m1']
  );
  assert.deepEqual(
    bio.generalItems.map((i) => i.id),
    ['m3']
  );

  const anat = filterMaterialsForSubject(items, 'anatomie', [
    { id: 'anatomie-knochen-1', subject: 'anatomie' },
  ]);
  assert.deepEqual(
    anat.subjectItems.map((i) => i.id),
    ['m2']
  );
});

test('isPowerPointMaterial and canPreviewPowerPointMaterial identify .pptx and .ppt properly', () => {
  const pptxItem = {
    fileName: 'Zellbiologie.PPTX',
    mimeType: 'application/octet-stream',
    url: '/assets/materials/mat-1.pptx',
    externalUrl: null,
  };
  const pptItem = {
    fileName: 'Alt.ppt',
    mimeType: 'application/vnd.ms-powerpoint',
    url: '/assets/materials/mat-2.ppt',
    externalUrl: null,
  };
  const pdfItem = {
    fileName: 'Skript.pdf',
    mimeType: 'application/pdf',
    url: '/assets/materials/mat-3.pdf',
    externalUrl: null,
  };

  assert.equal(isPowerPointMaterial(pptxItem), true);
  assert.equal(canPreviewPowerPointMaterial(pptxItem), true);
  assert.equal(isPowerPointMaterial(pptItem), true);
  assert.equal(canPreviewPowerPointMaterial(pptItem), false);
  assert.equal(isPowerPointMaterial(pdfItem), false);
  assert.equal(canPreviewPowerPointMaterial(pdfItem), false);
  assert.equal(
    canPreviewPowerPointMaterial({ ...pptxItem, url: null }),
    false
  );
});

test('filterPowerPointMaterialsForUnit prioritizes exact unit matches and includes subject-wide decks', () => {
  const base: Omit<AdminMaterialItem, 'id' | 'subject' | 'unitId' | 'fileName' | 'mimeType'> = {
    kind: 'file',
    category: 'document',
    title: 'Deck',
    description: '',
    visibility: 'public',
    storedFileName: 'deck.pptx',
    url: '/assets/materials/deck.pptx',
    externalUrl: null,
    fileSize: 2048,
    createdAtIso: '2026-12-01T00:00:00.000Z',
    createdByEmail: 'covi@schule.de',
  };

  const items: AdminMaterialItem[] = [
    {
      ...base,
      id: 'ppt-subj',
      subject: 'anatomie',
      unitId: null,
      fileName: 'allgemein.pptx',
      mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    },
    {
      ...base,
      id: 'pdf-unit',
      subject: 'anatomie',
      unitId: 'anatomie-knochen-1',
      fileName: 'script.pdf',
      mimeType: 'application/pdf',
    },
    {
      ...base,
      id: 'ppt-other-unit',
      subject: 'anatomie',
      unitId: 'anatomie-herz-4',
      fileName: 'herz.pptx',
      mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    },
    {
      ...base,
      id: 'ppt-exact-unit',
      subject: 'anatomie',
      unitId: 'anatomie-knochen-1',
      fileName: 'knochen.pptx',
      mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    },
  ];

  const matched = filterPowerPointMaterialsForUnit(
    items,
    'anatomie-knochen-1',
    'anatomie',
    [
      { id: 'anatomie-knochen-1', subject: 'anatomie' },
      { id: 'anatomie-herz-4', subject: 'anatomie' },
    ]
  );

  assert.deepEqual(
    matched.map((m) => m.id),
    ['ppt-exact-unit', 'ppt-subj']
  );
});
