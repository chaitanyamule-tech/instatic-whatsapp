/**
 * instatic-whatsapp — server entrypoint.
 *
 * Responsibilities:
 *   1. Validate that the required `phoneNumber` setting is present on activate.
 *      If missing, the plugin refuses to activate and parks itself in error.
 *   2. Register a small public API endpoint that the published-page asset
 *      calls to log click events (when trackClicks is enabled).
 *   3. Migrate v0.x → v0.1.0 if needed (no-op for the first release).
 *
 * The runtime is a QuickJS-WASM sandbox. Standard JS only. No Node, no Bun,
 * no fetch without network.outbound + networkAllowedHosts.
 *
 * Requires: cms.storage, cms.routes, network.outbound
 */

const SETTINGS_KEY = 'rishiidev.instatic-whatsapp'
const REQUIRED_SETTINGS = ['phoneNumber']

export function install(api) {
  api.plugin.log('WhatsApp plugin installed')
}

export function activate(api) {
  // 1. Validate required settings before declaring success.
  const settings = api.cms.settings.get(SETTINGS_KEY) || {}
  const missing = REQUIRED_SETTINGS.filter((k) => !settings[k] || String(settings[k]).trim() === '')

  if (missing.length > 0) {
    const msg = `WhatsApp plugin cannot activate: missing required setting(s): ${missing.join(', ')}. ` +
                `Open the plugin settings in the admin and set a WhatsApp number (with country code, no + or spaces).`
    api.plugin.log(msg, 'error')
    throw new Error(msg)
  }

  // 2. Public endpoint for click logging. Returns 200 even if tracking is
  //    disabled — the frontend treats the response as "logged, moving on".
  api.cms.routes.post('/api/wa/click', 'public', async (req) => {
    try {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {})
      const live = api.cms.settings.get(SETTINGS_KEY) || {}
      if (live.trackClicks === false) {
        return { ok: true, tracked: false }
      }
      const row = {
        timestamp: body.timestamp || new Date().toISOString(),
        pageUrl: String(body.pageUrl || '').slice(0, 2048),
        messageTemplate: String(body.messageTemplate || live.defaultMessage || '').slice(0, 1024),
        userAgent: String(body.userAgent || '').slice(0, 512),
      }
      api.cms.storage.insert('wa-clicks', row)
      return { ok: true, tracked: true }
    } catch (err) {
      api.plugin.log('wa click log failed: ' + (err && err.message ? err.message : String(err)), 'warn')
      return { ok: false, tracked: false }
    }
  })

  // 3. Status endpoint (admin-facing). Mirrors the template plugin's pattern.
  api.cms.routes.get('/status', 'plugins.read', () => ({
    ok: true,
    plugin: api.plugin.id,
    version: api.plugin.version,
    phone: String(settings.phoneNumber).replace(/^(\d{2})(\d{4})(\d{4})(\d{2})$/, '+$1 $2 $3 $4'),
    position: settings.position || 'bottom-right',
    tracking: settings.trackClicks !== false,
  }))

  api.plugin.log('WhatsApp plugin activated for ' + settings.phoneNumber)
}

export function deactivate(api) {
  api.plugin.log('WhatsApp plugin deactivated')
}

export function uninstall(api) {
  api.plugin.log('WhatsApp plugin uninstalled — wa-clicks table preserved for audit')
}

export function migrate(ctx, api) {
  // No migration steps yet. For v0.2.0 we may move defaultMessage into a
  // per-page override map; this hook will back-fill then.
  api.plugin.log('WhatsApp plugin migrate from ' + ctx.fromVersion + ' (no-op)')
}
