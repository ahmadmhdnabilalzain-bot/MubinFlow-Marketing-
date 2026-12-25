ROLE: WORKER

# w-services-ads: paid ads management on every platform but Pinterest

Read `docs/briefs/attachments/lean-rules.md` first and follow it.
Branch: `claude/w-services-ads`, from `claude/w-org-23`. Push
only there, open no pull request, `[skip ci]` in each commit. No live call
to any platform or to Zernio, no paid call, no order run.

## The owner, 25 December 2026 (LEDGER 5dk)

"Service 5 is "paid ads management " and it includes all social media
platforms possible "exclude pinterest" and add the missings such as meta".

## Do

1. The service reads "Paid ads management" everywhere a client or an agent
   sees it; the old name "Social media scheduling and campaign management"
   is gone from every file but the owner's own recorded words. Scheduling
   belongs to social content only.
2. Platforms: Meta (shown to the client as Facebook and Instagram),
   TikTok, Snapchat, LinkedIn, X, Reddit, Google (with YouTube).
3. Today only Meta, TikTok, X and Google have a campaign writer in the
   host. Add writers for Snapchat, LinkedIn and Reddit through the Zernio
   port (`packages/host-prod/src/ads-zernio-port.ts`). Read Zernio's own
   ad pages first (`docs.zernio.com/platforms/advertising.md`, and the
   page of each network) and follow the real fields; quote the page in the
   report. A field you cannot confirm is not guessed: say so.
   Every campaign is created paused, always sent explicitly: on Zernio a
   missing status publishes it live. The spending stop, the 12-hour
   resend rule and the reading of figures work for each new platform.
4. Delete Pinterest ads whole: the form, writers, names, limits, tests,
   guides and mentions, and `packages/connect-pinterest` where it serves
   ads only. Posting ordinary Pinterest posts in social content is another
   matter: leave it, and list what is left.
5. Replies: a platform with no door for comments promises none; Reddit
   included, unless its page confirms one.
6. A test names the seven platforms, holds a writer for each and fails
   when Pinterest ads return.

## Done when

Tests first, seen red; each platform's campaign built by its writer
against a recorded stand-in, paused, and refused above the budget; line
check and typecheck pass; reds on the base named. Report: head, what
changed, the quoted pages, what is not confirmed. Time limit: two hours.
