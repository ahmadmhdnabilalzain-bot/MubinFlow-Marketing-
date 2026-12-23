ROLE: WORKER

Lean rules: `docs/briefs/attachments/lean-rules.md`; read it first.

# W-SOCIAL-CALENDAR: the whole month, made in advance (LEDGER 4wm)

Owner rule 4wm: the social order asks the client for the first
publishing day, no earlier than 72 hours after payment. The whole
month (all pieces of the package, org/packages.json: 16 or 24) is made
within 24 hours of payment and shown on the client's profile, each
piece with its content, caption, hashtags, and publishing date and
time. The review clock starts then (4ry: 48 hours of silence approves
a social piece; two revision rounds, 4qr).

Today: tools/lib/social-order-seams.mjs `postingDays` starts two days
after the order, every second weekday; the client chooses nothing;
there are no hashtags; nothing holds the 24-hour making window.
packages/worker-service/src/schedule-order.ts runs link, calendar,
approve, post. Read those, social-order-pay.mjs, the client pages
under apps/web/src/app/client (piece, plan, preview, orders) and
org/intake for the social intake.

Build:

1. Intake asks the first publishing day (date picker in the client's
   time zone, Asia/Dubai). Earliest offered = payment time + 72 h;
   an earlier date is refused in words. Before payment the earliest
   is shown as "72 hours after you pay".
2. Calendar: every piece of the month gets a date and time from that
   day on, spread over the month by the package's per-week mix, at
   times chosen per platform from the pack's posting-time knowledge
   (not a fixed hour). Every piece is also shared as a story (4sa).
3. Making window: on payment the whole month is queued at once; a
   deadline of payment + 24 h is recorded; progress is shown to the
   client; if any piece is late the owner is alerted at 18 h and the
   client sees an honest status. Pieces are made in parallel.
   Capacity: before payment, check the queue can meet 24 h for this
   order; if not, offer the earliest first day that keeps 72 h after
   the month is ready, and record why.
4. Hashtags: each piece gets hashtags written by the copywriter from
   the pack (UAE, sector, brand), with platform limits enforced and
   banned or unrelated tags refused in words.
5. Preview: the client profile shows the month as a calendar and a
   list; each piece shows the content (picture, carousel or video
   player), caption, hashtags, platform, date and time, and approve
   or comment buttons. Showing the month starts each piece's 48-hour
   review clock and sends the 4ry email with the preview link.
6. A piece not approved by its slot is not published; it moves to the
   next free slot and the client is told. Silence approval follows
   4ry exactly.

Do not edit tools/lib/social-genfilm*.mjs (another worker is on
them); call the existing makers.

Rules: free; no paid calls, no real orders (4wg), fakes for makers
and the publisher; no client data in the repository; UAE only;
British spelling; lines at most 80 characters, files under about 300
lines, functions under about 30. Client text goes through the client
store (English shown where Arabic is held).

Done when: tests show the 72-hour floor, the 24-hour window and the
18-hour alert, the calendar spread for both packages, hashtag limits,
the review clock starting at showing, a late piece moved; a dry run
of a package-2 order on fakes from payment to a shown month (with a
screenshot of the client preview at 390 and 1440 px) is filed in
docs/verification/social-calendar.txt.

Checks: the new tests, worker-service and web tests touched, `node
tools/check-lines.mjs`.

Branch `claude/w-social-calendar`; push there only; no pull request.
Time limit 150 minutes. Report: files, tests, the dry run.

## Addition: package counts (LEDGER 4wn)

Package 1 (AED 5,000) stays at 16 pieces a month with today's mix.
Package 2 (AED 8,000) becomes 30 pieces a month: 6 static, 8
carousels and 16 videos. The client chooses the video split between
motion and cinematic reels in the intake (any split summing to 16),
with a default of 8 and 8. Hold the counts per month in
org/packages.json (keep `perWeek` only if something still reads it,
or replace its readers), update spec-cost and every reader and test
that pins 24, and make the cost estimate follow the chosen split. The
capacity check and the 24-hour window use the chosen split.
