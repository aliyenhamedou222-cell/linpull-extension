// Linpull background: GitHub login flow + simple "Someone wrote on your line"
// notification. Server URL is configurable in the popup; default is local dev.
'use strict';
if (typeof importScripts === 'function') { try { importScripts('i18n.js'); } catch { /* Firefox loads it via manifest */ } }
const I = globalThis.LinpullI18n;
const t = I.t;

const DEFAULT_SERVER = 'https://linpull.zoun.workers.dev';

async function getSettings() {
  const data = await chrome.storage.local.get(['serverUrl', 'token', 'user', 'lastNotifAt', 'lastNotifId', 'lang']);
  if (data.lang) I.setLang(data.lang);
  return {
    serverUrl: data.serverUrl || DEFAULT_SERVER, token: data.token || '',
    user: data.user || null, lastNotifAt: data.lastNotifAt || 0,
    lastNotifId: data.lastNotifId || '', lang: data.lang || null,
  };
}

async function api(path, options = {}) {
  const { serverUrl, token } = await getSettings();
  const res = await fetch(serverUrl + path, {
    ...options,
    headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}), ...(options.headers || {}) },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok && res.status !== 202) throw new Error(data.error || `HTTP ${res.status}`);
  return { status: res.status, data };
}

async function login() {
  const { serverUrl } = await getSettings();
  // The token is delivered only to this extension's own identity redirect.
  // There is no poll secret a stranger could put in a link to steal a session.
  const redirect = chrome.identity.getRedirectURL();
  const authUrl = `${serverUrl}/auth/github/start?lang=${I.lang()}&ext_redirect=${encodeURIComponent(redirect)}`;
  const resultUrl = await chrome.identity.launchWebAuthFlow({ url: authUrl, interactive: true });
  const frag = new URL(resultUrl).hash.slice(1);
  const params = new URLSearchParams(frag);
  const token = params.get('token');
  if (!token) throw new Error(t('noToken'));
  await chrome.storage.local.set({ token, lastNotifAt: Date.now(), lastNotifId: '' });
  const { data } = await api('/auth/me');
  await chrome.storage.local.set({ user: data.user });
  return data.user;
}

async function logout() {
  try { await api('/auth/logout', { method: 'POST' }); } catch { /* local logout regardless */ }
  await chrome.storage.local.remove(['token', 'user']);
}

let checkingNotifications = false;
async function checkNotifications() {
  if (checkingNotifications) return; // alarms never overlap a slow poll
  checkingNotifications = true;
  try {
    const { token, lastNotifAt, lastNotifId } = await getSettings();
    if (!token) return;
    let since = lastNotifAt;
    let sinceId = lastNotifId;
    // Cursor pages, oldest first: more than 100 pending notifications are
    // all delivered instead of the oldest being silently dropped.
    for (let page = 0; page < 20; page++) {
      const { data } = await api(
        `/notifications?since=${since}&sinceId=${encodeURIComponent(sinceId)}&lang=${I.lang()}`);
      for (const n of data.notifications || []) {
        const ref = n.lineRef && n.lineRef.branch
          ? n.lineRef.branch.split('/').map(encodeURIComponent).join('/') : 'HEAD';
        const roomPath = n.room.split('/').map(encodeURIComponent).join('/');
        const url = n.lineRef
          ? `https://github.com/${roomPath}/blob/${ref}/${n.lineRef.path.split('/').map(encodeURIComponent).join('/')}#L${n.lineRef.line}`
          : `https://github.com/${roomPath}`;
        chrome.notifications.create(`linpull-${n.id}`, {
          type: 'basic',
          iconUrl: 'icon.png',
          title: t('someoneWrote'),
          message: t('repliedOnLine', n.fromLogin, n.room),
        });
        await chrome.storage.local.set({ [`notifUrl:linpull-${n.id}`]: { url, at: Date.now() } });
      }
      if (typeof data.nextSince === 'number') {
        since = data.nextSince;
        sinceId = data.nextSinceId || '';
        await chrome.storage.local.set({ lastNotifAt: since, lastNotifId: sinceId });
      }
      if (!data.hasMore) break;
    }
    await pruneNotifUrls();
  } catch { /* server unreachable; try again next alarm */ }
  finally { checkingNotifications = false; }
}

// Stored click targets are capped: keep the newest 50, drop the rest.
async function pruneNotifUrls() {
  try {
    const all = await chrome.storage.local.get(null);
    const entries = Object.entries(all || {})
      .filter(([k]) => k.startsWith('notifUrl:'))
      .map(([k, v]) => [k, v && typeof v === 'object' ? (v.at || 0) : 0])
      .sort((a, b) => b[1] - a[1]);
    const stale = entries.slice(50).map(([k]) => k);
    if (stale.length) await chrome.storage.local.remove(stale);
  } catch { /* cleanup must never break notifications */ }
}

function ensureAlarm() {
  chrome.alarms.create('linpull-notifications', { periodInMinutes: 1 });
}
chrome.runtime.onInstalled.addListener(ensureAlarm);
if (chrome.runtime.onStartup) chrome.runtime.onStartup.addListener(ensureAlarm);
chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === 'linpull-notifications') checkNotifications();
});
chrome.notifications.onClicked.addListener(async (id) => {
  const data = await chrome.storage.local.get([`notifUrl:${id}`]);
  const stored = data[`notifUrl:${id}`];
  const url = typeof stored === 'string' ? stored : stored && stored.url;
  if (url) chrome.tabs.create({ url });
  chrome.notifications.clear(id);
  await chrome.storage.local.remove([`notifUrl:${id}`]);
});
if (chrome.notifications.onClosed) {
  chrome.notifications.onClosed.addListener(async (id) => {
    await chrome.storage.local.remove([`notifUrl:${id}`]);
  });
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  (async () => {
    try {
      if (msg.type === 'login') sendResponse({ ok: true, user: await login() });
      else if (msg.type === 'logout') { await logout(); sendResponse({ ok: true }); }
      else if (msg.type === 'setLang') {
        const lang = msg.lang === 'ar' ? 'ar' : 'en';
        I.setLang(lang);
        await chrome.storage.local.set({ lang });
        sendResponse({ ok: true, lang });
      } else if (msg.type === 'state') {
        const s = await getSettings();
        sendResponse({ ok: true, user: s.user, serverUrl: s.serverUrl, lang: s.lang }); // token never leaves background
      } else if (msg.type === 'api') {
        const { status, data } = await api(msg.path, { method: msg.method || 'GET', body: msg.body ? JSON.stringify(msg.body) : undefined });
        sendResponse({ ok: true, status, data });
      } else sendResponse({ ok: false, error: 'unknown message' });
    } catch (err) {
      sendResponse({ ok: false, error: String(err && err.message || err) });
    }
  })();
  return true; // async response
});
