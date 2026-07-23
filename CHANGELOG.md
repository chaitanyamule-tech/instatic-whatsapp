# Changelog

All notable changes to `instatic-whatsapp` are documented in this file.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

## [0.1.0] - 2026-07-23

### Added
- Floating WhatsApp button on every published page
- Configurable WhatsApp number (with country code, no + or spaces)
- Optional pre-filled message, sent as `?text=` query param
- Position selector: bottom-right, bottom-left, bottom-center
- Page-scope selector: all pages, home only, all except checkout
- Optional mobile hide (the visitor probably already has WhatsApp)
- Click-event logging to the `wa-clicks` resource (toggleable)
- Status endpoint at `/admin/api/cms/plugins/rishiidev.instatic-whatsapp/runtime/status`
- Plugin refuses to activate without a configured phone number (parks in error, surfaces actionable message)
