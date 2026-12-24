# HTML email templates and deliverability

Verified: 2026-12-13 (MJML, Google sender, Gmail CSS pages read; MJML
compiled here).

Use when: a site sends order, booking or lead emails (service mail) and needs
the template built and tested. Newsletters and campaigns: Advice only: not a
service we sell; never offer them. Domain records
(see [domains and DNS](../../playbooks/domains-dns-hosting.md)).

Map: markup from "Build for the client you cannot see"; MJML from
"MJML"; rendering from "Test in clients"; delivery from "Authentication
and bulk rules"; the choice from "Choosing".

## Build for the client you cannot see

- Rule: email clients are not browsers. Use table layout, inline
  styles, a 600 px wide container and web-safe font stacks with a
  fallback; treat anything newer as an enhancement. [judgment]
- Check each feature against Can I email, which tabulates support for
  HTML and CSS across email clients, before using it. [S5459]
- Gmail supports a stated subset of CSS; read its page for the list of
  supported properties and selectors before relying on `<style>`.
  [S5458]
- Starting point: one column, 600 px max, 16 px body text, 44 px tall
  buttons built as table cells ("bulletproof" buttons), text colour
  and background colour set on both the cell and the text (dark mode
  inverts unset colours), every image with `alt` and a set `width`.
- Images off: many readers see no images first. The message must work
  as text: headline, offer and button as live text, not baked into a
  picture.
- Size: Gmail clips long messages. The usual figure is 102 KB of HTML;
  keep the HTML under about 80 KB for margin and measure it. Our judgement, not
  checked against Google. [judgment]
- Arabic: set `dir="rtl"` and `lang="ar"` on the container, align text right,
  mirror columns, and test Arabic in Outlook, which handles `dir` unevenly. Use
  a system Arabic font stack; web fonts do not load in most clients (see
  [bilingual and RTL pages](../../playbooks/bilingual-rtl-pages.md)).
- Trap: background images and video. Outlook for Windows renders with
  Word's engine and ignores many properties; use a solid colour
  fallback.
- Trap: a "view in browser" link as the only way to read the offer.

## MJML

- Rule: MJML is a markup language that compiles to the nested-table
  HTML clients need; tags such as `mj-section` and `mj-column` make a
  responsive layout without hand-writing the tables. [S5455]
- Starting point: set shared styles once in `mj-attributes`
  (`mj-all font-family`), set `mj-body width="600px"`, one
  `mj-section` per row, `mj-column` for each column, an `mj-button` for
  the call to action.
- Ran here (MJML 5.4.1): a one-section order email (logo, one line of
  text, one button) compiled to about 5.6 KB of HTML with 6 tables and
  5 Outlook conditional comments. A six-section newsletter will be
  several times that, so count the bytes against the clip limit.
- Trap: editing the compiled HTML by hand. Change the MJML and
  recompile; keep both in the repository.
- Trap: personalisation syntax. The email platform's merge tags
  (`{{ first_name }}`) must survive compilation; keep them in text
  nodes and test a send with real data and an empty-name case.
- Alternatives: React Email and Maizzle compile to the same kind of
  HTML; choose the one the team already knows.

## Test in clients

- Rule: preview in the clients the list uses: Gmail (web and app),
  Apple Mail, Outlook (Windows and mobile), and a dark mode of each.
  Read the list's open data first; in the Gulf, Gmail and Apple Mail
  usually dominate (check the client's own report). [judgment]
- Starting point: a paid preview service shows 50 or more clients
  (settled by the managing-director agent); the free route is real
  accounts in Gmail and Outlook plus Apple Mail on a phone and a laptop.
- Check: image-off view, dark mode, 320 px width, Arabic version,
  link targets (UTM and tracking), unsubscribe link, plain-text part.
- Always send a multipart message with a plain-text part; an HTML-only
  message scores worse with filters. [judgment]

## Authentication and bulk rules

- Rule: authenticate the sending domain. Google asks every sender to
  set up SPF or DKIM; senders above 5,000 messages a day to Gmail
  accounts need SPF, DKIM and DMARC, with the From domain aligned to
  the SPF or DKIM domain. [S5456]
- Marketing and subscribed messages from bulk senders must support
  one-click unsubscribe and show a clear unsubscribe link in the body.
  [S5456]
- Keep the spam rate reported in Postmaster Tools below 0.3%. [S5456]
  [S5457] Aim well under it; treat 0.1% as the working ceiling.
  [judgment]
- Starting point: send transactional mail (orders, bookings, resets)
  from a different subdomain than marketing mail, so a marketing
  complaint does not slow receipts. Start DMARC at `p=none` with
  reports, move to quarantine once reports are clean. [judgment]
- Trap: sending from the client's main domain through a new tool with
  no DKIM. The first campaign lands in spam and damages the domain.
- Trap: buying a list. Consent and the UAE rules for marketing messages apply;
  see the compliance pack and
  [consent and data layer](../../frameworks/consent-and-data-layer.md). Guidance
  for marketers, not legal advice; confirm with the regulator or counsel before
  acting.
- DNS records are added by the client or their administrator; the agency
  supplies type, host and value, checks the result and never edits DNS (see
  [domains and DNS](../../playbooks/domains-dns-hosting.md)).

## Choosing

- MJML: fits a brand template used across campaigns and
  transactional mail; fast, tested output. Misfit: a team that edits
  HTML in a visual builder only.
- The email platform's drag-and-drop editor: fits a marketing person
  who edits weekly. Misfit: a pixel-exact, Arabic-first layout.
- React Email or Maizzle: fits a codebase that already uses React or
  Tailwind and sends transactional mail from code.
- Plain text or near-plain HTML: fits order confirmations, booking
  reminders, replies from a person; often performs as well, with fewer
  rendering risks. Misfit: a product launch that needs visuals.
- Hand-written tables: fits a small fix to an old template. Misfit:
  anything new.

## Quality gate

Done when the sending domain has SPF, DKIM and DMARC aligned; the
template renders at 320 and 600 px in Gmail, Apple Mail and Outlook in
light and dark; images off still reads; the Arabic version is mirrored;
the HTML is under the size margin; a plain-text part and one-click
unsubscribe exist for marketing mail; and a test send passed a
spam-score check.
