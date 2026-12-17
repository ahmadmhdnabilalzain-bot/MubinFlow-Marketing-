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
