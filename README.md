# Linpull

**Discuss GitHub code with anyone, no repo access needed.**

Linpull adds a live chat room inside your GitHub repository page. Messages are
pinned to an exact line of code, and clicking one jumps straight to that line.
Invite anyone outside the team by link to answer on that one line — no repo
permissions, and nothing for them to install.

![Linpull room inside a GitHub repository](assets/01-room-messaging.png)

![A message pinned to a line of code](assets/02-line-linked-message.png)

![An invited guest sees the exact line](assets/03-invite-line-visible.png)

## Install

- **Firefox:** install from the Firefox Add-ons store:
  https://addons.mozilla.org/addon/linpull/
- **Chrome / Edge:** not in the stores yet. To try from source, see
  [Run from source](#run-from-source) below.

Then open any public GitHub repository, click the Linpull button, and sign in
with GitHub (identity only — Linpull never asks for repository permissions and
never reads your code).

## How it works

1. **Room per repository.** Every public repo gets a live room, opened from
   the repo page itself. No tab-switching to a chat app.
2. **Messages pinned to lines.** Pick a line, write on it; clicking the
   message jumps back to that exact line, on the right branch.
3. **Outside invite.** Send a link to someone outside the team. They see the
   one line you asked about and reply — no repo access, no install for them.
4. **Claim and lock.** The repo owner (or an organization admin) can claim
   the room and lock it to accepted members.
5. **Line notifications.** When someone replies on a line you wrote on, you
   get a simple alert: "Someone wrote on your line."

Free, in English and Arabic (full RTL), for public repositories.

> **Honest limit:** until the owner claims and locks a room, any signed-in
> user who knows the project name can read and write in it. Do not put
> secrets or private code in messages. See [PRIVACY.md](PRIVACY.md).

## What is open here / what is not

This repository is the **open-source browser extension client** (MIT). It is
the exact client code shipped to the stores, minus the store signing key.

The hosted Linpull service it talks to (`https://linpull.zoun.workers.dev`) —
rooms, invites, sessions, moderation and the admin panel — is **not** in this
repository and stays private, the same open-core split as other developer
tools: open client, hosted service. The extension contains no secrets: GitHub
sign-in is identity-only, the token exchange happens on the server, and the
session token is delivered only to the extension's own identity redirect.

## Run from source

No build step, no dependencies — plain JavaScript.

**Chrome / Edge**

1. Open `chrome://extensions` (or `edge://extensions`), enable Developer mode.
2. Click "Load unpacked" and select the `extension/` folder.
3. Open a public GitHub repository and click the Linpull button.

**Firefox**

1. Open `about:debugging#/runtime/this-firefox`.
2. Click "Load Temporary Add-on" and select
   `extension/manifest.firefox.json` (rename a copy to `manifest.json` first
   if Firefox asks).

Note: a from-source build has a different extension ID than the store build,
so production sign-in (pinned to the official store IDs) may refuse it. The
store build is the supported way to use Linpull today.

## Tests

```sh
npm test
```

Client tests only (manifest permissions, no-secrets scan, GitHub URL/line
parsing, branch resolution). Node's built-in test runner, nothing to install.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Bug reports and small, focused pull
requests are welcome — especially GitHub page-layout breakages, which are the
most common way a content script dies.

## Security

See [SECURITY.md](SECURITY.md). Please report vulnerabilities privately, not
in a public issue.

## License

[MIT](LICENSE) for everything in this repository. The Linpull name, icon and
hosted service are not part of the license grant.

---

## بالعربية

Linpull غرفة محادثة حية داخل صفحة مشروعك على GitHub، رسائلها مربوطة بسطر
كود محدد والضغط عليها يقفز إلى ذلك السطر. ادعُ أي شخص خارج الفريق برابط
ليجيب على ذلك السطر وحده، بلا صلاحيات على المشروع وبلا تثبيت عنده. مجاني،
بالإنجليزية والعربية، للمشاريع العامة. التثبيت من متجر Firefox:
https://addons.mozilla.org/addon/linpull/

هذا المستودع هو كود إضافة المتصفح مفتوح المصدر برخصة MIT. الخادم المستضاف
(الغرف والدعوات والإدارة) ليس هنا ويبقى خاصاً. الإضافة لا تحتوي أي سر:
الدخول بهوية GitHub فقط، وتبادل الرمز على الخادم.
