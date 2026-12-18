import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {
  canCallerManageExistingMaterial,
  evaluateTeacherSubjectWrite,
  inferSubjectIdFromUnitId,
  maskTeacherDirectory,
  mintTeacherSessionToken,
  normalizeTeacherSubject,
  resolveTeacherEmailForLogin,
  resolveTeacherSubjectsForEmail,
  teacherOwnsSubjectId,
  verifyTeacherPasscode,
  verifyTeacherPasscodeAsync,
  verifyTeacherSessionToken,
  type TeacherDirectoryMap,
} from './teacherPolicy.ts';

test('normalizeTeacherSubject maps chemistry and math aliases cleanly', () => {
  assert.equal(normalizeTeacherSubject('org_chemie'), 'chemie');
  assert.equal(normalizeTeacherSubject('ana_chemie'), 'chemie');
  assert.equal(normalizeTeacherSubject('mathe'), 'mathematik');
  assert.equal(normalizeTeacherSubject('Anatomie'), 'anatomie');
  assert.equal(normalizeTeacherSubject('geschichte'), null);
});

test('evaluateTeacherSubjectWrite isolates Anatomie and Biologie teachers strictly to their own subject', () => {
  // Anatomie teacher allowed in anatomie (explicit or inferred from anatomie unit)
  assert.deepEqual(
    evaluateTeacherSubjectWrite({
      role: 'teacher',
      matchedTeacherSubjects: ['anatomie'],
      requestedSubject: 'anatomie',
      requestedUnitId: 'anatomie-knochen-1',
    }),
    { ok: true, effectiveSubject: 'anatomie' }
  );
  assert.deepEqual(
    evaluateTeacherSubjectWrite({
      role: 'teacher',
      matchedTeacherSubjects: ['anatomie'],
      requestedSubject: null,
      requestedUnitId: 'anatomie-herz-4',
    }),
    { ok: true, effectiveSubject: 'anatomie' }
  );

  // Anatomie teacher rejected for biologie, unscoped (null/null), or physik unit
  const anatToBio = evaluateTeacherSubjectWrite({
    role: 'teacher',
    matchedTeacherSubjects: ['anatomie'],
    requestedSubject: 'biologie',
    requestedUnitId: null,
  });
  assert.equal(anatToBio.ok, false);
  assert.equal(anatToBio.statusCode, 403);

  const anatGeneral = evaluateTeacherSubjectWrite({
    role: 'teacher',
    matchedTeacherSubjects: ['anatomie'],
    requestedSubject: null,
    requestedUnitId: null,
  });
  assert.equal(anatGeneral.ok, false);
  assert.equal(anatGeneral.statusCode, 403);

  // Biologie teacher allowed ONLY in biologie, never in anatomie
  assert.deepEqual(
    evaluateTeacherSubjectWrite({
      role: 'teacher',
      matchedTeacherSubjects: ['biologie'],
      requestedSubject: 'biologie',
      requestedUnitId: null,
    }),
    { ok: true, effectiveSubject: 'biologie' }
  );
  const bioToAnat = evaluateTeacherSubjectWrite({
    role: 'teacher',
    matchedTeacherSubjects: ['biologie'],
    requestedSubject: 'anatomie',
    requestedUnitId: null,
  });
  assert.equal(bioToAnat.ok, false);
  assert.equal(bioToAnat.statusCode, 403);

  // Admin can post anywhere, unless subject and unit explicitly conflict
  assert.deepEqual(
    evaluateTeacherSubjectWrite({
      role: 'admin',
      matchedTeacherSubjects: [],
      requestedSubject: null,
      requestedUnitId: null,
    }),
    { ok: true, effectiveSubject: null }
  );
  const conflict = evaluateTeacherSubjectWrite({
    role: 'admin',
    matchedTeacherSubjects: [],
    requestedSubject: 'biologie',
    requestedUnitId: 'anatomie-knochen-1',
  });
  assert.equal(conflict.ok, false);
  assert.equal(conflict.statusCode, 400);
});

