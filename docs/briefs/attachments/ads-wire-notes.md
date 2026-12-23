# gu-ads-wire: what the merged ads units need from the wire

The lead's rulings: the files below are added to your section's list.
Everything stays on recorded platform doors (4uo); nothing goes live
before phase 4 (4lh).

Extra files you may change: packages/worker-service/src/index.ts,
the host's order-machines.ts payment hook, the jobs table file,
apps/web en.json and ar.json, the /client/connect/zernio/return route
handler, and a new apps/web page /ads-preview/[order]/[plan].

- Machine (gu-ads-machine): call adsOrderJobs and openAdsOrder from the
  payment hook in order-machines.ts; add the ads watch through
  RunnerWiring.watches with combineWatches; AdsOrderPort.config
  supplies the form record, regulated, silenceHours and the period.
  An ads order without a form record is a named hold.
- Accounts (gu-ads-accounts): pass adsAccountsOver(host) as
  ports.accounts. The zernio return handler must set `ads: true` on
  the saved account, or linked() never sees it; check and fix it.
  Add an i18n key (en and ar) for the ads consent wording: ad rights,
  comments and messages; the page uses it instead of the posting text.
- Meta (gu-ads-meta): metaCampaignPort needs MetaAdsDeps from the host:
  meta (connector), cap, store, account(client) and inputs(client,
  order, plan, creatives). Build inputs: objective, start instant,
  audience, placements, optimisation goal, billing event, and the
  Facebook post id per creative (Meta ads are made from the client's
  existing posts). A creative with no post is a named hold.
- Preview (gu-ads-preview): acts reach the machine only through
  recordAdsAct, from the signed-in door, with signedInAs set by the
  sign-in. Add the preview page (plan, each ad EN and AR, the budget;
  no fee, 4ro) with approve and change buttons that call it.
- Run (gu-ads-run): export adsRunJobs, adsReportJobs, RUN, REPORT from
  worker-service index.ts; add the jobs-table rows for the daily run
  and the month report. New machine rule: a closed ads order whose
  campaigns run is paused at once and the client told (EN and AR).
- Replies (gu-ads-replies): supply the per-platform reply doors, the
  facts reader (approved facts and the never list from the client's
  brief record; if none exists, every reply is held) and the held
  digest to the client within the hour.

Live proof: one UAE ads order from sign-up to the first month's report
through the production door and the jobs table on recorded doors, with
a reply held, a revision round refused on the third ask, the 80 per cent
warning, the total pause, and a closed order paused.
