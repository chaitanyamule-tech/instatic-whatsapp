# Contributing to instatic-whatsapp

Thanks for your interest! Pull requests, issues, and feedback are welcome.

## Development

1. Fork & clone
2. Create a feature branch
3. Make your change — keep the server entrypoint sandbox-safe (no `node:*`, no `Bun.*`, no `process.env`, no `fetch` outside `networkAllowedHosts`)
4. Run `bun instatic-plugin lint` if you have the InstaStatic SDK locally
5. Open a PR — describe the change and link any related issues

## Plugin author conventions

- The plugin ID is `rishiidev.instatic-whatsapp`. Don't change it.
- The `permissions` array must match what the code actually uses. Coherence checks enforce this.
- The `frontend/button.js` asset must remain dependency-free. No npm packages.
- The `server/index.js` entrypoint must stay under the QuickJS sandbox. Standard JS only.

## Code of Conduct

Be respectful. Assume good faith.

## Reporting security issues

Please email `rishabhsethiya@users.noreply.github.com` rather than opening a public issue.
We'll respond within 72 hours.
