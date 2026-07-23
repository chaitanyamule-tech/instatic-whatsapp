<p align="center">
  <img src="assets/social-preview.svg" alt="instatic-whatsapp — Click-to-chat for every InstaStatic page" width="100%">
</p>

# instatic-whatsapp

A floating WhatsApp button for every published page on your [InstaStatic](https://github.com/CoreBunch/Instatic) site. Built for the Indian SMB use case where WhatsApp is the primary contact channel — not a contact form, not an email, **WhatsApp**.

Adds a floating click-to-WhatsApp button to every published InstaStatic page in **under 1 minute** of install time.

![Status](https://img.shields.io/badge/status-v0.1.0_(MVP)-ffd43b)
![License](https://img.shields.io/badge/license-MIT-blue)
![Runtime](https://img.shields.io/badge/runtime-QuickJS_WASM_sandbox-black)
![InstaStatic](https://img.shields.io/badge/instatic-plugin-1f2611)
![Topics](https://img.shields.io/badge/topics-20-success)
![Discussions](https://img.shields.io/badge/discussions-enabled-blue)

## Screenshot

![Floating WhatsApp button rendered on a published InstaStatic page](docs/screenshot.png)


## What it does

- Renders a single floating WhatsApp button on every published page
- Configurable phone number (with country code, no `+` or spaces)
- Optional pre-filled message, sent as `?text=` to `wa.me`
- Position selector: bottom-right (default), bottom-left, bottom-center
- Page-scope selector: all pages, home only, all except checkout
- Optional mobile hide (the visitor probably already has WhatsApp installed)
- Click-event logging to the `wa-clicks` resource (toggleable)
- Refuses to activate without a configured phone number — surfaces an actionable error

## Install

```bash
# Once the InstaStatic SDK CLI is available:
bun instatic-plugin install rishiidev/instatic-whatsapp
```

Or in the InstaStatic admin: **Plugins → Upload** → drop the plugin zip.

## Configure

After install, open the plugin settings and set:

| Setting | Required | Example |
|---|---|---|
| `phoneNumber` | yes | `919876543210` |
| `defaultMessage` | no | `Hi! I just visited your website and would like to know more.` |
| `position` | no | `bottom-right` / `bottom-left` / `bottom-center` |
| `showOnPages` | no | `all` / `home` / `all-no-checkout` |
| `hideOnMobile` | no | `false` |
| `trackClicks` | no | `true` |

The plugin will refuse to activate while `phoneNumber` is empty. Set it once, save, and the button starts appearing on the next published page render.

## Download

| Format | Link | Use when |
|---|---|---|
| **Plugin (zip, ⭐ recommended)** | <https://github.com/Rishiidev/instatic-whatsapp/releases/download/v0.1.0/instatic-whatsapp-v0.1.0.zip> | Clean install. No `.git`. Upload directly to InstaStatic → **Plugins → Upload**. |
| **Source (zip)** | <https://github.com/Rishiidev/instatic-whatsapp/archive/refs/heads/main.zip> | Inspect the code first. Contains `.git/`. |
| **Tarball** | <https://github.com/Rishiidev/instatic-whatsapp/archive/refs/heads/main.tar.gz> | Same as above, preferred on Linux/macOS. |
| **Specific version** | <https://github.com/Rishiidev/instatic-whatsapp/archive/refs/tags/v0.1.0.zip> | Pin to a known release. |
| **Via CLI** | `bun instatic-plugin install rishiidev/instatic-whatsapp` | When the InstaStatic SDK CLI is available. |
| **Latest release** | <https://github.com/Rishiidev/instatic-whatsapp/releases/latest> | Shows release notes + all downloadable assets. |

> **Note:** The "Plugin (zip)" link is the install-ready artifact — already stripped of `.git/`, signed against the v0.1.0 release. The other two zips contain the full git history. Strip it with `unzip main.zip && rm -rf instatic-whatsapp-main/.git` before uploading to InstaStatic. The plugin needs only `plugin.json`, `server/index.js`, `frontend/button.js`, and `assets/`.

## Before vs After

**Without this plugin:** an Indian SMB owner using InstaStatic has to manually paste a `wa.me` link into their navigation, footer, and hero block. Every new page needs a fresh paste. The number changes (it happens) and now there are three places to edit.

**With this plugin:** one install, one setting, one place to update. The button appears on every published page automatically. Click events land in the `wa-clicks` resource so the owner can see which pages drive the most WhatsApp conversations.

## Permissions

This plugin requests the minimum permissions required to do its job:

| Permission | Why |
|---|---|
| `cms.storage` | Persist the `wa-clicks` resource rows |
| `cms.routes` | Register the click-event POST endpoint and the status endpoint |
| `frontend.assets` | Inject the floating-button script on published pages |
| `network.outbound` | Open `https://wa.me/<number>` from the plugin's network allowlist |

It does **not** request `editor.code` — there is no editor extension in this plugin. Your admin UI is untouched.

## How the click event works

1. Visitor clicks the button → `wa.me/<number>?text=<defaultMessage>` opens in a new tab
2. The script fires a `navigator.sendBeacon` POST to `/api/wa/click` (or `fetch` with `keepalive: true` as fallback)
3. The server entrypoint writes a row to the `wa-clicks` resource: timestamp, page URL, message template, user agent
4. The site owner sees the click count in the admin's `wa-clicks` resource view

Tracking is opt-out via the `trackClicks` setting. When disabled, the click endpoint is still registered but the storage insert is skipped.

## Why this plugin

The Indian SMB contact channel is WhatsApp. Every salon, clinic, café, studio, and trade business treats WhatsApp as the primary inbound — not a website form, not an email address. The InstaStatic CMS ships with a form builder but **no contact-button primitive**, which means every site owner using InstaStatic for an Indian SMB has to manually paste a `wa.me` link into their navigation, footer, or a hero block.

This plugin solves that in one install.

## What's *not* in v0.1.0

- Per-page override of the default message (planned for v0.2.0)
- Multiple WhatsApp numbers with conditional routing (not planned)
- A/B testing of button text (not planned — and probably never will be)
- A custom domain for the click endpoint (the plugin uses the host's own route)

## Compatibility

- InstaStatic `>= 0.0.11` (the version that introduced `frontend.assets[]` in `plugin.json`)
- API version: `1`

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│ instatic-whatsapp                                       │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  server/index.js (QuickJS-WASM sandbox)                 │
│    • activate()  → validates phoneNumber, sets routes   │
│    • POST /api/wa/click   → writes to wa-clicks table  │
│    • GET  /runtime/status  → admin diagnostics          │
│                                                         │
│  frontend/button.js (browser ESM, 6KB unminified)      │
│    • reads config from <script data-instatic-whatsapp-config> │
│    • renders floating button (no dependencies)          │
│    • logs click via navigator.sendBeacon                │
│                                                         │
│  settings[] (in plugin.json)                            │
│    • phoneNumber, defaultMessage, position,             │
│      showOnPages, hideOnMobile, trackClicks             │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

## Development

```bash
git clone https://github.com/Rishiidev/instatic-whatsapp
cd instatic-whatsapp
```

Plugin author conventions:
- The plugin ID is `rishiidev.instatic-whatsapp`. Don't change it.
- The `permissions` array must match what the code actually uses. Coherence checks enforce this.
- The `frontend/button.js` asset must remain dependency-free. No npm packages.
- The `server/index.js` entrypoint must stay under the QuickJS sandbox. Standard JS only.

See [CONTRIBUTING.md](./CONTRIBUTING.md) for the full contribution guide.

## License

MIT — see [LICENSE](./LICENSE).

## Author

[Rishiidev](https://github.com/Rishiidev) 
