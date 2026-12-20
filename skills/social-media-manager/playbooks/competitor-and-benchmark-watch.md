# Playbook: a standing competitor and benchmark watch

## Trigger

Monthly, and before a calendar or a pitch. The `competitor-watch`
artifact is the research team's; this playbook is the social side: what
to read on rivals' public accounts and how to report it. Before the
research dossier exists, the assessment rule stands: at most two named
rivals, read once (see [assess a client](assess-new-client.md)).

## Inputs

The client's named rivals (three to five), category terms in Arabic and
English, `content-pillars`, the client's own insights, any signed
`competitor-watch`.

## What is read, and what is never claimed

Read only public pages as a visitor. A public figure is "visible, not
verified": followers, post dates, counts of visible likes and comments,
formats, hooks, languages, posting days, disclosed partnerships. Never
state a rival's reach, saves, sales or ad spend. Never log in, scrape
at scale, join groups or contact their followers. Platform ad libraries
show which ads run; read them through the Meta Ad Library API
(`platform_read`, `rival-ads`) where it answers, and mark the rest "not
read" [unverified].

## Steps

1. Pick three to five rivals: two direct, one or two aspirational (a
   category leader or a good local account). Start from the stored
   top five of the category (`org/category-rivals.json`) and add only
   the client's own gap. Done when each has a reason.
2. Sample the latest 12 posts per rival per platform with date,
   format, language, hook, pillar, visible counts, disclosure. Done
   when the sheet is filled with "not seen" where blank. "Not seen"
   means the field could not be viewed (private, removed, hidden
   counts); never write zero for it, and say how many cells it covers.
3. Derive norms: posting rate per week, format mix, share in Arabic,
   engagement as visible interactions per 1,000 followers (a rough
   public figure, not a benchmark of results) [judgment].
4. Compare with the client's own median, not with a published industry
   average; if a vendor benchmark is used, name its source and date.
   [S10][S11]
5. Find gaps: formats, topics or languages rivals skip; hooks that
   repeat across rivals (a saturated pattern).
6. Report in the `social-report`: three findings, one recommendation,
   each marked "visible, not verified". Hand any research-grade work
   to the Marketing Analyst.

## The deep study for a package plan

For a new plan, the [social study](social-study.md) replaces the
twelve-post sample with a full read: five UAE rivals in the same line
of business, every post read, every video watched through the host's
reader, stills kept, and the client's own account read the same way.
Report faults, gaps, repetition and dullness for each, and set a bar
for each content type that the new work must beat, not equal. A video
that was not read is written "not watched".

## A rival moved this week

Read first, answer later [judgment]. Capture the rival's price page
and last 30 posts with the date (the method is in the
[social study](social-study.md)); check the ad library for what runs.
Then test the move against your own funnel: did the client's own
enquiries, bookings or follows move after the date? Hand the dated
capture to the `competitor-watch` owner, whose alert thresholds decide
whether it cannot wait for the month. Never pose as a customer, a
supplier or a jobseeker to a rival. A reply goes into the next
calendar for sign-off, never out as a reaction post.

## Failure modes

- Treating a rival's visible likes as its performance.
- Copying a rival's best post instead of its gap.
- A benchmark with no date or source.
- Following or engaging from the client's account to "look".

## Worked mini-example

Rimal Roastery, three local roasters: two post four reels a week in
English only; none posts Arabic brewing guides. Recommendation: a
monthly Arabic brewing series. Finding marked "visible, not verified".
