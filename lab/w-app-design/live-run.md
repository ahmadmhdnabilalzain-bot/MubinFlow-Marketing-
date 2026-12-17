# Live run, 17 Dec 2026 (for lead review; nothing here is a claim of "beat")

Real tool: apps/web under `next dev` on demo run folders from
lab/w-app-visual-2/make-runs.sh (made-up bakery), development sign-in.
Pictures: lab/w-app-design/shoot.mjs, 9 screens x en/ar x light/dark x
390, 360, 1440 = 108, all HTTP 200, no signed-out page: after/ (ours).
References: 9 (Linear, Stripe, Notion, Vercel, Mercury, Arc, Framer from
public pages with tools/capture.mjs; Feedbird plan builder and
99dollarsocial plan card from w-app-visual-2). Raycast: capture timed
out twice (120 s), NOT SEEN. Stripe's dashboard demo page refused
(left the site), so stripe.com/billing and /payments stand in.
Hashes: refs.sha256 (335), side-by-side.sha256 (9 sheets); pushed to the
private references repo (f2888a0, 1210abf). No picture committed.
Imagery: 3 pictures, Nano Banana 3, metered (INT-app-art): USD ~0.11.
Floor (tools/floor-all.mjs, kind app-screen, Opus seat, 9 references,
seed 7), verdicts in floor/: home 390 6.17, home 1440 5.67, plan 390
5.33, figures 1440 5.5 overall; every run FAIL: aesthetics 5 to 6.25
against best 8.5 to 8.75, originality 3 to 4 against 8, 9 criteria
short each time; 31 live gaps (motion, interaction, speed, phone were
not recorded for ours or for the references). Judging spend about
USD 11.0 of 15 (four runs); the other screens were NOT judged.
Reading by eye of side-by-side/*.jpg: ours is tidier and more finished
than before, in the same class for craft as the references' first
screens, but plainer in scale and imagery. Not claimed beaten (4ns).
Checks seen: tsc (apps/web, contract); vitest apps/web without e2e 335
pass, 1 fail (visual-evidence "reads the file again": fails the same on
the untouched branch); contract 3668 pass; tools tests: all pass except
rules-u06 "4ei look" (see below); check-lines ok.
Planted faults (seen failing, removed, seen passing): help widget fixed
at the bottom; a hex colour in a client component; money keeps ".00";
a font file missing; app group judging no app-screen (contract).

## Rework 2 (lead correction: fixed brand, client-zero direction)
Palette is now only palette.css (Ink, Ink 2, Paper, Text 2, Text 3,
On-ink 2, Mark) plus color-mix tints; no teal. Header carries the client
wordmark files (ink/paper), favicon and app icon are the client's.
direction.md quotes the signed client-zero brand-guidelines and
creative-direction. Pictures regenerated in the palette (3, ~USD 0.07).
All 108 screens re-shot (after/), side-by-sides re-made and re-pushed.
Floor, home 390 only (budget): FAIL 5.67 overall (aesthetics 5.75
against 9.5 best, usability 5.5 against 9, originality 4 against 9); the
first teal build scored 6.17 on the same screen. Verdict:
floor/home-en-light-phone.json; the earlier four are in floor/v1-teal/.
Judging total about USD 13.8 of 15; plan 390 NOT re-judged (a run costs
about 2.7). Planted faults for the two new tests (app-brand.test.ts):
teal literal in a client component, teal accent token in globals.css,
header without the paper wordmark: each failed, removed, passed.

## Round 3 (lead: aim at originality, aesthetics, usability; home 390)
Signature idea: the client's next piece stands on a ledge of Mark light
(hero), with a short Mark rule under every page title; the four doors
became one dark ledger strip (fewer, larger elements); hero title 60 px
on a phone, one 56 px primary action, the waiting count 72 px.
Floor, home 390, same 9 references: iteration 1 (hero + ledge) 6.00;
iteration 2 (ledger strip, seed 11) 5.83; before 5.67 (teal build 6.17).
Verdicts: floor/home-en-light-phone.json (latest), v2-home-iter1.json.
Still under 7 after two honest iterations: stopped as told. Originality
stays 4 against 8 to 9, aesthetics 5.75 to 6 against 8.5 to 9.5, whatever
the layout. Judging total about USD 19.3 of 25.
What blocks: (a) the judge compares one tall phone screenshot of a
signed-in app screen with the references' marketing pages (big hero
pictures, product renders); an honest app screen has smaller type and
less imagery by nature; (b) 31 live gaps (motion, interaction, speed,
phone) are unfilled: tools/capture.mjs and visual-probe cannot sign in,
so ours has no recording or probe; I did not invent figures; (c) scores
move +-0.3 between seeds, so single runs cannot show small gains.

## Round 4 (lead: like-for-like references, signed-in capture, medians)
(a) Product UI of the references, from their own public pages (no
sign-in, no bot-check workaround; lab/w-app-design/capture-ui.mjs, chosen
by eye, register-ui.mjs): Linear, Stripe, Notion, Vercel (templates
showcase), Mercury, Feedbird (plan builder), 6 of 9. NOT SEEN as product
UI: Arc (black video frames), Framer (one still under a consent banner),
99dollarsocial (shows the posts it makes, not a UI). Held by sha256 in
ui-pick.sha256, pushed private. The group `appui` judges kind
app-screen with an app-screen brief (APP_BRIEF in floor-all-judge.ts);
the round-2 marketing-page group `app` is superseded (kinds empty,
entries kept with `superseded`), its verdicts kept in floor/v3-*.
Refusal: productUiProblems() makes floor-all refuse any app-screen
reference without product-UI evidence; planted (appui-linear marked
productUi false) it refused; tests in tools/visual-floor.test.mjs.
(b) Signed-in capture: `--demo-signin <person>` on capture.mjs and
visual-probe.mjs, local only (host localhost/127.0.0.1, needs --local),
seeds the cookies of a throw-away browser into the locked one (the
locked browser never submits a form); refused for any remote address
(web-capture tests, tools/demo-signin.test.mjs; planted fault seen).
Live files: live/{home,plan,figures}-{capture,probe} (recordings stay
untracked). The probe found and I fixed: two 44 px targets per phone
page, a help panel that was laid out while closed, no hover answer on
the first action, no action on the plan page (a real "Go to payment"
link was added for an unpaid order).
(c) --runs 3 with the median run kept (floor-median.mjs, tested).
Floor, medians of 3 runs, live evidence on (before the probe fixes):
home 390 5.33, plan 390 4.50, figures 1440 4.78 (interaction 3).
After the fixes (floor/*.json, runs in *.runs.json):
home 390 5.67 (runs 6.00 5.67 5.67), plan 390 5.44, figures 1440 5.00;
interaction 3 to 7 on all three; aesthetics 4.4 to 5.4 against 8;
usability 5.75 to 6.25 against 8.7; originality 4 to 5 against 7.
All FAIL. Judging total about USD 39.4 of 40: nothing left to judge with.

## Round 5 (bigger design step, inside the fixed brand)
Built: one hero visual per screen, ours and in palette (ribbon, glass,
ledger, columns, orbit; tools/app-art.mjs --ui, 6 pictures, ~USD 0.2
all told) in a new ScreenHero (display title 52 to 72 px, picture
bleeding in from the end side, ledge of Mark light); plan: OrderViz, a
bar cut by the real lines of the order with shares and a timeline of the
order's real state (tests: shares add up, zero lines dropped, steps by
state; planted fault seen); figures: band-and-area chart with a draw-in
and a dot at the latest reading, a 0.9 to 1.05 axis so the path reads,
first four posts then a fold; motion: cross-document view transition
(280 ms fade and lift), bars and lines draw, all off for reduced motion.
No new chart vendor (recharts, already in use; no dependency added).
app-brand.test.ts stays green (palette lint over every client file).
Before/after (en, light): before-r5/ (commit 348e969b) and after/ for
home, plan-full, figures, phone and desktop; the rest of after/ is re-shot
for the changed screens.
Judged (budget USD 15; used 2.57): home 390, 3 runs, live evidence on:
5.67 (runs 5.67, 5.67, 5.89), same median as round 4 (5.67): aesthetics
5.2 vs 8, usability 6.5 vs 8.7, originality 5 vs 8; imagery 5, layout 5,
type 6. Rule was: only if home rises by 1.0 or more judge plan and
figures. It did not, so plan and figures were NOT judged.

## Round 5b (lead review by eye: defects and ink surfaces)
Defects fixed, each with a test and a planted fault seen failing:
(1) post card lead figure vs compare line: both now come from the
reading the judgement was made on (leadMark in client/figures.ts;
tests/figures-posts.test.ts over the demo records). The demo data made
a judgement for a post whose 72 h reading was not yet due (post 1); it
now has none (scripts/figures-data.ts), as real data would.
(2) client copy: `Do not copy ...` internal notes are dropped and an
"@" before a replaced rival name is removed (scrubForClient; client.test
.ts, e2e figures updated to assert no "@" and no "Do not copy").
Design: target cards on ink with the path as a pale band, the actual and
the latest dot in Mark; the attention list is a timeline (rail, dots,
dates), post tiles one display-size figure plus three small.
Judged (--runs 3, live evidence, seed 61): figures 1440 median 6.22
(5.89, 6.22, 6.22), up from 5.00 (+1.2): aesthetics 5.8 vs 8.0,
usability 6.5 vs 8.3, originality 6 vs 8. plan 390 median 5.44
(5.22, 5.44, 5.56), unchanged from 5.44. Home 390 5.67. All fail.
Spend this round: USD 2.57 + 6.24 = 8.81 of 15.

## Round 5c (plan strip, home sparks)
Plan: the lead price at display size (60 to 72 px), the receipt behind a
fold under the order chart, the three tiers as one comparison strip
(scroll-snap on a phone, three columns on desktop) each with a short
tick list and its receipt folded, the held tier on ink. Home: the
set-up row got six pips, the figures row a spark line per target made
of the real daily readings (spark.tsx; tests incl. planted fault).
Judged (--runs 3, live evidence, seed 71): plan 390 median 5.33
(5.33, 5.44, 5.11; was 5.44), home 390 median 5.78 (5.78, 5.89, 5.78;
was 5.67). Neither clears +1.0; both fail. Spend 6.06; round 5 total
about 14.87 of 15: the budget is used.
