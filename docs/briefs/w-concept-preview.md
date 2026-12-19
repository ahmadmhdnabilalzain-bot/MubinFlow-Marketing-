ROLE: WORKER

# w-concept-preview: every concept gets a judged visual preview (4qe)

Branch: none of your own. Work in the lead's tree on
`claude/keen-hawking-l3f8cw`; do not commit, stash or push. Report to
the lead as your final message. Time limit: 150 minutes. Make no paid
model call and spend nothing: every test uses fakes for the maker and
the judge. The lead runs the live scenario afterwards.

The coded flow this serves: `tools/visual-flow.mjs` (`next`, `make`,
`show`, `go`) for a website order, the step after `website-concept`.
Read first: tools/lib/brand-source.mjs (`afterCouncil`, `nextStep`),
tools/lib/make-concept-run.mjs and make-concept.mjs (how a step runs
its agent through the host, meters spend, revises and refuses),
tools/lib/concept-show.mjs, tools/lib/spend-rule.mjs,
tools/floor-gate.mjs and tools/lib/floor-run.mjs (the page judge),
tools/capture.mjs, org/step-record.json, org/artifacts.json, the
contract package for record shapes, and LEDGER 4ld, 4mg, 4mq, 4nt, 4qe.

## Owner rule (4qe)

"The concepts should have a visual representation." Every concept the
website-concept step files gets a coded preview page, captured on
desktop and phone and judged against the reference list before anyone
sees it. On our own site the owner picks from the previews; for a
client job the creative director's seat judges them. No preview, no
owner-go.

## Decisions (made; do not reopen)

1. A new step and artifact `concept-preview`, recorded on the order like
   the other steps. It sits after `website-concept` and before
   `owner-go` (our own site, `job: 'agency-only'`) and before
   `website-concept-pictures` (client jobs). Add it to
   org/step-record.json, org/artifacts.json, the contract and anything
   else that lists steps (flow map included; regenerate it).
   `next` returns `concept-preview` once the concept is recorded and
   approved and no concept-preview record stands; `owner-go` only after.
2. `make <order> concept-preview --job-number <n>` runs, for each of
   the five kept concepts of the filed website-concept document, the
   agent the flow already uses to build website pages (find it in
   flow-map-spec / artifacts; use its seat and model as configured, do
   not hard-code a model). Its task: one self-contained static page per
   concept under the order's docs folder,
   `docs/concept-preview/<concept id>/index.html` with its own CSS, that
   renders the concept's header, hero and the next two sections in the
   page order, with the concept's own colours, type families and scale,
   page language (the language the concept leads with) and RTL where it
   leads with Arabic, the supplied screen files it names (copied in,
   unaltered, tagged as the concept says), product names, statuses and
   actions exactly as the document gives them, and a still of its key
   move (no motion needed; reduced-motion look). Where the concept needs
   a made picture (the Marketing card), a designed typographic panel in
   the concept's colours, labelled as a stand-in; never a stock or
   generated image. The maker gets the whole concept, the signed facts
   the concept step gives its maker (reuse that shared material), and
   the floor guidelines.
3. Before judging, each page meets code gates (fail: one revision with
   the faults, as the concept step does):
   - every colour in its CSS is one of the concept's palette colours;
   - every font family it sets loads (check `document.fonts` in the
     browser; a default or fallback face is a fault);
   - the signed-fact gates of the concept step on the page's visible
     text (reuse `docProblems`/concept-signed and the upload facts; no
     copies), and no word "AI" on the page (4kl);
   - the supplied screens it shows exist in the uploads and are
     byte-identical.
4. Then capture desktop and phone (tools/capture.mjs, local, the page
   served on this machine) and judge with the floor gate, `--kind
   page`, as tools/floor-gate.mjs does today (same functions, no
   copies). A fail goes back to the maker once with the whole verdict;
   a second fail holds that concept with its reasons (4mq: a fault costs
   that concept's call, never the run). The other concepts carry on.
5. The record holds, per concept: page path, capture paths (desktop,
   phone), verdict path, passed or held with reasons, cost. Spend is
   metered through the usage gateway under the order's spend rule
   (`limitsOf`). Rival captures are never written into the repository.
6. `show` lists, per concept, the headline and the desktop and phone
   capture paths of passed previews only, then the held concepts with
   their reasons in plain words. A held concept's capture is never
   listed (4nt). `go` refuses on our own site while no concept-preview
   record stands, and accepts only a concept whose preview passed.
7. Tests (offline, fakes for the maker and the judge, real capture of
   a tiny fixture page if the browser is available, else a fake
   capture behind the same function): next/owner-go order; a page with
   an off-palette colour, a missing font, an "AI" word or an altered
   screen is faulted; a floor fail revises once then holds; show lists
   passed only; go refuses an unpassed concept. Name 4qe in the test
   titles. Update org/ledger-map row 4qe to grade enforced with the
   evidence files, and remove the 4qe entry from org/ledger-debt.json.

## Done when

`node --test tools/*.test.mjs` all pass (paste counts),
`node tools/check-lines.mjs` passes, `npm run gen:chk` and
`npm run gen:chkf` pass, and any package tests you touched pass (paste
the command and counts). Lines at most 80 characters, files about 300
lines, functions about 30 lines, British spelling. No GSAP.

## Report

Files changed; which agent and seat build the pages and how you found
it; how fonts are loaded and checked; the exact command the lead runs
for the live scenario; any decision above that proved impossible, and
what you did instead (stop and report rather than guess on anything
that changes what the owner sees).
