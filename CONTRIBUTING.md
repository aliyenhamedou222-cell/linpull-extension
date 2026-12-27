# Contributing to Linpull

Thanks for helping. Linpull is a small, dependency-free browser extension:
plain JavaScript, no build step, no framework. Keep it that way.

## Before you start

- **Bugs:** open an issue with the GitHub page type (repo home, blob, blame,
  org page…), your browser and version, and what you expected vs. what
  happened. A screenshot helps; never include a session token or invite link.
- **Features:** open an issue first and describe the problem, not only the
  solution. The hosted service is private, so changes that need new server
  endpoints cannot be merged from this repository alone — say so in the issue
  and we will tell you honestly whether it is possible.
- **Security:** do not open a public issue. See [SECURITY.md](SECURITY.md).

## Development

1. Load the extension unpacked (see README, "Run from source").
2. Edit files in `extension/`. Shared pure helpers live in
   `extension/shared.js` (no DOM, no chrome APIs) so they stay testable.
3. Run the tests:

   ```sh
   npm test
   ```

4. Reload the extension and check on a real public repository: room opens,
   a line message posts, clicking it jumps to the line, Arabic RTL still
   works if you touched UI text (strings live in `extension/i18n.js` — add
   both English and Arabic).

## Rules that keep Linpull safe

- No secrets in the client, ever. Sign-in stays identity-only; the server
  does the token exchange.
- Manifest permissions stay narrow: `storage`, `notifications`, `alarms`,
  `identity`, host access to `github.com` and the Linpull server only.
  A pull request that widens permissions needs a strong reason.
- Never guess a branch/path split from a URL alone; refuse rather than jump
  to the wrong line.
- Escape everything rendered into the page; messages are untrusted input.

## Pull requests

Small and focused beats big and clever. Describe what changed, how you tested
it, and link the issue. By contributing, you agree your contribution is
licensed under the MIT License in this repository.
