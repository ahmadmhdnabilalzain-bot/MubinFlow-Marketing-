# Live run: the card page beside the card references (LEDGER 4nt)

Date 17 Dec 2026. Real judge seat (creative director, claude-opus-5-5 from
org/runtime.json), through tools/lib/claude-ask.mjs and the usage gateway.

Piece: lab/w-brand-beat/shots/card-en-390.png (the current sample digital
card page, phone width).
References of kind `card-page` (org/reference-floor.json): brandcrowd.com,
blinq.me, hihello.com, skyne.com, marrow.red, vowels.ae, aimstyle.com.
Their first phone screens were captured the same day with
`node --import tsx tools/capture.mjs <url> --phone-only` into a scratch
folder (not committed; no picture of theirs is kept). vowels.ae served
only a loader, so it is "not seen" and blocks a pass until captured or
marked unreachable by the lead.

Command:

    MF_JOBS_ROOT=<jobs> MF_VISUAL_EVIDENCE=<evidence.json> \
    node --import tsx tools/floor-all.mjs --kind card-page \
      --job INT-floor-all --subject card-en-390 \
      --ours lab/w-brand-beat/shots/card-en-390.png \
      --out lab/w-floor-all/verdict-card-en-390.json --seed 7

Result: FAIL, as expected (re-run on the merged tree, with the real
evidence shape: entries, pages, notSeen; pictures from my own scratch
captures, since the lead's pictures are held by hash and not on this
machine). Ours 6.17 overall beside 6 references (USD 0.16 for 3 calls).
Falls short on type (6 below 9), colour, layout, navigation (below 8),
imagery (2 below 8), aesthetics (5.5 below 9.25), usability and
originality (3 below 8). vowels.ae is not seen. The category is also not
closed for lack of aspects data. Files: verdict-card-en-390.json, its
.answers.txt, usage.jsonl (both runs), evidence-used.json,
owner-show-refusal.txt.

The owner's gate on the same verdict:

    node --import tsx tools/owner-show.mjs \
      lab/w-brand-beat/shots/card-en-390.png \
      --verdict lab/w-floor-all/verdict-card-en-390.json
    REFUSED floor of the whole list: card-page card-en-390
      sha256:b17c837c8bb7d111 has no passing verdict; it is not shown to
      the owner
