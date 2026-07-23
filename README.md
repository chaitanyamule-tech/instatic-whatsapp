# instatic-whatsapp

A floating WhatsApp button for every published page on your [InstaStatic](https://github.com/CoreBunch/Instatic) site. Built for the Indian SMB use case where WhatsApp is the primary contact channel — not a contact form, not an email, **WhatsApp**.

![Status](https://img.shields.io/badge/status-v0.1.0_(MVP)-ffd43b)
![License](https://img.shields.io/badge/license-MIT-blue)
![Runtime](https://img.shields.io/badge/runtime-QuickJS_WASM_sandbox-black)
![InstaStatic](https://img.shields.io/badge/instatic-plugin-1f2611)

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

Or, in the InstaStatic admin: **Plugins → Upload** → drop the plugin zip.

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

## Permissions

This plugin requests the minimum permissions required to do its job:

| Permission | Why |
|---|---|
| `cms.storage` | Persist the `wa-clicks` resource rows |
| `cms.routes` | Register the click-event POST endpoint and the status endpoint |
| `frontend.assets` | Inject the floating-button script on published pages |
| `network.outbound` | Open `https://wa.me/<number>` from the plugin's network allowlist |

It does **not** request `editor.code` — there is no editor extension in this plugin. Your admin UI is untouched.

## Why this plugin

The Indian SMB contact channel is WhatsApp. Every salon, clinic, café, studio, and
trade business treats WhatsApp as the primary inbound — not a website form, not an
email address. The InstaStatic CMS ships with a form builder but **no contact-button
primitive**, which means every site owner using InstaStatic for an Indian SMB has
to manually paste a `wa.me` link into their navigation, footer, or a hero block.

This plugin solves that in one install.

## What's *not* in v0.1.0

- Per-page override of the default message (planned for v0.2.0)
- Multiple WhatsApp numbers with conditional routing (not planned)
- A/B testing of button text (not planned — and probably never will be)
- A custom domain for the click endpoint (the plugin uses the host's own route)

## Compatibility

- InstaStatic `>= 0.0.11` (the version that introduced `frontend.assets[]` in `plugin.json`)
- API version: `1`

## License

MIT — see [LICENSE](./LICENSE).

## Author

[Rishiidev](https://github.com/Rishiidev) — built for the [Forge](https://forge.bruuhh.com) SMB-website pipeline.
