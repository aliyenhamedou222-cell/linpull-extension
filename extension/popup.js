'use strict';
const $ = (id) => document.getElementById(id);
const I = window.LinpullI18n;
const t = I.t;

function applyStrings() {
  document.documentElement.lang = I.lang();
  document.documentElement.dir = I.dir();
  $('login').textContent = t('signInGithub');
  $('logout').textContent = t('signOut');
  $('identity-note').textContent = t('identityNote');
  $('warning').textContent = t('warning');
  $('server-label').textContent = t('serverLabel');
  $('save').textContent = t('saveAddress');
}

async function refresh() {
  $('status').textContent = t('checking');
  const state = await chrome.runtime.sendMessage({ type: 'state' });
  if (state.lang) I.setLang(state.lang);
  applyStrings();
  $('server').value = state.serverUrl || '';
  if (state.user) {
    $('status').textContent = t('signedInAs', state.user.login);
    $('login').style.display = 'none';
    $('logout').style.display = 'block';
  } else {
    $('status').textContent = t('notSignedIn');
    $('login').style.display = 'block';
    $('logout').style.display = 'none';
  }
}

let langSwitching = false;
$('lang').addEventListener('click', async () => {
  if (langSwitching) return;
  langSwitching = true;
  try {
    const next = I.lang() === 'ar' ? 'en' : 'ar';
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Gradual transition: fade out, swap language+direction, fade back in.
    if (!reduced) {
      document.body.classList.add('lang-switching');
      await new Promise((r) => setTimeout(r, 200));
    }
    I.setLang(next);
    $('lang').setAttribute('aria-pressed', next === 'ar' ? 'true' : 'false');
    try { await chrome.runtime.sendMessage({ type: 'setLang', lang: next }); } catch { /* applies locally */ }
    applyStrings();
    if (!reduced) {
      requestAnimationFrame(() => document.body.classList.remove('lang-switching'));
      await new Promise((r) => setTimeout(r, 380));
    }
  } finally {
    document.body.classList.remove('lang-switching');
    langSwitching = false;
  }
  refresh();
});
$('login').addEventListener('click', async () => {
  $('status').textContent = t('finishSignIn');
  const res = await chrome.runtime.sendMessage({ type: 'login' });
  $('status').textContent = res.ok ? t('signedInAs', res.user.login) : t('signInFailed', res.error);
  refresh();
});
$('logout').addEventListener('click', async () => {
  await chrome.runtime.sendMessage({ type: 'logout' });
  refresh();
});
$('save').addEventListener('click', async () => {
  const url = $('server').value.trim().replace(/\/$/, '');
  if (!url) return;
  // The session token goes to this server, so save only a valid https URL
  // (http only for localhost dev) AND only when the browser granted host
  // permission for that exact origin. A refused/invalid address is never
  // recorded, so a pasted attacker server cannot receive the token.
  let parsed;
  try { parsed = new URL(url); } catch { $('status').textContent = t('addressInvalid'); return; }
  const local = parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
  if (parsed.protocol !== 'https:' && !(local && parsed.protocol === 'http:')) {
    $('status').textContent = t('addressInvalid'); return;
  }
  if (chrome.permissions && chrome.permissions.request) {
    const granted = await chrome.permissions.request({ origins: [parsed.origin + '/*'] })
      .catch(() => false);
    if (!granted) { $('status').textContent = t('addressInvalid'); return; }
  }
  await chrome.storage.local.set({ serverUrl: parsed.origin });
  $('status').textContent = t('addressSaved');
});

applyStrings();
refresh();
