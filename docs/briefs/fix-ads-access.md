ROLE: WORKER

# FIX-ADS-ACCESS: Google Ads developer token optional; TikTok ads
# connect name through Zernio

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

## Goal

From docs/verification/w-approvals.txt (merged today):
1. Google sunset developer tokens on 2026-09-09; access levels now
   belong to the Cloud project, and a developer token is optional and
   ignored. packages/connect-google gads-auth still REQUIRES
   developerTokenRef. Make it optional: sent only when set, and no
   refusal when absent. Tests for both.
2. packages/connect-zernio accounts.ts ADS_CONNECT maps TikTok ads to
   the connect name "tiktok", but Zernio's docs (cited in
   w-approvals.txt) say ads use a separate "tiktokads" account via
   /v1/connect/tiktok/ads. Re-read the current Zernio docs page
   (tools/web.mjs read) and correct the mapping to what the docs say,
   with the doc address and date in a code comment and a test. Also
   note in the report whether Zernio documents googleanalytics and
   googlesearchconsole connects, and how.

## Done when

- connect-google and connect-zernio vitest and tsc clean;
  check-lines ok.
- docs/verification/fix-ads-access.txt: the doc lines read, the
  changes, test counts. No real account is called (4uo).

## Files

In scope: packages/connect-google/**, packages/connect-zernio/**,
the proof file. Out of scope: host-prod, worker-service, LEDGER.md,
HANDOVER.md, docs/briefs.

## Branch and report

Branch `claude/fix-ads-access`, from
`origin/claude/magical-wright-yhgtbn`; push there only; no pull
request. Time limit 40 minutes.
