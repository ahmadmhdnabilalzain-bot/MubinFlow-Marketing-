ROLE: WORKER

# FIX-SOCIAL-PRICES: the two social packages show their prices (4vf)

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

The owner has lifted the price hold (4ro) for one service only
(LEDGER 4vf, quoted): "for the prices 5,000 and 8,000 are fine."
Package 1 of the social media content order is AED 5,000 a month;
package 2 is AED 8,000 a month (LEDGER 4uk). They are the same for
every platform choice and are shown last on the order page, after the
package is picked, and the client pays on the same page.

Do:
1. Find where the social order's packages and the "no price" path
   live (apps/web start/social, packages/contract social form,
   packages/signup and its price table, host-prod social form). Put
   the two prices in the one price table the order and the checkout
   read; no price is typed anywhere else.
2. The order page shows the price of the picked package last, in EN
   and AR, formatted with the app's money format; checkout charges
   exactly that sum; the monthly renewal uses it.
3. Every other service still shows no price and stores none: the
   existing price-hold test (find it: grep 4ro in tools/ and tests/)
   must keep failing for any other service's price, and pass for these
   two. Change it so it names this one lift with LEDGER 4vf.
4. Ledger map: add org/ledger-map/ records for 4vf (point at the
   price tests) and 4vg (read the 4vg rule in docs/ledger/
   rules-in-force.md after `npm run gen`; if no code can test it, use
   the debt list the way tools/ledger-map.test.mjs allows, with the
   reason). `node --test tools/ledger-map.test.mjs` must pass.

Out of scope: every ads-*.ts file, host-prod worker.ts,
runner-wiring.ts, index.ts, packages/marketing billing-renewal.ts and
signup/src/flow.ts (other units are working there; if you need a
change in them, stop and report it).

Done when: tests prove both prices shown and charged, every other
service unpriced, the Arabic page right; vitest passes in every
touched package and apps/web; tsc clean; check-lines ok. Live proof
(4kg): one package-2 order through the real page and checkout on the
local host, with a screenshot of the price step (EN and AR) in
docs/verification/fix-social-prices/ and the run in
docs/verification/fix-social-prices.txt.

Branch `claude/fix-social-prices`, from `claude/magical-wright-
yhgtbn`; push there only; no pull request. Time limit 75 minutes.
Report by send_message to the lead: files, tests, the proof.
