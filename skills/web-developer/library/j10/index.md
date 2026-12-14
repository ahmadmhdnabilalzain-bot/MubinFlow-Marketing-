# Web quality depth index (unit J10)

Verified: 2026-12-14

Read this first for hardening, caching, assistive-tech tests, secrets
or an award entry. Start with the playbook, then open the file you
need. Each file ends with a "Choosing" part: which brief the option
fits, which it does not and why. The script
`../../scripts/csp-check.mjs` checks one policy value.

## The job, brief to hand-in

- [Web quality, brief to hand-in](web-quality-to-handoff.md): read
  first; steps, quality gate and engineering note.

## Topics

- [csp-and-hardening](csp-and-hardening.md): read for CSP, nonces,
  report-only, SRI, Permissions-Policy, dependency audit.
- [edge-caching](edge-caching.md): read for Cache-Control, Cloudflare
  defaults and rules, stale content, purging.
- [screen-reader-tests](screen-reader-tests.md): read for NVDA and
  VoiceOver scripts, Arabic pages, tree print.
- [secrets-and-config](secrets-and-config.md): read for
  env files, secret stores, Docker build secrets, leaks.
- [award-jury-model](award-jury-model.md): read for gallery criteria,
  entry pack, jury self-review.

## Worked examples (fictional)

- [souq-launch-hardening](souq-launch-hardening.md): shop launch with a
  CSP, cache rules, a key fix and a screen-reader pass.
- [nakheel-gallery-entry](nakheel-gallery-entry.md): effects-rich site
  scored and fixed before a gallery entry.