test('canCallerManageExistingMaterial and teacherOwnsSubjectId enforce subject boundaries', () => {
  assert.equal(inferSubjectIdFromUnitId('englisch-bar-charts-1'), 'englisch');
  assert.equal(teacherOwnsSubjectId(['chemie'], 'org_chemie'), true);
  assert.equal(teacherOwnsSubjectId(['anatomie'], 'biologie'), false);

  assert.equal(
    canCallerManageExistingMaterial(
      { role: 'teacher', matchedTeacherSubjects: ['anatomie'] },
      { subject: 'anatomie', unitId: null }
    ),
    true
  );
  assert.equal(
    canCallerManageExistingMaterial(
      { role: 'teacher', matchedTeacherSubjects: ['anatomie'] },
      { subject: 'biologie', unitId: null }
    ),
    false
  );
  assert.equal(
    canCallerManageExistingMaterial(
      { role: 'teacher', matchedTeacherSubjects: ['anatomie'] },
      { subject: null, unitId: null }
    ),
    false
  );
  assert.equal(
    canCallerManageExistingMaterial(
      { role: 'teacher', matchedTeacherSubjects: ['biologie'] },
      { subject: null, unitId: 'anatomie-knochen-1' }
    ),
    false
  );
  assert.equal(
    canCallerManageExistingMaterial(
      { role: 'admin', matchedTeacherSubjects: [] },
      { subject: 'biologie', unitId: null }
    ),
    true
  );
});

test('verifyTeacherPasscode and verifyTeacherPasscodeAsync respect env overrides and reject invalid passcodes', async () => {
  const override = JSON.stringify({ anatomie: 'TestPass123' });
  assert.equal(verifyTeacherPasscode('anatomie', 'testpass123', override), 'TestPass123');
  assert.equal(await verifyTeacherPasscodeAsync('anatomie', 'testpass123', override), 'TestPass123');
  assert.equal(await verifyTeacherPasscodeAsync('anatomie', 'wrong', override), null);
});

test('resolveTeacherEmailForLogin uses saved or sibling email for math/physics', () => {
  const dir: TeacherDirectoryMap = {
    mathematik: {
      subject: 'mathematik',
      email: 'moro@schule.de',
      teacherName: 'Moro',
      updatedAtIso: '2026-12-01T00:00:00.000Z',
    },
  };
  assert.deepEqual(resolveTeacherEmailForLogin(dir, 'physik', '', true), {
    ok: true,
    email: 'moro@schule.de',
  });
  assert.equal(resolveTeacherEmailForLogin(dir, 'physik', '', false).ok, false);
});

test('resolveTeacherSubjectsForEmail returns all matching subjects for Google email', () => {
  const dir: TeacherDirectoryMap = {
    mathematik: {
      subject: 'mathematik',
      email: 'moro@schule.de',
      teacherName: 'Moro',
      updatedAtIso: '2026-12-01T00:00:00.000Z',
    },
    physik: {
      subject: 'physik',
      email: 'moro@schule.de',
      teacherName: 'Moro',
      updatedAtIso: '2026-12-01T00:00:00.000Z',
    },
    englisch: {
      subject: 'englisch',
      email: 'yamal@schule.de',
      teacherName: 'Yamal',
      updatedAtIso: '2026-12-01T00:00:00.000Z',
    },
  };
  assert.deepEqual(resolveTeacherSubjectsForEmail(dir, 'MORO@Schule.de'), [
    'mathematik',
    'physik',
  ]);
  assert.deepEqual(resolveTeacherSubjectsForEmail(dir, 'unknown@schule.de'), []);
});

test('maskTeacherDirectory redacts local part while preserving domain', () => {
  const masked = maskTeacherDirectory({
    anatomie: {
      subject: 'anatomie',
      email: 'thialer@schule.de',
      teacherName: 'Thialer',
      updatedAtIso: '2026-12-01T00:00:00.000Z',
    },
  });
  assert.equal(masked.anatomie?.email, 'th***@schule.de');
});

test('mintTeacherSessionToken and verifyTeacherSessionToken validate HMAC and expiry', () => {
  const secret = crypto.randomBytes(32);
  const { token, session } = mintTeacherSessionToken(
    { subject: 'biologie', teacherName: 'Covi', email: 'covi@schule.de' },
    secret,
    1000,
    5000
  );
  assert.equal(session.subject, 'biologie');
  assert.equal(verifyTeacherSessionToken(token, secret, 2000)?.email, 'covi@schule.de');
  assert.equal(verifyTeacherSessionToken(token, secret, 9000), null);
});
