# Security

If you discover a vulnerability, please email **rishabhsethiya@users.noreply.github.com**
rather than opening a public issue. We will respond within 72 hours.

## Scope

This plugin's trust boundary is the visitor's browser (the published-page asset)
and the InstaStatic CMS sandbox (the server entrypoint). The script only opens
`https://wa.me/<number>` links and POSTs anonymized click events to the plugin's
own endpoint. The settings UI accepts a phone number and a default message — no
input is forwarded to third parties.

## Reporting

For sensitive disclosures, please use the email above rather than GitHub Issues.
