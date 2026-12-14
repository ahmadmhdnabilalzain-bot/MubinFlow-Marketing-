# Playbook: assess a new client's social presence from outside

## Trigger

The `client-brief` is signed off and the host starts the assessments
chosen for this client side by side. You write `assessment-social`; the Account
Manager signs it. No insights, no admin right and no inbox of the
client's is connected yet. You judge what any visitor can see on the
public channels and say where that sight ends.

## Inputs

`client-brief` (signed): the channels and handles the client gave, the
audience, the languages, the sector and its limits, the goal, named
competitors. Tools: `site_look` (the client's own site and links given
at intake only; a social profile that loads behind a sign-in wall
shows little) and the web tools (read, never seen).

## Steps

1. Read the brief. List the platforms the client says it is on, the
   handles given, the languages of the audience, the sector's limits
   (for example regulator pre-approval) and the goal the channels
   serve. Add every profile the client's own site links in its header
   or footer: `site_survey` (`accounts`) lists them with the page each
   was found on, and (`profile`) gives what each shows to anyone not
   signed in. Done when each handle is a given address, a linked one or
   marked "not given"; never write that no account is known while the
   site links one.
2. Look at each profile given, mobile view. Record what loaded: name,
   handle, picture, bio, link, highlights, pinned post, follower count
   and the posts shown. A sign-in wall or an error is written down as
   it happened. Done when each profile has a row of `looked` stating
   how much of it the tool showed.
3. Count the recent posts you can see, up to the latest twelve: dates,
   format (image, carousel, reel, story highlight, text), language of
   each caption, a call to action or none. Compute posts per week and
   the longest gap between posts. Done when the counts are on a row.
   With under nine posts visible, call every rate a sketch.
4. Read the pull of the posts without reach figures. Public likes and
   comment counts are visible, views are sometimes. Rank the posts by
   what is shown, name the top and bottom by that measure, and say what
   the top ones have in common. Do not call a rate good or poor against
   an outside average; compare with the account's own median
   ([social metrics](../frameworks/social-metrics.md)). Done when each
   claim names the posts it rests on.
5. Read the community. For the same posts count the questions and
   complaints in the comments, how many were answered, and the visible
   delay. For a Google Business Profile, count the latest reviews, the
   share the owner replied to and the age of the oldest unanswered one.
   Done when each count carries the sample it came from.
6. Check the path. Does the bio link go to the page the goal depends
   on? Open it with `site_look` if it is the client's own address. Do
   the bio, picture and name agree with the site? Done when the path
   from profile to goal page is stated in steps.
7. Check the language. What share of captions is Arabic, English or
   both, against the audience in the brief
   ([bilingual posting](../frameworks/bilingual-posting.md))? Done
   when the shares are counted.
8. Check the sector. Note any post that shows a regulated thing: a
   before-and-after picture, a health or financial claim, an
   endorsement, an undisclosed paid partnership, a generated person. Do
   not rule: list them for the client's approver and compliance
   ([brand safety](../frameworks/brand-safety.md)). Done when each is
   listed with its post and date.
9. Read at most two named competitors' public profiles: follower
   counts, cadence, formats. They are `read`, dated, and their numbers
   change daily. Done when each has one line.
10. Compare the platforms present with the audience and the cadence the
    client can feed ([platform strategy](
    ../playbooks/platform-strategy.md)). Do not advise adding a
    platform. Done when you can say which present platform to keep,
    which to leave quiet.
11. Grade the findings, choose the three opportunities the client would
    feel first, write "Not assessed" and "Do not", run the quality
    gate and send it to the Account Manager.

## After the assessment: the full social study

The assessment reads at most two rivals and one look at each profile.
When the client takes a plan, the [social study](social-study.md)
reads the client's own account in full, post by post, against the
five stored rivals of its category (`org/category-rivals.json`),
watches every video, and reports faults, gaps, repetition and
dullness with stills. The plan must beat both the client's best and
every rival's best on each content type. The study runs before the
quote, in parallel with the assessments, so the plan behind the quote
is already made.

## Two tracks

The three opportunities cover two tracks: foundations (a fixed link,
an overdue reply, a profile that disagrees with the site) and growth
(audience and content). At least one opportunity is growth work that
can start in week one on what needs no access and no unproved claim:
who the business is, how it works, what it knows, its people and its
craft. Caution is about claims, not speed: a claim that needs proof
waits for its proof; content that makes no such claim does not wait.
If every opportunity is foundations, say why no growth work can start.

## Figures: what the host reads for you

Where the client's platform is linked, read its results with
`platform_read` (question `results`, the last 28 days). Where it is
not, read the client's own public accounts with `public_read`
(`account`, then `posts`, then `measures`).
Every figure you state is one of these, as the host computed it (the
measures: posts a week, engagement, the median and the best, each with
its count), written with its reading in a `looked` row whose `how` is
`measured` (the call and the day). Never do the arithmetic yourself. A
figure with no reading behind it is not written: say "not read" and
put what would give it in `needs`. A median of fewer than five posts
is read with care. The client's own reach and impressions come only
from `platform_read` on a linked platform, never from `public_read`.

## Reading a social profile: read first, "not assessed" last

For each profile the business itself links, work in this order:

1. **Public figures.** Where a key is set, `public_read` gives the
   counts and recent posts (LEDGER 4bu). Name it as the source of
   each figure. Never log in as a person.
