// Client-only tests for the open-source extension. The hosted service and
// its test suite are private; everything here runs against extension/ alone.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read = (p) => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');

function loadShared() {
  const ctx = { URL, console };
  vm.createContext(ctx);
  vm.runInContext(read('extension/shared.js'), ctx);
  return ctx.LinpullShared;
}

test('manifest: MV3, narrow permissions, production server only, no signing key', () => {
  for (const name of ['extension/manifest.json', 'extension/manifest.firefox.json']) {
    const m = JSON.parse(read(name));
    assert.equal(m.manifest_version, 3, name);
    assert.deepEqual([...m.permissions].sort(),
      ['alarms', 'identity', 'notifications', 'storage'], name);
    assert.deepEqual([...m.host_permissions].sort(),
      ['https://github.com/*', 'https://linpull.zoun.workers.dev/*'], name);
    assert.equal(m.key, undefined, name + ': store signing identity stays private');
  }
});

test('no secrets in client code', () => {
  const files = ['extension/background.js', 'extension/content.js',
    'extension/popup.js', 'extension/shared.js', 'extension/i18n.js',
    'extension/popup.html'];
  const patterns = [
    /BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY/,
    /gh[pousr]_[A-Za-z0-9]{20,}/,
    /AKIA[0-9A-Z]{16}/,
    /(client_secret|session_secret|api[_-]?key)\s*[:=]/i,
  ];
  for (const f of files) {
    const src = read(f);
    for (const p of patterns) assert.ok(!p.test(src), `${f} matches ${p}`);
  }
});

test('shared: parse GitHub urls and line jump url', () => {
  const S = loadShared();
  const p = S.parseGitHubUrl('https://github.com/Hamza/Shop/blob/main/src/price.js#L42');
  assert.equal(p.room, 'hamza/shop'); // canonical lowercase room
  assert.equal(S.lineUrl('hamza/shop', p.lineRef),
    'https://github.com/hamza/shop/blob/main/src/price.js#L42');
  assert.equal(S.parseGitHubUrl('https://github.com/settings/profile'), null);
  assert.equal(S.parseGitHubUrl('https://example.com/a/b'), null);
});

test('shared: reserved and profile/org sub-pages are never rooms', () => {
  const S = loadShared();
  assert.equal(S.parseGitHubUrl('https://github.com/notifications'), null);
  assert.equal(S.parseGitHubUrl('https://github.com/someuser/followers'), null);
  assert.equal(S.parseGitHubUrl('https://github.com/someorg/teams'), null);
  assert.equal(S.parseGitHubUrl('https://github.com/owner/repo').room, 'owner/repo');
});

test('shared: branch with slashes resolves only with the real branch name', () => {
  const S = loadShared();
  assert.deepEqual(
    { ...S.resolveBranch(['feature', 'login', 'src', 'auth.js'], 'feature/login') },
    { branch: 'feature/login', path: 'src/auth.js' });
  assert.equal(S.resolveBranch(['main', 'src', 'auth.js'], 'feature/login'), null);
});

test('shared: escapeHtml neutralizes message markup', () => {
  const S = loadShared();
  assert.equal(S.escapeHtml('<img src=x onerror="1">'),
    '&lt;img src=x onerror=&quot;1&quot;&gt;');
});

test('every extension JS file parses', () => {
  for (const f of ['extension/background.js', 'extension/content.js',
    'extension/i18n.js', 'extension/popup.js', 'extension/shared.js']) {
    new vm.Script(read(f), { filename: f }); // throws on syntax error
  }
});

test('content: every user-controlled message field is escaped before innerHTML', () => {
  const src = read('extension/content.js');
  for (const field of ['esc(m.login)', 'esc(m.text)', 'esc(m.id)',
    'esc(m.lineRef.path)', 'esc(m.lineRef.line)', 'esc(m.lineRef.branch']) {
    assert.ok(src.includes(field), field);
  }
  assert.ok(!src.includes('${m.text}') && !src.includes('${m.login}'));
});
