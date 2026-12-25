# Questions (F4, engineering), part 2: web-developer

Continues f4-questions.md. Q23 to Q30 are selection questions: given a
brief, name the approach and say why the near ones do not fit.
Files are under skills/web-developer/library/f4/ unless stated.

### Q23
Level: expert (selection). A consultancy wants a ten-page bilingual
information site. The marketing manager edits copy monthly; no developer
is on retainer. Next.js, Astro or the platform already in use?

Expected: Stay on the platform or builder (WordPress). The hand-over
  test decides: the editor must edit and deploy in a year. Next.js adds
  caching rules and a toolchain nobody maintains; Astro is a good build
  but needs a Git-based editor she cannot use.

File: astro-and-svelte.md


### Q24
Level: expert (selection). A watch brand with a development team wants
a 3D configurator, editorial pages and a very high-traffic launch on
Shopify. Theme or Hydrogen?

Expected: Hydrogen or another headless front end, because a named
  requirement (configurator, traffic, one front end) exceeds what a
  theme can express and a team exists. Cost: lose the theme editor, app
  blocks and checkout hooks, and own cache rules per query.

File: shopify-liquid-hydrogen.md


### Q25
Level: expert (selection). A clinic landing page posts leads to a slow
CRM and visitors submit twice. Direct call, store then queue, or a
no-code connector?

Expected: Store first, reply, then push from a queue. Direct call makes
  the visitor wait and duplicates; a connector has no once-only
  guarantee; the data has legal weight.

File: api-and-webhooks.md


### Q26
Level: expert (selection). A dhow-cruise booking site guests use once
or twice a year needs sign-in to view bookings. Password, platform
login, UAE PASS or something else?

Expected: Email one-time code, rate limited, with a passkey offered
  later. A password adds storage and reset risk for rare users; UAE
  PASS suits services needing verified identity, needs onboarding and
  is wrong for a booking.

File: auth.md


### Q27
Level: expert (selection). A clinic has 15 stable patient questions and
no one to review chat logs. AI assistant or FAQ page?

Expected: FAQ page plus search. An assistant needs weekly log review, a
  person handoff and a spend cap; a wrong answer about preparation is
  costly. No AI is a valid answer.

File: ai-features.md


### Q28
Level: expert (selection). A shop sends order confirmations from code
in Arabic and English. MJML, a drag-and-drop editor or plain text?

Expected: MJML (or React Email if the code is React) in the repository,
  mirrored Arabic with `dir="rtl"`, a plain-text part. A drag-and-drop
  tool fits a weekly marketing editor, not code-sent mail; plain text
  is a fair choice for simple confirmations.

File: email-templates.md


### Q29
Level: expert (selection). Three clients ask for "an app": a company site,
a table menu used on every visit, and boat staff with weak signal. Which
gets what?

Expected: Company site: no service worker. Menu: manifest plus a worker
  with stale-while-revalidate for the menu, network first for pages.
  Staff: offline shell, queued check-ins and sync. Prices, cart and
  payment stay network only.

File: pwa-and-offline.md


### Q30
Level: expert (selection). Bookings with deposits and phone numbers, a
two-person team. Spreadsheet, edge SQLite, or managed Postgres?

Expected: Managed Postgres with row-level security and transactions
  for seats. A spreadsheet has no transactions and weak limits; D1 fits
  read-heavy small data and has size limits (10 GB paid, 500 MB free).

File: serverless-and-databases.md


### Q31
Level: expert. State the OWASP minimum Argon2id setting and the NIST
single-factor length rules.

Expected: 19 MiB memory, 2 iterations, 1 parallelism. NIST: at least 15
  characters when single factor, shorter allowed with a second factor
  (OWASP says 8), and allow at least 64; no composition rules.

File: auth.md


### Q32
Level: expert. Which Supabase key bypasses row-level security, and what
test belongs in CI?

Expected: The `service_role` key; keep it server-side. Test as an
  anonymous caller and as user B reading user A's rows.

File: serverless-and-databases.md


### Q33
Level: expert. What does Google ask of a sender above 5,000 messages a
day to Gmail, and what spam-rate ceiling?

Expected: SPF, DKIM and DMARC with the From domain aligned; one-click
  unsubscribe for marketing mail plus a visible link; keep the Postmaster
  spam rate below 0.3% (the pack uses 0.1% as the working ceiling).

File: email-templates.md


### Q34
Level: senior. On Cloudflare, what does the CDN not cache by default,
and why does that matter beside a service worker?

Expected: HTML and JSON are not cached by default (it caches by file
  extension). With a worker also caching, a page can go stale twice;
  write which layer owns freshness.

File: pwa-and-offline.md


### Q35
Level: senior. What is the Workers free-plan CPU limit per request, and
what does the page say a typical Worker uses?

Expected: 10 ms free; about 2.2 ms average (paid default 30 seconds, up
  to 5 minutes).

File: serverless-and-databases.md


### Q36
Level: senior. What does `scripts/webhook-check.mjs` check, and which
exit codes mean what?

Expected: HMAC-SHA256 over `timestamp.rawbody`, constant-time compare,
  replay window (default 300 s). Exit 0 valid, 1 invalid, 2 bad input.

File: api-and-webhooks.md
