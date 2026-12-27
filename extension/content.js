// Linpull panel over GitHub: project room, line-linked messages, invite link.
// Isolated in Shadow DOM so GitHub styles and ours never collide.
(function () {
  'use strict';
  if (window.__linpullLoaded) return;
  window.__linpullLoaded = true;
  const S = window.LinpullShared;
  const I = window.LinpullI18n;
  const t = I.t;
  const esc = S.escapeHtml;

  const host = document.createElement('div');
  host.id = 'linpull-host';
  const root = host.attachShadow({ mode: 'closed' });
  root.innerHTML = `
  <style>
    /* GitHub-native (design 1, chosen by Hamza 2026-12-20); icon is violet pull */
    *{box-sizing:border-box;font-family:-apple-system,"Segoe UI",sans-serif}
    #fab{position:fixed;bottom:22px;inset-inline-end:22px;z-index:2147483646;background:#8b5cf6;color:#fff;border:0;
      border-radius:999px;padding:13px 20px;font-size:16px;cursor:pointer;box-shadow:0 6px 24px rgba(0,0,0,.4)}
    #panel{position:fixed;bottom:22px;inset-inline-end:22px;z-index:2147483646;width:360px;max-width:94vw;height:600px;max-height:92vh;
      background:#1e1033;color:#e6edf3;border:1px solid #4c3480;border-radius:12px;
      box-shadow:0 12px 40px rgba(0,0,0,.5);display:none;flex-direction:column;overflow:hidden}
    header{padding:13px 16px;border-bottom:1px solid #4c3480;display:flex;justify-content:space-between;align-items:center}
    header b{font-size:17px} header span{color:#b8a9d9;font-size:13px;direction:ltr}
    #close{background:none;border:0;font-size:20px;cursor:pointer;color:#e6edf3}
    #msgs{flex:1;overflow-y:auto;padding:12px 14px;background:#150a26}
    .msg{background:#2a1a4a;border-radius:14px;padding:8px 12px;margin-bottom:8px;line-height:1.5;word-break:break-word}
    .msg .who{font-weight:700;font-size:12.5px;color:#d946ef}
    .line{display:inline-block;margin-top:5px;background:rgba(63,185,80,.12);border:1px solid rgba(63,185,80,.5);color:#d946ef;border-radius:999px;
      padding:2px 10px;font-size:12px;cursor:pointer;direction:ltr;font-family:ui-monospace,monospace}
    #linebar{padding:9px 14px;background:rgba(63,185,80,.1);border-top:1px solid rgba(63,185,80,.4);font-size:13px;display:none}
    #linebar code{direction:ltr;display:inline-block;font-family:ui-monospace,monospace}
    #clearline{background:none;border:0;color:#d946ef;cursor:pointer;font-size:13px}
    footer{padding:10px 12px;border-top:1px solid #4c3480}
    .composer{display:flex;align-items:flex-end;gap:8px}
    textarea{flex:1;min-width:0;border:1px solid #4c3480;border-radius:20px;padding:10px 14px;font-size:15px;resize:none;
      background:#1e1033;color:#e6edf3;max-height:96px}
    textarea:focus{outline:2px solid #8b5cf6;outline-offset:0}
    textarea::placeholder{color:#b8a9d9}
    #send{flex:0 0 auto;width:44px;height:44px;border:0;border-radius:50%;background:#8b5cf6;color:#fff;
      cursor:pointer;display:inline-flex;align-items:center;justify-content:center;padding:0}
    #send:hover{background:#7c4dff}
    #send:disabled{opacity:.55;cursor:default}
    #send svg{width:21px;height:21px}
    #panel[dir="rtl"] #send svg{transform:scaleX(-1)}
    #invite{width:100%;margin-top:8px;padding:8px;border:0;border-radius:999px;background:none;color:#c4b5fd;
      font-size:13.5px;cursor:pointer}
    #invite:hover{background:#35215e;color:#e6edf3}
    #login{width:100%;padding:12px;border:0;border-radius:8px;background:#8b5cf6;color:#fff;font-size:16px;cursor:pointer}
    #status{padding:10px 14px;color:#b8a9d9;font-size:14px}
    #warn{padding:7px 14px;background:rgba(139,92,246,.10);border-bottom:1px solid rgba(167,139,250,.35);color:#d8ccf5;font-size:12.5px;line-height:1.55}
    #older{width:100%;padding:8px;border:1px solid #4c3480;background:#35215e;color:#e6edf3;border-radius:8px;cursor:pointer;font-size:13px;margin-bottom:9px}
    .del{background:none;border:0;color:#f85149;cursor:pointer;font-size:13px;float:inline-end}
    #lang{width:38px;height:38px;border-radius:50%;border:1px solid #4c3480;background:#35215e;cursor:pointer;
      display:inline-flex;align-items:center;justify-content:center;padding:0;vertical-align:middle;
      transition:transform .45s ease,background .3s ease}
    #lang:hover{background:#4c3480;transform:rotate(25deg)}
    #lang svg{width:22px;height:22px}
    #panel{transition:opacity .35s ease,transform .35s ease}
    #panel.lang-switching{opacity:.12;transform:translateY(8px) scale(.985)}
    @media (prefers-reduced-motion: reduce){#panel,#lang{transition:none}}
  </style>
  <button id="fab">Linpull</button>
  <section id="panel">
    <header><div><b>Linpull</b> <span id="room"></span></div><div><button id="lang" aria-label="Language / اللغة" title="Language / اللغة"><svg viewBox="0 0 24 24" fill="none" stroke="#e6edf3" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M12 3v18"/><path d="M3 12h18"/><path d="M4.6 7.2c2.3 1.1 4.8 1.6 7.4 1.6s5.1-.5 7.4-1.6"/><path d="M4.6 16.8c2.3-1.1 4.8-1.6 7.4-1.6s5.1.5 7.4 1.6"/></svg></button> <button id="close">×</button></div></header>
    <div id="warn"></div>
    <div id="claimbar" style="padding:8px 14px;border-bottom:1px solid #4c3480;font-size:13px;color:#b8a9d9"></div>
    <div id="status">…</div>
    <div id="msgs"></div>
    <div id="linebar"><span id="linkedlabel"></span> <code id="lineref"></code>
      <button id="clearline" style="float:inline-end"></button></div>
    <footer>
      <button id="login" style="display:none"></button>
      <div id="composer" style="display:none">
        <div class="composer">
          <textarea id="text" rows="1"></textarea>
          <button id="send" type="button"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3.4 20.4 21.8 12 3.4 3.6l-.01 6.53L14 12 3.39 13.87z"/></svg></button>
        </div>
        <button id="invite" type="button"></button>
      </div>
    </footer>
  </section>`;
  document.documentElement.appendChild(host);
  const $ = (id) => root.getElementById(id);

  let parsed = S.parseGitHubUrl(location.href);
  let selectedLine = parsed && parsed.lineRef;
  let state = { user: null, serverUrl: '' };
  let socket = null;
  let open = false;
  let loaded = [];
  let hasMore = false;
  let generation = 0; // bumped on navigation; stale async replies are dropped
  let reconnectTimer = null;
  function clearReconnect() {
    if (reconnectTimer) { clearTimeout(reconnectTimer); reconnectTimer = null; }
  }

  function applyStrings() {
    $('panel').setAttribute('dir', I.dir());
    $('panel').setAttribute('lang', I.lang());
    $('warn').textContent = t('warning');
    $('linkedlabel').textContent = t('linkedToLine');
    $('clearline').textContent = t('unlink');
    $('login').textContent = t('signInGithub');
    $('text').setAttribute('placeholder', t('composerPlaceholder'));
    $('send').setAttribute('aria-label', t('send'));
    $('send').setAttribute('title', t('send'));
    $('invite').textContent = t('inviteFriend');
  }

  function send(msg) { return chrome.runtime.sendMessage(msg); }

  function canDelete(m) {
    if (!state.user) return false;
    const me = String(state.user.login).toLowerCase();
    const owner = parsed && parsed.room.split('/')[0];
    const freshAdmin = Array.isArray(state.user.adminOrgs) && state.user.adminOrgs.includes(owner)
      && Date.now() - (state.user.adminOrgsAt || 0) < 24 * 3600 * 1000;
    return m.login.toLowerCase() === me || owner === me || freshAdmin;
  }

  function renderMessages(messages, keepScroll) {
    const olderBtn = hasMore ? `<button id="older">${esc(t('olderMessages'))}</button>` : '';
    $('msgs').innerHTML = olderBtn + (messages.map((m) => `
      <div class="msg"><span class="who">${esc(m.login)}</span>
      ${canDelete(m) ? `<button class="del" data-del="${esc(m.id)}" title="${esc(t('delete'))}">${esc(t('delete'))}</button>` : ''}
      ${state.user && m.login.toLowerCase() !== String(state.user.login).toLowerCase() ? `<button class="del" data-report="${esc(m.id)}" style="color:#d29922">${esc(t('report'))}</button>` : ''}
      <div>${esc(m.text)}</div>
      ${m.lineRef ? `<button class="line" data-path="${esc(m.lineRef.path)}" data-line="${esc(m.lineRef.line)}" data-branch="${esc(m.lineRef.branch || '')}">${esc(m.lineRef.path)}:${esc(m.lineRef.line)}</button>` : ''}
      </div>`).join('') || `<p style="color:#b8a9d9">${esc(t('noMessages'))}</p>`);
    if (!keepScroll) $('msgs').scrollTop = $('msgs').scrollHeight;
    root.querySelectorAll('.line').forEach((btn) => btn.addEventListener('click', () => {
      // Stage 3: click a message, jump to its line (on its own branch).
      location.href = S.lineUrl(parsed.room,
        { path: btn.dataset.path, line: Number(btn.dataset.line), branch: btn.dataset.branch || null });
    }));
    root.querySelectorAll('.del').forEach((btn) => btn.addEventListener('click', async () => {
      const gen = generation; const room = parsed.room;
      const res = await send({
        type: 'api', method: 'DELETE',
        path: `/rooms/${room.split('/').map(encodeURIComponent).join('/')}/messages/${btn.dataset.del}?lang=${I.lang()}`,
      });
      if (gen !== generation) return;
      if (res.ok) loadMessages(); else $('status').textContent = t('deleteFailed', res.error);
    }));
    root.querySelectorAll('[data-report]').forEach((btn) => btn.addEventListener('click', async () => {
      const room = parsed.room;
      const res = await send({ type: 'api', method: 'POST',
        path: `/rooms/${room.split('/').map(encodeURIComponent).join('/')}/messages/${btn.dataset.report}/report?lang=${I.lang()}` });
      $('status').textContent = res.ok ? t('reported') : t('sendFailed', res.error);
    }));
    const older = $('older');
    if (older) older.addEventListener('click', loadOlder);
  }

  function renderLineBar() {
    $('linebar').style.display = selectedLine ? 'block' : 'none';
    if (selectedLine) $('lineref').textContent = `${selectedLine.path}:${selectedLine.line}`;
  }

  function roomPath(suffix) {
    return `/rooms/${parsed.room.split('/').map(encodeURIComponent).join('/')}${suffix}`;
  }

  function isOwner() {
    if (!state.user || !parsed) return false;
    const me = String(state.user.login).toLowerCase();
    const owner = parsed.room.split('/')[0];
    return me === owner || (Array.isArray(state.user.adminOrgs) && state.user.adminOrgs.includes(owner)
      && Date.now() - (state.user.adminOrgsAt || 0) < 24 * 3600 * 1000);
  }
  function updateComposer(claim) {
    // Hamza 2026-12-21: a non-member of a locked room must not see the
    // compose box or invite button at all until the owner accepts them.
    const canWrite = !!state.user && !(claim && claim.claimed && !claim.member);
    $('composer').style.display = canWrite ? 'block' : 'none';
  }
  async function renderClaim(claim) {
    const bar = $('claimbar');
    updateComposer(claim);
    // Soft open-room note (Hamza 2026-12-21): shown only while the room is
    // open; once the owner claims and locks it, the note disappears.
    $('warn').style.display = claim && claim.claimed ? 'none' : 'block';
    if (!claim || !state.user) { bar.textContent = ''; return; }
    if (!claim.claimed) {
      // Hamza 2026-12-21: the claim-and-lock button is for the repository
      // owner (or organization admin) only; everyone else never sees it.
      // The server decides (canClaim); isOwner() is only a fallback for an
      // older server that does not send the flag yet.
      const canClaim = claim.canClaim === true
        || (claim.canClaim === undefined && isOwner());
      bar.innerHTML = esc(t('roomFree')) + (canClaim
        ? ` <button id="claim" style="background:#8b5cf6;color:#fff;border:0;border-radius:6px;padding:4px 10px;cursor:pointer">${esc(t('claimRoom'))}</button>` : '');
      const btn = $('claim');
      if (btn) btn.addEventListener('click', async () => {
        const res = await send({ type: 'api', method: 'POST', path: roomPath(`/claim?lang=${I.lang()}`) });
        $('status').textContent = res.ok ? t('roomClaimedBy', state.user.login) : t('claimFailed', res.error);
        if (res.ok) loadMessages();
      });
      return;
    }
    const isClaimer = claim.isClaimer === true
      || (claim.isClaimer === undefined && isOwner());
    bar.innerHTML = esc(t('roomClaimedBy', claim.claimedByLogin))
      + (!claim.member ? ` <button id="joinreq" style="background:#8b5cf6;color:#fff;border:0;border-radius:6px;padding:4px 10px;cursor:pointer">${esc(t('requestJoin'))}</button>` : '')
      + (isClaimer ? ` <span id="pending"></span>` : '');
    const join = $('joinreq');
    if (join) join.addEventListener('click', async () => {
      const res = await send({ type: 'api', method: 'POST', path: roomPath(`/join-request?lang=${I.lang()}`) });
      $('status').textContent = res.ok ? t('joinRequested') : t('sendFailed', res.error);
    });
    if (isClaimer) {
      const res = await send({ type: 'api', method: 'POST', path: roomPath(`/members?lang=${I.lang()}`) });
      const pend = $('pending');
      if (res.ok && pend && res.data.pending && res.data.pending.length) {
        pend.innerHTML = esc(t('pendingRequests')) + ': ' + res.data.pending.map((u) =>
          `${esc(u.login)} <button data-approve="${esc(u.userId)}" style="cursor:pointer">${esc(t('approve'))}</button>`
          + `<button data-reject="${esc(u.userId)}" style="cursor:pointer">${esc(t('reject'))}</button>`).join(' ');
        pend.querySelectorAll('[data-approve],[data-reject]').forEach((b) => b.addEventListener('click', async () => {
          const action = b.dataset.approve ? 'approve' : 'reject';
          await send({ type: 'api', method: 'POST', path: roomPath(`/${action}?lang=${I.lang()}`),
            body: { userId: b.dataset.approve || b.dataset.reject } });
          loadMessages();
        }));
      }
    }
  }

  async function loadMessages() {
    if (!parsed || !state.user) return;
    const gen = generation; const room = parsed.room;
    const res = await send({ type: 'api', path: roomPath(`/messages?limit=100&lang=${I.lang()}`) });
    if (gen !== generation || !parsed || parsed.room !== room) return; // navigated away
    if (res.ok) { loaded = res.data.messages; hasMore = !!res.data.hasMore; renderMessages(loaded); renderClaim(res.data.claim); }
    else if (res.data && res.data.claim) { renderClaim(res.data.claim); $('status').textContent = t('loadFailed', res.error); }
    else $('status').textContent = t('loadFailed', res.error);
  }

  async function loadOlder() {
    if (!parsed || !state.user || !loaded.length) return;
    const gen = generation; const room = parsed.room;
    const res = await send({ type: 'api', path: roomPath(`/messages?limit=100&lang=${I.lang()}&before=${loaded[0].createdAt}&beforeId=${loaded[0].id}`) });
    if (gen !== generation || !parsed || parsed.room !== room) return;
    if (res.ok) {
      loaded = res.data.messages.concat(loaded);
      hasMore = !!res.data.hasMore;
      renderMessages(loaded, true);
    }
  }

  let socketOpening = false;
  async function connectSocket() {
    if (socket || socketOpening || !parsed || !state.user || !state.serverUrl) return;
    socketOpening = true;
    try { await connectSocketInner(); } finally { socketOpening = false; }
  }
  async function connectSocketInner() {
    const gen = generation; const room = parsed.room;
    // One-time ticket from the server; the session token never travels in a URL.
    const res = await send({ type: 'api', method: 'POST', path: roomPath(`/ws-ticket?lang=${I.lang()}`) });
    if (!res.ok || socket || gen !== generation || !parsed || parsed.room !== room) return;
    const wsUrl = state.serverUrl.replace(/^http/, 'ws')
      + `${roomPath('/ws')}?ticket=${encodeURIComponent(res.data.ticket)}`;
    try { socket = new WebSocket(wsUrl); } catch { return; }
    const mine = socket;
    socket.addEventListener('message', () => { if (socket === mine) loadMessages(); });
    socket.addEventListener('close', () => {
      if (socket === mine) socket = null;
      if (open && gen === generation) {
        clearReconnect();
        reconnectTimer = setTimeout(connectSocket, 3000);
      }
    });
    socket.addEventListener('error', () => { try { socket.close(); } catch { /* noop */ } });
  }

  function hideOnReservedPage() {
    generation++;
    clearReconnect();
    open = false;
    parsed = null;
    selectedLine = null;
    loaded = [];
    hasMore = false;
    if (socket) { socket.close(); socket = null; }
    $('panel').style.display = 'none';
    $('fab').style.display = 'none';
  }

  async function refresh() {
    const gen = ++generation;
    const href = location.href;
    parsed = S.parseGitHubUrl(href);
    if (!parsed) { hideOnReservedPage(); return; }
    $('fab').style.display = 'block';
    $('room').textContent = parsed.room;
    const res = await send({ type: 'state' });
    if (gen !== generation || location.href !== href) return; // navigated during load
    state = res;
    if (state.lang) I.setLang(state.lang);
    applyStrings();
    $('login').style.display = state.user ? 'none' : 'block';
    $('composer').style.display = 'none'; // shown by renderClaim once room state is known
    $('status').textContent = branchDetectionFailed
      ? t('branchUnknown')
      : state.user
        ? t('roomSignedIn', parsed.room, state.user.login)
        : t('signInHint');
    renderLineBar();
    if (open && state.user) { await loadMessages(); connectSocket(); }
  }

  $('fab').addEventListener('click', async () => {
    open = true;
    $('panel').style.display = 'flex';
    $('fab').style.display = 'none';
    await refresh();
  });
  $('close').addEventListener('click', () => {
    open = false;
    clearReconnect();
    $('panel').style.display = 'none';
    $('fab').style.display = 'block';
  });
  $('login').addEventListener('click', async () => {
    $('status').textContent = t('finishSignIn');
    const res = await send({ type: 'login' });
    $('status').textContent = res.ok ? t('signedIn') : t('signInFailed', res.error);
    refresh();
  });
  let langSwitching = false;
  $('lang').addEventListener('click', async () => {
    if (langSwitching) return;
    langSwitching = true;
    const panel = $('panel');
    try {
      const next = I.lang() === 'ar' ? 'en' : 'ar';
      const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      // Gradual transition: fade/slide out, swap language+direction, fade back.
      if (!reduced) {
        panel.classList.add('lang-switching');
        await new Promise((r) => setTimeout(r, 200));
      }
      I.setLang(next);
      $('lang').setAttribute('aria-pressed', next === 'ar' ? 'true' : 'false');
      try { await send({ type: 'setLang', lang: next }); } catch { /* choice still applies locally */ }
      applyStrings();
      renderMessages(loaded, true);
      renderLineBar();
      if (!reduced) {
        requestAnimationFrame(() => panel.classList.remove('lang-switching'));
        await new Promise((r) => setTimeout(r, 380));
      }
    } finally {
      panel.classList.remove('lang-switching');
      langSwitching = false;
    }
    refresh();
  });
  $('clearline').addEventListener('click', () => { selectedLine = null; renderLineBar(); });

  let sending = false;
  // GitHub keyboard shortcuts (t = file finder, l = jump to line, / = search)
  // must never steal keys typed in our composer: the event target is
  // retargeted to our host element, so GitHub cannot tell it came from a
  // textarea. Keep every key event inside the panel.
  for (const type of ['keydown', 'keyup', 'keypress']) {
    $('text').addEventListener(type, (event) => {
      event.stopPropagation();
      if (type === 'keydown' && event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault(); $('send').click();
      }
    });
  }
  $('send').addEventListener('click', async () => {
    const text = $('text').value.trim();
    if (!text || !parsed || sending) return;
    sending = true; $('send').disabled = true;
    try { await sendInner(text); } finally { sending = false; $('send').disabled = false; }
  });
  async function sendInner(text) {
    const gen = generation; const room = parsed.room;
    const res = await send({
      type: 'api', method: 'POST',
      path: `/rooms/${room.split('/').map(encodeURIComponent).join('/')}/messages?lang=${I.lang()}`,
      body: { text, lineRef: selectedLine || null },
    });
    if (gen !== generation) return;
    if (res.ok) { $('text').value = ''; loadMessages(); }
    else $('status').textContent = t('sendFailed', res.error);
  }

  let inviting = false;
  $('invite').addEventListener('click', async () => {
    if (inviting) return;
    inviting = true; $('invite').disabled = true;
    try { await inviteInner(); } finally { inviting = false; $('invite').disabled = false; }
  });
  async function inviteInner() {
    if (!selectedLine) {
      $('status').textContent = t('pickLineFirst');
      return;
    }
    const gen = generation;
    const res = await send({
      type: 'api', method: 'POST', path: `/invites?lang=${I.lang()}`,
      body: { room: parsed.room, lineRef: selectedLine },
    });
    if (gen !== generation) return;
    if (!res.ok) { $('status').textContent = t('inviteFailed', res.error); return; }
    try {
      await navigator.clipboard.writeText(res.data.inviteUrl);
      $('status').textContent = t('inviteCopied');
    } catch {
      $('status').textContent = res.data.inviteUrl;
    }
  }

  // Real branch names from GitHub's embedded page data, so a branch with
  // slashes (feature/foo) splits from the file path correctly. A page can
  // carry refInfo for several repos (forks, comparisons): collect candidates.
  // Only scripts that name this very repository may speak for its branch,
  // and accept only a branch
  // whose split of the URL segments is unique. Ambiguity refuses the link
  // instead of silently attaching the discussion to a wrong branch/path.
  function detectBranchCandidates() {
    const texts = [...document.querySelectorAll('script[type="application/json"], script[data-target]')]
      .map((el) => el.textContent || '');
    const candidates = S.branchCandidatesFromScripts(texts, parsed && parsed.room);
    // After in-page (SPA) navigation GitHub drops the embedded refInfo, so
    // also read the branch name GitHub itself shows in its ref selector.
    // It is only a candidate: resolveBranch still requires it to split the
    // URL segments uniquely, so a wrong name can never attach a wrong path.
    const refBtn = document.querySelector('[class*="ref-selector"]');
    const shown = refBtn && refBtn.textContent.trim();
    if (shown && !candidates.includes(shown)) candidates.push(shown);
    return candidates;
  }

  let branchDetectionFailed = false;
  function lineFromParsed(p) {
    branchDetectionFailed = false;
    if (!p || !p.lineRef) return null;
    const resolved = [];
    const seen = new Set();
    for (const candidate of detectBranchCandidates()) {
      const r = S.resolveBranch(p.blobSegments, candidate);
      if (r && !seen.has(r.branch + '\n' + r.path)) {
        seen.add(r.branch + '\n' + r.path);
        resolved.push(r);
      }
    }
    if (resolved.length !== 1) {
      // Never guess where a slash-containing branch ends: a wrong path would
      // silently attach the discussion to another file or branch.
      branchDetectionFailed = true;
      return null;
    }
    return { path: resolved[0].path, line: p.lineRef.line, branch: resolved[0].branch };
  }

  // Selecting a line: URL hash (#L42) and clicks on line numbers in GitHub's code view.
  function syncLineFromUrl() {
    const p = S.parseGitHubUrl(location.href);
    if (!p) { hideOnReservedPage(); return; }
    if (p.lineRef) {
      selectedLine = lineFromParsed(p);
      parsed = p;
      renderLineBar();
      if (branchDetectionFailed) {
        $('status').textContent = t('branchUnknown');
      }
    }
  }
  window.addEventListener('hashchange', syncLineFromUrl);
  document.addEventListener('click', (event) => {
    const el = event.target.closest && event.target.closest('[data-line-number], td[id^="L"], a[href*="#L"]');
    if (!el) return;
    setTimeout(syncLineFromUrl, 50);
  }, true);

  // GitHub is a SPA: re-check the room when the URL changes without reload.
  let lastHref = location.href;
  setInterval(() => {
    if (location.href !== lastHref) {
      lastHref = location.href;
      const p = S.parseGitHubUrl(location.href);
      if (!p) { hideOnReservedPage(); return; }
      // A selected line never survives navigation to a page without that line.
      selectedLine = lineFromParsed(p);
      if (!parsed || p.room !== parsed.room) {
        if (socket) { socket.close(); socket = null; }
        loaded = []; hasMore = false;
        refresh();
      } else {
        generation++;
        parsed = p;
        $('fab').style.display = open ? 'none' : 'block';
        renderLineBar();
        if (branchDetectionFailed) {
          $('status').textContent = t('branchUnknown');
        }
      }
    }
  }, 1000);

  applyStrings();
  selectedLine = lineFromParsed(parsed);
  refresh();
})();
