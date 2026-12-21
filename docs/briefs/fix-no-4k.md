ROLE: WORKER

# FIX-NO-4K: clients cannot select 4K (LEDGER 4wf)

Read `docs/briefs/attachments/lean-rules.md` first (token use).

## Goal

The owner (4wf, 21 Dec): "Yea clients cant select 4k". The website
export question (`org/intake/website.json`, `q.exports`, about line
170) offers 4K, and `tools/lib/web-exports.mjs` turns "4k", "uhd",
"2160" or "3840" into 3840 wide. From the launch, no client can
choose 4K. The 4K code stays in place for later (4we).

## Done when

1. The export question names widths 1280 and 1920 only and no 4K, and
   its size note no longer quotes the 4K figure. Keep the rest of its
   wording, its tone and the owner rules on copy.
2. In `web-exports.mjs` a client answer asking for 4K (any of the
   current spellings) is made at 1920 wide, and the export record says
   why: "4K is not offered yet; made at 1920". The 3840 path stays,
   behind one named constant `CLIENT_MAX_WIDTH = 1920`, so turning it
   on later is a single change.
3. Tests in `tools/web-exports.test.mjs`: "4k", "UHD", "2160p" and
   "3840" all give 1920 with the reason. 1920 and 1280 are
   unchanged. The question text has no "4K".
4. A live run: the existing bake export proof
   (`tools/live/web-reach-bake/proof.mjs` or the nearest live script)
   with an answer asking for 4K gives a 1920 file (ffprobe). File the
   output in `docs/verification/no-4k.txt`.
5. The intake-website Arabic line for `q.exports` changes with the
   English: drop it from `org/client-arabic/ar.json` so the client
   sees English (4wa: no new Arabic runs before the launch). Then run
   `node tools/arabic-queue.mjs` and `node --test
   tools/arabic-bypass.test.mjs` and check that they pass.

## Checks

- `node --test tools/web-exports.test.mjs tools/arabic-bypass.test.mjs`
- `node tools/check-lines.mjs`

## Branch and report

Branch `claude/fix-no-4k`, from `claude/magical-wright-yhgtbn`. Push
only there; open no pull request. Time limit 40 minutes. Report to the
lead with send_message: files, test output and the live proof.
