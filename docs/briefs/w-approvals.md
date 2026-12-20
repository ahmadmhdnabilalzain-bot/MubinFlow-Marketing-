ROLE: WORKER

# W-APPROVALS: what access each platform needs, from current docs (4vg)

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

The owner asks whether we need platform approvals to run clients' ads
and search tools, whether we would be approved, and on what standard.
Answer from each platform's current public documentation only, read
with `node tools/web.mjs read <url>` (or `node tools/render-text.mjs`
for pages that render only in a browser). Cite every claim with its
URL and the date read; mark anything you could not confirm as
unconfirmed. Apply for nothing, create no account, contact no one.

For each of Meta (Marketing API: ads_management, ads_read, pages
messaging and comments), Google Ads API (developer token levels,
OAuth app verification for its scope), Google Search Console API and
Google Analytics Data API (OAuth scopes, sensitive-scope verification),
and TikTok (Marketing API app review), answer:
1. Can our own app manage a client's account after the client signs
   in, without review? Up to what limit (test mode, number of users,
   operations a day)?
2. What review or verification is needed beyond that, what is asked
   for (business verification documents, privacy policy, demo video,
   use-case text, domain), how long it takes, and common reasons for
   refusal.
3. Routes that avoid our own review: the client adding our business as
   a partner or agency in their own Business Manager or ad account
   manager link, or an approved intermediary. Read the Zernio docs in
   skills/zernio and docs.zernio.com: which of these platforms' ad
   and analytics access does Zernio provide through its own approved
   app, and with which scopes?
4. What the code already uses: read packages/connect-meta,
   connect-google (gads-*, gsc-*, ga4), connect-tiktok, connect-zernio
   and say which route each one assumes.

Output: docs/verification/w-approvals.txt with a table per platform
(route, needs review yes or no, limits, what is asked, time, source)
and a short recommendation of the route with the least waiting that
still keeps the client's own account and the controls we built
(paused first, AED limits). No other file.

Branch `claude/w-approvals`, from `claude/magical-wright-yhgtbn`; push
there only; no pull request. Time limit 60 minutes. Report by
send_message to the lead: the table and the recommendation.
