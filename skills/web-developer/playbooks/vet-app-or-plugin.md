# Playbook: vet an app or plugin

Verified: 2026-12-06

**Trigger**: anyone proposes installing a WordPress plugin, a Shopify
app, a tag-manager template or a third-party script.
**Inputs**: the need (one sentence), the platform, the candidate.
**Output**: a vetting note (accept, reject, or accept with limits)
kept in the change log.

## Steps

1. **State the job and the alternative.** Can theme settings, a few
   lines in a child theme or the platform's own feature do it? Done
   when you have written why not. Each add-on costs weight, update work
   and attack surface. [judgment]
2. **Check source and health.**
   - WordPress: the plugin directory shows active installs as ranges,
     the "tested with" version, ratings and the author. [S78] The
     directory's rules require GPL-compatible code, no tracking without
     consent, no obfuscated code, no remote executable code from other
     servers and no trialware. [S150] Reject when "tested with" lags the
     current WordPress by more than two majors or the last update is over
     a year old. [judgment]
   - Shopify: the Built for Shopify badge shows the app met criteria on
     safety, performance, ease of use and usefulness, reviewed
     yearly. [S84] Read reviews from stores in the UAE for support
     response and Arabic.
3. **Check data.** What personal data does it collect, where is it
   sent, can it be switched off? Ask the compliance owner via the
   account-manager before installing anything that tracks visitors.
4. **Check weight and conflicts.** On staging, measure the page before
   and after against the [budget](../frameworks/performance-budget.md);
   done when the added JavaScript and requests are known. Reject if a
   single feature adds over 50 KB of script to every page. [judgment]
5. **Check HPOS or platform compatibility** for shops: WooCommerce
   extensions must declare high-performance order storage support. [S32]
6. **Check cost**: licence, yearly renewal, per-transaction fees. Tell
   the operations-manager the total in AED per year.
7. **Test on staging** with the tracking test and the form test.
8. **Decide and record**: owner, version, date, rollback (how to
   remove cleanly: deactivate, delete, clear the database tables or theme
   code it left).

## Hard stops

Decline and escalate to the operations-manager when the add-on:
- requires admin credentials to be sent to a vendor;
- is "nulled" or from a site other than the official directory or the
  vendor;
- loads script from an unknown domain with no integrity option;
- asks to edit core files.

## Third-party scripts

Keep a register: URL, purpose, owner, date, consent category. A
fixed-URL library can carry an `integrity` hash and `crossorigin`; the
browser blocks a changed file. Tag-manager and pixel scripts change
by design, so they cannot. [S127]

## Failure modes

- A free plugin that is the front for a paid upsell and a tracker.
- Two plugins doing one job (two SEO plugins writing the same tags).
- Abandoned plugins left installed but deactivated: remove them.

## Choosing

- **Add-on, theme setting, or custom code**: a theme or platform
  setting first; a few lines of child-theme code when the need is
  display only; an add-on only for payments, shipping, forms, search
  and other jobs that need updates and support.
- **Free, or paid with support**: paid with support for anything on the
  checkout or booking path; free only when the directory shows recent
  updates, a tested-with version near the current core and no upsell
  tracking.
- **Accept, accept with limits, or reject**: accept with limits when
  the feature is needed and the weight can be capped (load on idle, not
  on cart); reject at any hard stop.
- **Does not fit**: a tag-manager template for a pixel with no consent
  category; fix consent first.
- **Trap**: two plugins that do one job. Pick one, remove the other
  and its tables.