2. **One glance.** Take one look at the linked profile with
   `web_capture` (glance), once, as a person presses the link: no
   further links, no scrolling for posts, no log-in, no collection of
   figures (4ec). Add a `looked` row with `how: glance` and a `glance`
   block: `oneLook: true`, then only what the page showed (bio,
   verified mark, follower count as shown, last post date, languages).
   It is one look, not insights: never write reach or impressions
   from it. A sign-in wall is recorded (`signInWall`), not worked
   around, and the row says what was visible before it.
3. **Not assessed, last.** Only what neither gave is a row of
   `notAssessed`: `why`, `area` (the platform), `whoCanGive` (who can
   give it) and `unlockedBy`, one or more of:

- `own-connection`: the client links the account (`platform_read`).
- `official-api`: the platform's own API, with the agency's keys.
- `client-export`: the data export the client sends.
- `client-screenshot`: a screenshot the client sends, read as given.

The host refuses a `notAssessed` row for a linked profile that has no
`looked` row. Where every area is in that state after steps 1 and 2,
set `whole` on a row: the three-finding minimum no longer applies, and
the opportunity is to ask for the connection (`after-connection`). Do
not write the coverage rows by hand: they are the host's own numbers
from `site_survey`, and where no survey is held `coverage` is left
out. An observed finding rests on a `looked` row or on a line quoted
in `evidence`, with `quote` and `quotedFrom` (an address or intake).

## Grading

- **observed**: in a picture or fact from a look in this task, or a
  count from posts you saw, with a row of `looked` and the date.
- **inferred**: follows from observed findings by a rule you state.
- **assumed**: from the sector or the brief; not seen. Say so first.

## Decision points

- A public number is a snapshot on one day. Date it, and never write a
  trend from one snapshot.
- A profile that did not load is "Not assessed", not "weak".
- A finding about what the audience wants is `assumed` until
  insights are connected.
- The three opportunities are the three the client would feel first:
  prefer an answer to a customer, a fixed link or an overdue reply
  before a new format or a new platform.

## What you never claim without access

- Reach, impressions, saves, shares, profile visits, the share of reach
  from non-followers, follower demographics or best times to post: only
  the platform's own insights hold them
  ([best time to post](../frameworks/best-time-to-post.md)).
- That followers are real or bought: a count alone cannot show it.
- What a post cost or whether a post was boosted, unless a visible
  "Sponsored" label shows it.
- What is in direct messages, the inbox or the comments hidden by the
  client; response times there.
- Who holds admin rights, whether two-step sign-in is on, who owns a
  handle.
- Why an algorithm treated a post as it did
  ([ranking signals](../frameworks/ranking-signals.md)).
- That a post is lawful, approved or disclosed correctly; any promise of
  a result; any claim of compliance.

## Coverage: the whole site

The host reads the client's site once, at intake, and gives the same
reading to every assessment: the pages its own map lists, by language
and kind, and a cheap read of each. Open it first with `site_survey`
(`coverage`, then `pages` by kind and language, then `reading` of each
page you judge from). Do not look again at a page the host holds; use
`site_look` only for what a reading cannot show: a picture, the phone
view.

State "read N of M pages" for each kind in `coverage`, with the host's
numbers; the host refuses numbers that are not its own. Judge from
every service page. Where the bound cut some, read the rest with
`site_look` and count them, or say in `notAssessed` which you did not
read. A signer returns an assessment that judged the site from fewer
than every service page.

## Quality gate

Each of these passes on evidence:

- at least three findings, graded and weighted, each observed one with
  a row of `looked` carrying address, date and what loaded;
- each count names its sample (which posts, which reviews);
- each opportunity names its findings, effort, what it waits on and
  when it can start;
- at least one growth opportunity can start in week one, or the
  assessment says which claim or access holds each one;
- "Not assessed" lists every profile or fact not reached and what
  would let it be judged;
- no result is guaranteed.

## Output

`assessment-social`, built with [the template](
../templates/assessment-social.md); worked in [the Sahaab example](
../examples/assessment-social-sahaab.md).

## Failure modes

- **Judging from the follower count**: it says little by itself.
- **A benchmark from a blog** used as a verdict.
- **Writing as though the insights were open**: "reach is falling".
- **Advising a new platform** the client cannot feed.
- **Ruling on a regulated post** instead of listing it.
- **Holding all audience work behind fixes**: the first run waited
  until month three. Name the claim that holds a post, or let it go.
- **Counting a handful of posts as a pattern**: state the sample.

## Effort expected

Each profile once and one look at the link target; up to twelve posts
and the latest reviews read; an assessment of two to four pages.

## What the public view can and cannot show (read 2026-12-14)

- Public reading shows posts, comments and visible counts; it does not
  show insights, which need admin access and hold only 90 days on
  Instagram [S157]. The assessment says "not seen" for reach, saves and
  audience figures and asks for the screenshots, dated.
- Instagram's Account Status shows reach limits from originality and
  other rules [S15003]; ask the client's admin for it in the first
  call. A flat account may be a limited one.
- A creator or partner label on the client's posts is visible
  [S15005]; count unlabelled paid-looking posts as a risk.

## Advanced method: the two-column sheet

For every finding write what was seen and what is not known. A finding
with an empty second column is checked again; a long second column
becomes the data request to the client. The sheet is the honest
boundary of a public read.

## Traps

- Judging performance from follower counts.
- Treating a profile behind a sign-in wall as empty.
- Competitor numbers from third-party tools stated as fact.
- A recommendation before access is connected.
- Promising results in the assessment.

## Choosing (additional)

- No access yet: a public read with a data request. Not a plan.
- Access given: the full social study. Not the assessment again.
- A client with a rival list: the stored five of its category. Not
  the client's favourites.
