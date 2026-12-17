# w-wire-delivery round 3

- Merged keen-hawking (1ac1cc00); `packages/domain-connect/src/index.ts`
  keeps both sets of exports.
- `marketingGuideFor(provider, domain, records, lang, nameServers)` now
  calls `marketingSetupGuide`; "guide needed for <provider>" comes only
  from there. The job page shows the guide's steps and a picture slot per
  step, in the client's language (`en`/`ar`). The provider the client
  names wins; the discovered name servers pick the guide when the name
  alone does not (Tasjeel, AEserver).
- "I have done this" -> `marketingSiteCheck` -> `marketingPlainProblems`
  in the client's language (hidden `lang` field; CLI `--lang`).
- Tests: domain-connect `hosting-next.test.ts`, web `job-delivery.test.ts`
  (GoDaddy gets the GoDaddy guide, in Arabic too; unknown provider gets
  "guide needed for Zed Hosting"; a missing record and a wrong record are
  told plainly in English and Arabic).
- `faults/`: GoDaddy gets no guide; unknown provider gets a generic
  guide; plain sentence replaced by the raw problem text. Each fails,
  then passes.
- `live-run.txt` (`NODE_USE_ENV_PROXY=1 npx tsx
  scripts/delivery-live-run-2.ts whatson.ae www.visitdubai.com`, 0 USD):
  discovery read `whatson.ae` (name servers on Cloudflare) read-only and
  gave the Cloudflare token link and the real Cloudflare guide with the
  job's records (English, and Arabic steps); "done" told the client in
  plain words that the A record still points elsewhere; the deploy wrote
  the build folder; the live check read it against
  `https://www.visitdubai.com/robots.txt` (GET only) and passed.
  Nothing was changed at either domain. `whatson.ae` answers scripted
  GETs with 403, so a different public file stands for the deployed site.
