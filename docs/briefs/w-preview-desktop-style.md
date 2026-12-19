ROLE: WORKER

# Brief: concept previews in the desktop hero style (4qj)

Branch: claude/keen-hawking-l3f8cw (in-session worker: do not commit,
stash or push). Report to the lead in this session. Coded flow:
`visual-flow make <order> concept-preview` (the 4qf step).
Time limit: 60 minutes.

## Why

LEDGER 4qj: the owner showed five sample previews and said "The concepts
preview should be in similar style". So the client can picture the site
at a glance, each preview is now the landing page's first screen as a
desktop shot, not the whole page as a tall strip.

The style of the samples, in words (the samples themselves are not
given to you and must not be copied into the repo):

- Landscape 16:9. The page sits inside a browser window (traffic-light
  dots, address bar reading mubinflow.ae) or on a desktop monitor on a
  calm desk, on a quiet ground.
- Header: the wordmark at the left, five or six short menu items, one
  or two buttons at the right.
- Hero at the left: a small label pill, a large two- or three-line
  headline, one lead sentence, a filled main button and an outlined
  second button, one short proof line under them.
- At the right: one large rendered 3D centrepiece that stands for the
  concept's idea (glass, stone, metal, soft clay, light trails, as the
  concept's mood calls for), with two to four floating glass data cards
  around it, joined to it by thin lines.
- Studio light, depth, soft glow in the concept's accent colour.

## Decisions (made; do not reopen)

1. `tools/lib/preview-image.mjs`: `RATIO = '16:9'`; size stays `2K`.
   Fix the comment above it.
2. `tools/lib/preview-prompt.mjs` RULES: replace the full-page rule
   with the first-screen rule above (header and hero only; no later
   section, no footer). Keep every other rule (English only, palette
   hexes, wordmark placed as supplied, signed facts, the limit). The
   app screen reference is shown inside the scene: on one floating card
   or as a screen panel beside the centrepiece, placed as supplied.
   The headline is the concept's English headline word for word. The
   main button, menu items, label pill, proof line and card labels use
   only what the signed facts give (product names, Live / Coming soon,
   the contact page); never a figure or status the facts do not give.
   Update the file's header comment.
3. New gate in `promptFaults`: a compliance or certification claim is a
   fault, before any image call. Match, case-insensitive, as words:
   compliant, compliance, certified, certification, certificate,
   accredited, accreditation, ISO followed by digits, "approved by",
   "endorsed by", ministry, regulator, regulatory. Message names LEDGER
   4qj and says no claim of compliance, certification or regulator
   acceptance appears anywhere. Do not block "Approved." alone (one
   concept's headline is "Approved.").
4. `conceptText` (what the judge is told): the image shows the first
   screen only, header above hero, in a browser window or on a monitor
   at 16:9; the concept's later sections are not in it and their
   absence is not a fault. Keep the palette, hero, look and feel and
   English-only lines. In
   `packages/marketing/src/marketing/services/floor-match.ts` keep the
   four keys; change only the wording so "order" means the header
   above the hero and the parts of the hero in the concept's order.
5. `skills/generation-specialist/templates/concept-preview.md`, the
   example `examples/zahra-concept-preview.md` and any SKILL.md line
   that says "full landing page" or 9:16 for previews: say first screen,
   desktop shot, 16:9, as above. Keep pack lines at 80 characters.
6. Tests (titles start with `4qj:`), in tools/concept-preview.test.mjs
   or its flow test: the ratio sent to fal is 16:9; the writer task asks
   for the first screen in a browser window or monitor and a 3D
   centrepiece and no longer asks for the footer; each claim word above
   is a fault; "Approved." is not; a good prompt still has no fault.
   Update existing tests that expected 9:16 or the full page.
7. `org/ledger-map/4lc-4mx.json` row 4qj: grade "enforced", evidence
   the test file(s) and the two lib files, `why` in place of `fix`
   (match the other enforced rows' shape). Remove the 4qj entry from
   `org/ledger-debt.json`. Write JSON with python json.dump(indent=1,
   ensure_ascii=False) and a trailing newline.

## Out of scope

The fal call, the price rows, preview-run's rounds, `go`, the concept
step, any other step. No paid call of any kind.

## Checks (all must pass; paste the summary lines)

- `node --test tools/*.test.mjs`
- `node tools/check-lines.mjs`
- `node tools/validate-pack.mjs skills/generation-specialist`
- `npm run gen:chk && npm run gen:chkf && npm run gen:chka` (if these
  scripts exist; skip silently those that do not)
- `pnpm --filter ./packages/marketing exec vitest run floor-match`
  (or the marketing package's vitest on that file)
- `node --test tools/ledger-map.test.mjs tools/rules-u*.test.mjs`

## Report

Files changed, the check summary lines, and anything in the brief that
was wrong or impossible. Stop rather than guess.
