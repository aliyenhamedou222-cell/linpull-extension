// Pure helpers shared by content script and tests. No DOM, no chrome APIs here.
(function (root) {
  'use strict';
  // GitHub top-level paths that are never owner/repo rooms.
  var RESERVED = ['settings', 'notifications', 'explore', 'marketplace', 'topics', 'trending',
    'collections', 'events', 'sponsors', 'login', 'logout', 'join', 'search', 'orgs',
    'organizations', 'users', 'features', 'pricing', 'about', 'codespaces', 'issues', 'pulls',
    'new', 'import', 'account', 'apps', 'billing', 'copilot', 'dashboard', 'home', 'admin',
    'api', 'blog', 'business', 'changelog', 'community', 'contact', 'developers', 'discover',
    'docs', 'education', 'enterprise', 'gist', 'gists', 'groups', 'help', 'oauth',
    'pages', 'projects', 'readme', 'releases', 'security', 'sessions', 'signup', 'site',
    'stars', 'status', 'support', 'team', 'watching', 'wiki', 'access', 'advisories',
    'customer-stories', 'partners', 'premium-support', 'sitemap', 'solutions', 'training'];
  // Profile sub-pages: github.com/<user>/followers is a people list, not a repo.
  var PROFILE_PAGES = ['followers', 'following', 'stars', 'sponsors', 'repositories',
    'projects', 'packages', 'achievements', 'organizations'];
  // Organization sub-pages: github.com/<org>/teams and /<org>/people are
  // organization screens, never a repository room, however deep they go.
  var ORG_PAGES = ['teams', 'people', 'members', 'projects', 'packages', 'repositories',
    'sponsors', 'settings', 'actions', 'security', 'discussions', 'followers', 'following',
    'stars', 'achievements', 'organizations', 'overview'];

  // "https://github.com/owner/repo/blob/main/src/app.js#L42" ->
  // { room: "owner/repo", lineRef: { path: "src/app.js", line: 42 } }
  function parseGitHubUrl(href) {
    var url;
    try { url = new URL(href); } catch (e) { return null; }
    if (url.hostname !== 'github.com') return null;
    var parts;
    try {
      parts = url.pathname.split('/').filter(Boolean).map(decodeURIComponent);
    } catch (e) { return null; } // malformed percent-encoding is not a room
    if (parts.length < 2) return null;
    var owner = parts[0], repo = parts[1];
    if (RESERVED.indexOf(owner.toLowerCase()) !== -1) return null;
    if (ORG_PAGES.indexOf(repo.toLowerCase()) !== -1) return null;
    if (PROFILE_PAGES.indexOf(repo.toLowerCase()) !== -1) return null;
    if (!/^[A-Za-z0-9_.-]+$/.test(owner) || !/^[A-Za-z0-9_.-]+$/.test(repo)) return null;
    // GitHub names are case-insensitive; canonical room is lowercase.
    var result = { room: (owner + '/' + repo).toLowerCase(), lineRef: null, blobSegments: null };
    // /owner/repo/blob/<branch>/<path...> — a branch may itself contain slashes
    // (feature/foo), so the branch/path split from the URL alone is a first guess;
    // resolveBranch() corrects it once the page's real branch name is known.
    if ((parts[2] === 'blob' || parts[2] === 'blame') && parts.length >= 5) {
      result.blobSegments = parts.slice(3);
      var m = /^#L(\d+)/.exec(url.hash || '');
      if (m) result.lineRef = { path: parts.slice(4).join('/'), line: parseInt(m[1], 10), branch: parts[3] };
    }
    return result;
  }

  // Given URL segments after /blob/ and the real branch name (from the page),
  // split branch from path correctly even when the branch contains slashes.
  function resolveBranch(segments, branchName) {
    if (!segments || !branchName) return null;
    var b = branchName.split('/');
    if (segments.length <= b.length) return null;
    for (var i = 0; i < b.length; i++) if (segments[i] !== b[i]) return null;
    return { branch: branchName, path: segments.slice(b.length).join('/') };
  }


  // Branch candidates from GitHub's embedded JSON scripts. Current GitHub
  // repeats the same branch as refInfo.name AND currentRef, and names the
  // repository as repo:{ownerLogin,name} (not nameWithOwner), so counting
  // raw matches or requiring nameWithOwner rejects every real page.
  // Structured walk first: a branch counts only when the same object (or
  // its repo/repository child) identifies this very repository, so a fork
  // or comparison card can never speak for this branch. Fallback for a
  // script we cannot parse: it must name this repository and carry exactly
  // one distinct branch name.
  function identityOf(node) {
    if (!node || typeof node !== 'object') return null;
    var direct = node.nameWithOwner || node.name_with_owner;
    if (typeof direct === 'string' && direct.indexOf('/') !== -1) return direct.toLowerCase();
    if (typeof node.ownerLogin === 'string' && typeof node.name === 'string') {
      return (node.ownerLogin + '/' + node.name).toLowerCase();
    }
    if (node.owner && typeof node.owner.login === 'string' && typeof node.name === 'string') {
      return (node.owner.login + '/' + node.name).toLowerCase();
    }
    return identityOf(node.repo) || identityOf(node.repository);
  }
  function branchNamesOf(node) {
    var names = [];
    if (node.refInfo && typeof node.refInfo.name === 'string') names.push(node.refInfo.name);
    if (typeof node.currentRef === 'string') names.push(node.currentRef);
    if (node.currentRef && typeof node.currentRef.name === 'string') names.push(node.currentRef.name);
    return names;
  }
  function branchCandidatesFromScripts(texts, room) {
    var own = [];
    function add(name) { if (name && own.indexOf(name) === -1) own.push(name); }
    var wanted = String(room || '').toLowerCase();
    (texts || []).forEach(function (text) {
      if (!text) return;
      var structured = [];
      var parsedJson = null;
      try { parsedJson = JSON.parse(text); } catch (e) { /* fallback below */ }
      if (parsedJson && typeof parsedJson === 'object') {
        var walk = function (node, depth) {
          if (!node || typeof node !== 'object' || depth > 12) return;
          if (Array.isArray(node)) { node.forEach(function (n) { walk(n, depth + 1); }); return; }
          var names = branchNamesOf(node);
          if (names.length && identityOf(node) === wanted) {
            names.forEach(function (n) { if (structured.indexOf(n) === -1) structured.push(n); });
          }
          Object.keys(node).forEach(function (k) { walk(node[k], depth + 1); });
        };
        walk(parsedJson, 0);
      }
      if (structured.length) { structured.forEach(add); return; }
      // Fallback: unparseable script, or identity and branch are distant
      // cousins. Only scripts that name this very repository may speak,
      // and only with exactly one distinct branch name (refInfo and
      // currentRef repeating the same branch is one candidate, not two).
      var names = [];
      var m;
      var re1 = /"refInfo"\s*:\s*\{\s*"name"\s*:\s*"([^"]+)"/g;
      var re2 = /"currentRef"\s*:\s*"([^"]+)"/g;
      while ((m = re1.exec(text))) { if (names.indexOf(m[1]) === -1) names.push(m[1]); }
      while ((m = re2.exec(text))) { if (names.indexOf(m[1]) === -1) names.push(m[1]); }
      if (names.length !== 1 || !wanted) return;
      var parts = wanted.split('/');
      var escRe = function (x) { return x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); };
      var namesRepo = new RegExp('"name_?[wW]ith_?[oO]wner"\\s*:\\s*"' + escRe(wanted) + '"', 'i').test(text)
        || (new RegExp('"ownerLogin"\\s*:\\s*"' + escRe(parts[0]) + '"', 'i').test(text)
          && new RegExp('"name"\\s*:\\s*"' + escRe(parts[1]) + '"', 'i').test(text));
      if (namesRepo) add(names[0]);
    });
    return own;
  }

  function lineUrl(room, lineRef, branch) {
    if (!lineRef) return 'https://github.com/' + room;
    var path = lineRef.path.split('/').map(encodeURIComponent).join('/');
    var ref = (lineRef.branch || branch || 'HEAD').split('/').map(encodeURIComponent).join('/');
    return 'https://github.com/' + room + '/blob/' + ref + '/' + path + '#L' + lineRef.line;
  }

  function escapeHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  root.LinpullShared = { parseGitHubUrl: parseGitHubUrl, lineUrl: lineUrl, escapeHtml: escapeHtml, resolveBranch: resolveBranch, branchCandidatesFromScripts: branchCandidatesFromScripts, RESERVED: RESERVED };
})(typeof globalThis !== 'undefined' ? globalThis : this);
