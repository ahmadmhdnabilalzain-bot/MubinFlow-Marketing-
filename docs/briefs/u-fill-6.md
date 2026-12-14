ROLE: WORKER

# Brief: fill craft gaps, sixth wave (units M1 to M16; 4gt-4gx)

Your kickoff message names your unit. Lead:
`session_01CnH9wt6XhAcUhHV3HNiWX3`. Branch `claude/u-fill-<m..>`
from `origin/claude/adoring-franklin-htqrwx`. Time limit 210 minutes.

Follow `docs/briefs/u-fill-m3.md` exactly for everything except the
unit list: its sections "Why", "Done when" (rule 6 places files in
`library/<unit>/` with `index.md`), "Rules", "Scope", "Checks" and
"Report" apply to you word for word, and so do the notes in
`docs/briefs/u-fill-5.md` (UAE only, "## Choosing", 8 selection
questions, shared packs, the 250-line cap, no people in the loop, law
as practice, no `package-lock.json`, no `npm run gen`).

Many earlier units filled these packs. Before writing a topic, open
the file the map names and every file in the pack's `library/`
groups, and confirm the topic is still thin. Write only what is
still missing; link what is held.

## Units

- M1 (S10000+): `arabic-editor-2.md` units A2, A3 and A4, in the
  order that map gives. Pack: arabic-editor.
- M2 (S10100+): `crm-email-specialist-2.md` unit E3. Pack:
  crm-email-specialist. Also the UAE sweep below for this pack
  (for example `frameworks/platform-braze-moengage.md` names foreign
  data-centre regions as markets).
- M3 (S10200+): `seo-specialist-2.md` unit S3. Pack: seo-specialist.
  Also the UAE sweep (the SKILL.md scope line names another Gulf
  country's folder; `frameworks/zero-click-ai.md` quotes foreign
  click shares).
- M4 (S10300+): `m1-summary.md` unit M1-14, open-source tool depth.
  Packs: managing-director, project-manager, operations-manager, in
  a `library/m4/` group per pack. Lead's choice of candidates, each
  read at its own licence page today: task and project (OpenProject,
  Plane, Taiga), accounting and ERP (ERPNext, Odoo Community), CRM
  (EspoCRM, SuiteCRM, Twenty), workflow automation (Activepieces,
  n8n: say plainly whether its licence is open source), e-signature
  (DocuSeal, Documenso), time tracking (Kimai), backup (restic,
  BorgBackup), status and uptime (Uptime Kuma, Gatus). For each:
  licence and what it allows a paid agency to do, self-host needs,
  Arabic and right-to-left support as tested or as documented, the
  settings that matter, data location, and a "## Choosing" between
  the candidates. Install and run what you can here (Docker has no
  daemon; use the native package or the binary) and say what ran.
  Nothing is adopted: the file says the choice is made per agency
  need, and any hosting cost needs the owner.
- M5 (S10400+): costing-analyst, every topic its map marks THIN or
  MISSING (estimate classes, ranges and Monte Carlo, calibration,
  parametric and analogy estimates, learning curves, contingency,
  AI and generation pricing mechanics, hosting costs, and the rest).
  Vendor prices are read on the day and dated; no foreign rates.
- M6 (S10500+): social-media-manager, every topic its map marks THIN
  or MISSING. Plus the UAE sweep for the pack.
- M7 (S10600+): graphic-designer and business-kit-designer, every
  topic their maps mark THIN or MISSING. Plus the UAE sweep.
- M8 (S10700+): colourist, every topic its map still marks THIN or
  MISSING after unit H3 (topics T58 to T61 belong to film-editor
  work already merged; confirm, do not repeat).
- M9 (S10800+): compositor and generation-specialist, every topic
  their maps mark THIN or MISSING. Plus the UAE sweep.
- M10 (S10900+): film-producer and film-editor, every topic their
  maps mark THIN or MISSING. UAE crew and kit rates only from a UAE
  source read today, else method and [judgment].
- M11 (S11000+): community-manager and account-manager, every topic
  their maps mark THIN or MISSING.
- M13 (S11200+): web-developer, every topic its map still marks thin
  after units W1 to W4, F4 and J10. Read `library/` first; most of
  the map's "thin" lines may be held now: mark those HELD with the
  file. Motion uses Motion and Lenis (MIT), never GSAP (LEDGER 4dx).
- M14 (S11300+): cro-specialist, marketing-strategist and
  performance-lead, every topic their maps still mark THIN or
  MISSING. Plus the UAE sweep (marketing-strategist has about 12
  files naming foreign markets).
- M15 (S11400+): logo-designer and creative-director, every topic
  their maps still mark THIN or MISSING after J1, J6, J7 and J9.
- M16 (S11500+): the UAE sweep alone, for packs no other unit owns
  now: ai-search (`frameworks/ai-agent-readiness.md`,
  `third-party-citations.md`, `evidence-table.md`, `measurement.md`,
  `playbooks/audit.md`), design-foundations, uae-market,
  out-of-home, taste (`library/profiles/`, `library/logos/`) and
  copywriter. No new topics.

- M17 (S11600+): `ppc-specialist-2.md` unit P3 (the three topics
  still THIN after L2). Pack: ppc-specialist. Plus the UAE sweep.
- M18 (S11700+): the UAE sweep alone for trend-analyst (for example
  `playbooks/read-ad-library.md`, `frameworks/rights-in-trends.md`,
  `sources.md`). A line telling the agent to decline a foreign
  comparison is a correct decline: keep it. No new topics.
- M19: sound-designer holds two audio-description pages,
  `library/hearing-accessibility/audio-description.md` and
  `library/sound-craft/audio-description.md`. Merge them into the
  first: keep every distinct fact, run note, source and example once;
  delete the second; repoint every link, eval `File:` line and
  landed test; update the craft map line. No new sources.

There is no M12.

## The UAE sweep

Grep the pack for other countries, cities, regulators, currencies and
market figures (for example: United States, US, UK, Britain, Europe,
EU, Saudi, KSA, Qatar, Kuwait, Egypt, India, USD, GBP, EUR, FTC,
GDPR, Ofcom, ASA). For each hit: remove a foreign market figure, law,
price or practice, or replace it with the UAE fact from a UAE source
read today; where none exists, teach the method, tag [judgment] and
tell the agent to get the UAE fact on the day. Keep technical
standards (EBU R128, ITU, W3C, codecs, platform delivery specs),
residents' nationalities in a UAE audience, and design subjects.
Report each hit and what you did.

## Lessons from the fifth wave

- `tools/web.mjs` does not start here (a private package is missing)
  and the Firecrawl search may be out of credits: read pages with
  `curl` and a text strip, and say so in the report.
- Your landed test checks only your own work: your own source id
  block (stop the slice at the next id outside your range), "your
  Router item exists", and `trimEnd().split('\n').length <= 250`.
  Never assert that your item is the last one or that a source block
  runs to the end of the file. If an existing landed test breaks
  because of that kind of assertion, narrow it the same way and say
  so in the report.
- Append your sources at the end of `sources.md` in your own range.
- You own the craft maps of your packs in this wave: update each
  topic line you fill (HELD, with the file) and the map's header
  counts (Topics, Held, Thin, Missing) so they match the lines.
