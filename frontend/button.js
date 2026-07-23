/**
 * instatic-whatsapp — published-page asset.
 *
 * Renders a single floating WhatsApp button on every page where it's loaded.
 * The host injects this script via `frontend.assets[]` in plugin.json with
 * placement=body-end and strategy=defer, so it runs after the DOM is parsed
 * without blocking page paint.
 *
 * Configuration is read from a tiny inline JSON blob that the host (or a
 * build step) renders before this script. The plugin server is responsible
 * for stamping this config into the published HTML. If the config is missing,
 * the script silently no-ops — that's intentional for plugins the owner
 * has not yet configured.
 *
 * The runtime is the visitor's browser. No sandbox — just a normal script.
 * Keep it small. Keep it dependency-free.
 */

(function () {
  'use strict'

  var CONFIG_SELECTOR = 'script[data-instatic-whatsapp-config]'
  var BTN_ID = 'instatic-whatsapp-btn'
  var STYLE_ID = 'instatic-whatsapp-style'

  function readConfig() {
    var node = document.querySelector(CONFIG_SELECTOR)
    if (!node) return null
    try {
      var raw = node.textContent || node.innerHTML || ''
      return JSON.parse(raw)
    } catch (e) {
      return null
    }
  }

  function shouldRender(cfg, currentPath) {
    if (!cfg || !cfg.phoneNumber) return false
    if (cfg.hideOnMobile && matchMedia('(max-width: 640px)').matches) return false
    var scope = cfg.showOnPages || 'all'
    if (scope === 'home') {
      return currentPath === '/' || currentPath === '/index.html' || currentPath === ''
    }
    if (scope === 'all-no-checkout') {
      return !/checkout|cart|basket/i.test(currentPath)
    }
    return true
  }

  function buildWaUrl(phone, message) {
    var digits = String(phone || '').replace(/[^0-9]/g, '')
    if (!digits) return null
    var url = 'https://wa.me/' + digits
    if (message && String(message).trim()) {
      url += '?text=' + encodeURIComponent(String(message))
    }
    return url
  }

  function injectStyle(position) {
    if (document.getElementById(STYLE_ID)) return
    var css = ''
    var pos = 'bottom: 20px; right: 20px;'
    if (position === 'bottom-left') pos = 'bottom: 20px; left: 20px;'
    if (position === 'bottom-center') pos = 'bottom: 20px; left: 50%; transform: translateX(-50%);'

    css += '#' + BTN_ID + '{' + pos + 'position: fixed; z-index: 2147483000; display: inline-flex; align-items: center; gap: 8px; padding: 12px 18px; background: #25D366; color: #ffffff; font: 600 15px/1 -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif; text-decoration: none; border-radius: 999px; box-shadow: 0 8px 24px rgba(0,0,0,.18), 0 2px 6px rgba(0,0,0,.12); transition: transform .15s ease, box-shadow .15s ease;}'
    css += '#' + BTN_ID + ':hover{transform: translateY(-2px); box-shadow: 0 12px 32px rgba(0,0,0,.22), 0 3px 8px rgba(0,0,0,.14);}'
    css += '#' + BTN_ID + ':focus-visible{outline: 3px solid #25D366; outline-offset: 3px;}'
    css += '#' + BTN_ID + ' svg{width: 20px; height: 20px; flex-shrink: 0;}'
    css += '@media (prefers-reduced-motion: reduce){#' + BTN_ID + '{transition: none;}}'

    var style = document.createElement('style')
    style.id = STYLE_ID
    style.textContent = css
    document.head.appendChild(style)
  }

  function renderButton(cfg) {
    if (document.getElementById(BTN_ID)) return
    var url = buildWaUrl(cfg.phoneNumber, cfg.defaultMessage)
    if (!url) return

    var a = document.createElement('a')
    a.id = BTN_ID
    a.href = url
    a.target = '_blank'
    a.rel = 'noopener noreferrer'
    a.setAttribute('aria-label', 'Chat on WhatsApp')
    a.setAttribute('data-instatic-whatsapp', '1')
    a.innerHTML =
      '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
      '<path d="M17.498 14.382c-.301-.15-1.767-.867-2.04-.966-.273-.101-.473-.15-.673.15-.197.295-.771.964-.944 1.162-.175.195-.349.21-.646.075-.3-.15-1.263-.465-2.403-1.485-.888-.795-1.484-1.77-1.66-2.07-.174-.3-.019-.465.13-.615.136-.135.301-.345.451-.523.146-.181.194-.301.297-.496.1-.21.049-.375-.025-.524-.075-.15-.672-1.62-.922-2.206-.24-.584-.487-.51-.672-.51-.172-.015-.371-.015-.571-.015-.2 0-.523.074-.797.359-.273.3-1.045 1.02-1.045 2.475s1.07 2.865 1.219 3.075c.149.195 2.105 3.195 5.1 4.485.714.3 1.27.48 1.704.629.714.227 1.365.195 1.88.121.574-.091 1.767-.721 2.016-1.426.255-.705.255-1.29.18-1.425-.074-.135-.27-.21-.57-.345m-5.446 7.443h-.016c-1.77 0-3.524-.48-5.055-1.38l-.36-.214-3.75.975 1.005-3.645-.239-.375a9.869 9.869 0 0 1-1.516-5.26c0-5.445 4.455-9.885 9.942-9.885 2.654 0 5.145 1.035 7.021 2.91 1.875 1.859 2.909 4.35 2.909 6.99-.004 5.444-4.46 9.885-9.935 9.885M20.52 3.449C18.24 1.245 15.24 0 12.045 0 5.463 0 .104 5.334.101 11.893c0 2.096.549 4.14 1.595 5.945L0 24l6.335-1.652a12.062 12.062 0 0 0 5.71 1.447h.006c6.585 0 11.946-5.336 11.949-11.896 0-3.176-1.24-6.165-3.495-8.411"/>' +
      '</svg>' +
      '<span>Chat on WhatsApp</span>'

    a.addEventListener('click', function () {
      try {
        if (cfg.trackClicks === false) return
        var endpoint = (cfg.clickEndpoint || '/api/wa/click')
        var payload = JSON.stringify({
          timestamp: new Date().toISOString(),
          pageUrl: location.href,
          messageTemplate: cfg.defaultMessage || '',
          userAgent: navigator.userAgent || '',
        })
        if (navigator.sendBeacon) {
          navigator.sendBeacon(endpoint, new Blob([payload], { type: 'application/json' }))
        } else if (fetch) {
          fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: payload, keepalive: true })
            .catch(function () {})
        }
      } catch (e) {
        // Tracking is best-effort. Never block the click.
      }
    })

    document.body.appendChild(a)
  }

  function init() {
    var cfg = readConfig()
    if (!cfg) return
    if (!shouldRender(cfg, location.pathname)) return
    injectStyle(cfg.position || 'bottom-right')
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () { renderButton(cfg) }, { once: true })
    } else {
      renderButton(cfg)
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true })
  } else {
    init()
  }
})()
