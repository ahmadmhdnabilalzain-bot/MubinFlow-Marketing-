# Playbook: sign off a website launch

Verified: 2026-12-16

## Trigger

The web developer submits a finished site (not a single landing page)
with its `qa-report`; the step records of the website order are
complete; the client has not yet released it. You sign off first
(`website-launch`); the client's approval follows and is the release
(`LEDGER.md` 4a). The flow and the record are in
[website order](../../industry-playbooks/website-order.md). One landing
page uses the [landing-page checklist](../checklists/signoff-landing-page.md);
this file adds what a whole site needs.

## Inputs

The `website-brief`, `website-concept`, `website-concept-pictures`,
`website-copy`, `website-visuals`, `website-motion`, every
`website-build` round with its reviews, the
`qa-report`, the step records, the price paid and the cost to date, the
domain, hosting and tag lists, the old site's address list if one
exists.

## Steps

0. Pre-gate. No built site, no `qa-report` or no step records
   submitted: decline at once. A concept-stage order is not a launch;
   say which step is current and what is missing. If the step flow is
   not yet defined for the order, say so; do not invent it.
1. Read the record before the site. Every step has a producer, its
   reviewers' verdicts and a sign-off; no step is `held`; the rounds,
   time and cost sit beside the price paid. A missing record is a decline:
   what is not recorded cannot be seen or improved. Done when the
   [launch checklist](../checklists/signoff-website-launch.md) rows
   1 and 2 pass. A row nobody can look at yet is UNKNOWN, not ticked.
2. The language rule: the site is in the languages the client chose
   before work started, none added, none dropped (5bf). Arabic is Modern
   Standard Arabic unless the client asked for a dialect, and passed the
   machine Arabic check and the reader panel.
3. Old addresses. If the site replaces another, every old address maps
   to a new one, tested, with a permanent redirect (301 or 308), no
   chains, kept at least a year [S38603]. Done when a sample of the map
   was fetched and each reached its target in one step.
4. Staging is gone and the site can be found. No staging link, test
   content or `noindex` is left on the live pages; staging itself is
   closed. `robots.txt` is not the way to hide a page: a page to keep
   out carries `noindex` [S38604]. The sitemap lists every language
   edition; with more than one, each page names its alternates with
   `hreflang` including `x-default` [S38605].
5. Security basics. The certificate has a named owner and a renewal
   date. The HSTS header is on, starting with a short `max-age`;
   `preload` needs a year and the subdomains, and is hard to undo, so it
   is the client's decision, not a default [S38606] [judgment]. A
   content security policy goes first in report-only mode and is
   enforced only after the reports are clean [S38607].
6. Consent and data. A consent notice and a privacy link are present
   where the site sets tags or collects personal data; no tag fires
   before consent where consent is required. The words and the legal
   reading are `compliance`'s: you check the behaviour, you do not
   certify it (UAE data protection law [S6714]).
7. Forms and tags. Each form reaches the right inbox or CRM within a
   minute in each order language and shows a confirmation; each tracking
   event fires once with the right name, seen in the destination, in
   every edition.
8. Keep the way back. The previous version and the data are backed up;
   the rollback was rehearsed once; the domain, hosting, certificate and
   tag accounts are the client's, each with a second admin recorded. We
   never host or edit DNS: send the client the records, for a quiet hour
   with a lowered cache time [judgment].
9. First-week notes for the client, in the guide: what their own people
   look at (uptime, 404s and redirects, form deliveries, Search Console
   coverage). We keep no watch and hold no access. Field speed data does
   not exist at launch; write `held: no field data`, as the
   `quality-reviewer` does for field data.
10. Decide: accept, or decline with the failed rows by number, the owner
    of each fix and a resubmission date. Accepting is not release:
    the note says "ready for the client's approval". After delivery we
    do no fixes on their site; a new change is a new order.
11. Close the record: the launch step's own record (who, what, rounds,
    time, cost), the cost against the price paid, and the handover list of
    owners, with no passwords in it.

## Failure modes

- Signing off the build and skipping the record.
- A redirect map written, never fetched.
- `noindex` left from staging: the site never appears.
- Hiding a page with `robots.txt` alone.
- Calling the consent notice "compliant": say what was checked.
- Launching on a Friday afternoon when the client's people are away.

## Effort

Two to three hours for a site of ten pages in two languages with the
record in order; a day when a redirect map for an old site is large.
