import assert from 'node:assert/strict';
import { test } from 'node:test';
import worker from './src/index.js';

const origin = 'https://jiho-chess-lab.example.workers.dev';
const frontend = 'https://sandleapt.github.io';
const env = {
  GITHUB_CLIENT_ID: 'test-client-id',
  GITHUB_CLIENT_SECRET: 'test-only-secret',
  SESSION_SECRET: 'test-only-session-secret-with-sufficient-length',
};
const nonce = 'ab'.repeat(24);

test('GitHub approval returns to the game and restores the same account', async () => {
  const realFetch = globalThis.fetch;
  let exchanged = false;
  globalThis.fetch = async (url, options) => {
    if (url === 'https://github.com/login/oauth/access_token') {
      const body = JSON.parse(options.body);
      assert.equal(body.client_id, env.GITHUB_CLIENT_ID);
      assert.equal(body.client_secret, env.GITHUB_CLIENT_SECRET);
      assert.equal(body.code, 'approved-code');
      assert.equal(body.redirect_uri, origin + '/auth/callback');
      assert.ok(body.code_verifier);
      exchanged = true;
      return Response.json({ access_token: 'test-access-token' });
    }
    if (url === 'https://api.github.com/user') {
      assert.equal(options.headers.Authorization, 'Bearer test-access-token');
      return Response.json({ id: 12345, login: 'jiho', avatar_url: '' });
    }
    throw Error('Unexpected request: ' + url);
  };
  try {
    const start = await worker.fetch(new Request(origin + '/auth/start?nonce=' + nonce), env);
    assert.equal(start.status, 302);
    const github = new URL(start.headers.get('Location'));
    assert.equal(github.origin, 'https://github.com');
    assert.equal(github.searchParams.get('redirect_uri'), origin + '/auth/callback');
    assert.equal(github.searchParams.get('code_challenge_method'), 'S256');
    assert.equal(github.searchParams.get('scope'), 'read:user');

    const callback = new URL(origin + '/auth/callback');
    callback.searchParams.set('state', github.searchParams.get('state'));
    callback.searchParams.set('code', 'approved-code');
    const completed = await worker.fetch(new Request(callback), env);
    assert.equal(completed.status, 302);
    assert.equal(exchanged, true);
    const returnUrl = new URL(completed.headers.get('Location'));
    assert.equal(returnUrl.origin, frontend);
    assert.equal(returnUrl.pathname, '/chess/');
    const fragment = new URLSearchParams(returnUrl.hash.slice(1));
    assert.equal(fragment.get('gh_nonce'), nonce);
    const session = fragment.get('gh_session');
    assert.ok(session);

    const headers = { Origin: frontend, Authorization: 'Bearer ' + session };
    const me = await worker.fetch(new Request(origin + '/auth/me', { headers }), env);
    assert.deepEqual(await me.json(), { id: 12345, login: 'jiho', avatar_url: '' });
    assert.equal(me.headers.get('Access-Control-Allow-Origin'), frontend);
    const rejected = await worker.fetch(new Request(origin + '/auth/me', {
      headers: { ...headers, Origin: 'https://attacker.example' },
    }), env);
    assert.equal(rejected.status, 403);
    const loggedOut = await worker.fetch(new Request(origin + '/auth/me', {
      headers: { Origin: frontend },
    }), env);
    assert.equal(loggedOut.status, 401);
  } finally {
    globalThis.fetch = realFetch;
  }
});

test('misconfigured server and forged callback cannot authenticate', async () => {
  const missing = await worker.fetch(new Request(origin + '/auth/start?nonce=' + nonce), {});
  assert.equal(missing.status, 503);
  const invalid = await worker.fetch(new Request(origin + '/auth/callback?code=approved-code&state=forged'), env);
  assert.equal(new URL(invalid.headers.get('Location')).hash, '#gh_error=invalid_state');
});
