import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import worker, { type WorkerEnv } from './worker.ts';

function createTestEnv(): WorkerEnv {
  const kv = new Map<string, string>();
  return {
    TEACHER_SESSION_SECRET: 'test-worker-secret-key',
    TEACHER_KV: {
      async get(key: string) {
        return kv.get(key) ?? null;
      },
      async put(key: string, value: string) {
        kv.set(key, value);
      },
    },
    ASSETS: {
      async fetch() {
        return new Response('<html>SPA</html>', {
          status: 200,
          headers: { 'Content-Type': 'text/html' },
        });
      },
    },
  };
}

describe('Cloudflare Worker / Pages /api handler', () => {
  it('returns ok JSON for /api/health', async () => {
    const env = createTestEnv();
    const res = await worker.fetch(new Request('https://example.com/api/health'), env);
    assert.equal(res.status, 200);
    assert.match(res.headers.get('content-type') || '', /application\/json/i);
    assert.deepEqual(await res.json(), { ok: true });
  });

  it('authenticates teacher for.projekt.copy@gmail.com with Thialer, persists masked directory, and verifies bearer directory access', async () => {
    const env = createTestEnv();

    const loginRes = await worker.fetch(
      new Request('https://example.com/api/teacher/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: 'anatomie',
          email: 'for.projekt.copy@gmail.com',
          password: 'Thialer',
        }),
      }),
      env
    );
    assert.equal(loginRes.status, 200);
    const loginBody = (await loginRes.json()) as {
      token: string;
      session: { uid: string; email: string; teacherName: string };
      directory: { anatomie?: { email: string } };
    };
    assert.ok(loginBody.token.startsWith('3bt1_teacher.'));
    assert.equal(loginBody.session.uid, 'teacher_anatomie');
    assert.equal(loginBody.session.email, 'for.projekt.copy@gmail.com');
    assert.equal(loginBody.session.teacherName, 'Thialer');
    assert.equal(loginBody.directory.anatomie?.email, 'for.projekt.copy@gmail.com');

    // Unauthenticated directory masks email
    const anonDirRes = await worker.fetch(
      new Request('https://example.com/api/teacher/directory'),
      env
    );
    assert.equal(anonDirRes.status, 200);
    const anonDir = (await anonDirRes.json()) as {
      subjects: { anatomie?: { email: string } };
    };
    assert.equal(anonDir.subjects.anatomie?.email, 'fo***@gmail.com');

    // Authenticated teacher token sees full directory
    const authDirRes = await worker.fetch(
      new Request('https://example.com/api/teacher/directory', {
        headers: { Authorization: `Bearer ${loginBody.token}` },
      }),
      env
    );
    assert.equal(authDirRes.status, 200);
    const authDir = (await authDirRes.json()) as {
      subjects: { anatomie?: { email: string } };
    };
    assert.equal(authDir.subjects.anatomie?.email, 'for.projekt.copy@gmail.com');
  });

  it('rejects wrong password with 401 and unknown /api routes with 404 JSON', async () => {
    const env = createTestEnv();
    const badLogin = await worker.fetch(
      new Request('https://example.com/api/teacher/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: 'anatomie',
          email: 'for.projekt.copy@gmail.com',
          password: 'wrong',
        }),
      }),
      env
    );
    assert.equal(badLogin.status, 401);

    const notFound = await worker.fetch(new Request('https://example.com/api/unknown'), env);
    assert.equal(notFound.status, 404);
    assert.match(notFound.headers.get('content-type') || '', /application\/json/i);
  });
});
