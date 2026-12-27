# Security Policy

## Reporting a vulnerability

Please report security issues privately by email to the contact in
[PRIVACY.md](PRIVACY.md), not in a public GitHub issue. Include what you
found, how to reproduce it, and what an attacker could do with it. We will
reply and fix confirmed issues before any public disclosure, and credit you
if you want.

Never send us your session token, an invite link, or anyone else's data as
proof — a description and a reproduction on your own account are enough.

## Scope

- This repository: the browser extension client.
- The hosted Linpull service the extension talks to.

## Known, documented limits (not vulnerabilities)

- Rooms work on **public repositories only**. Until the owner claims and
  locks a room, any signed-in user who knows the project name can read and
  write in it. This warning is shown inside the extension.
- Invite links are bearer links: anyone holding one can view the invited
  line and reply until it expires (7 days) or the creator revokes it.
