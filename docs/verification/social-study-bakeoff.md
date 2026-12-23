# Profile study: access probe and model bake-off

LEDGER 4uk, 4ul, 4um, 4rz, 4ud, 4ui. Run 2026-12-20 by the study
worker. Raw evidence is in `docs/verification/social-study/`. Business
handles are kept out of git: the profiles are named bakery A, clinic A,
gym A, restaurant A, salon A, and restaurant B (the deep one).

## Verdicts

- **A, access.** Our own means work for Instagram, in part, and with no
  login. A logged-out browser reads the profile embed (followers, post
  count, the 6 newest tiles) and, for each tile, the post embed
  (caption, likes, audio credit and, for many reels, the video file).
  The normal profile page walls after 2 loads. Facebook pages wall at
  once, but the public Page Plugin gives the 6 newest posts with
  counts. TikTok gives counts only; its video list is blocked (403).
  ScrapeCreators is therefore needed only for TikTok, and for any
  Instagram profile that returns less than 6 posts. Not bought.
- **B, models.** Pictures: Sonnet wins (21 of 21 against 17 of 21 on
  facts, 0 against 3 wrong or unsupported claims). Films: Gemini Flash is the
  only reader that hears them and it times text to the second, but
  its notes carry wrong or unsupported details (a wrong year, and 11
  items the frames did not show on 4 more reels). Sonnet on sampled frames is
  accurate but deaf.
  Best split: Gemini watches (twice), a check that needs no frames
  keeps only what both passes or the embed support, and Sonnet reads
  the stills and the sheets and writes the report (see Revision: the
  frame check of the first bake-off is withdrawn, 4ox).

## A. Access probe

Method: Playwright Chromium and curl, logged out, no account, no
follow, no like, no message, no proxy bought, nothing changed in the
environment. 5 public UAE business profiles plus 1 more (restaurant
B). Raw log: `social-study/probe/access-evidence.txt`;
`social-study/probe/five-profiles.json`; tools
`tools/social-study-probe.mjs`, `tools/social-study-collect.mjs`.

| Route | Result | How far |
|---|---|---|
| IG profile page | grid shows, 0 post links in DOM | 2 loads, then wall |
| IG profile embed | followers, count, 6 tiles | 6 of 6 profiles |
| IG post embed | caption, likes, audio, video file | 36 of 36 opened |
| FB page | login wall at once | 0 |
| FB Page Plugin | 6 posts, text, date, reactions | 3 of 6 pages |
| TikTok page | counts only, video list 403 | 0 videos |
| TikTok oembed | a name only | none |

**1. Headless browser.** The profile page showed the grid and a
sign-in dialog on the first two loads. Within minutes, from the same
address, it redirected to the login page (`is_from_rle`, a rate
limit) and then answered 429; it was still walled over an hour later. The grid
has no post addresses in the DOM,
so posts cannot be opened from it. Pages before a wall: 2 profile
pages. We did nothing to get round it.

**2. Public endpoints the browser itself uses.** The profile embed and
the post embed were never walled across about 90 page loads. The embed
is Meta's own feature for putting a post on another site. Reel video
files come from the embed's video tag: 17 of 36 posts across the 6
profiles had a file (restaurant B 2, bakery A 4, clinic A 3, gym A 3,
restaurant A 1, salon A 4; the rest were pictures, carousels or reels
with library audio). Files were 4 to 10 MB, 720 by 1280, with sound.

Per profile, one run took 35 to 38 seconds for the six posts.

**3. Instagram Graph API, Business Discovery (paper).** One call,
`GET /{our-ig-user-id}/business_discovery`, with
`.username(<handle>)` and fields. It needs our own Meta app, an
Instagram business or creator account of ours, and a token with
`instagram_basic`, `instagram_manage_insights`, `pages_read_engagement`
(plus `ads_management` where the page role came through Business
Manager); app review applies. It returns for the target: followers,
media count, and per post `id`, `media_url`, `caption`, `timestamp`,
`like_count`, `comments_count`, `view_count` (paid and organic
together; the page shows `id`, the three counts and the media edge,
the rest are IG Media fields), with children for carousels
and cursor paging. It does not return data for personal or age-gated
accounts, and it does not return `media_url` for reels with licensed
audio or with downloads off. A later GET on a returned media id fails
(no permission). Source: Meta for Developers, Business Discovery, as
updated 2026-08-12. Creating the app is held (4ic); not done.

**4. ScrapeCreators (paper).** Public data API. 1 credit per request
for most endpoints; 100 free credits at sign-up; 25,000 credits for 47
US dollars (1.88 per 1,000), 500,000 for 497; credits do not expire.
Instagram: Profile, Basic Profile, Posts, Reels, Post/Reel Info,
Transcript. The posts payload holds `play_count`, `like_count`,
`comment_count`, `taken_at`, `caption`. Its own note says the view
count is Instagram's alone, so it can read below the app. TikTok and
Facebook profile and post endpoints exist. About 3 to 5 credits per
profile, so about 0.01 US dollars. The same provider is also listed
inside our Firecrawl account (1 Firecrawl credit per credit), which
would need no new sign-up: this is the owner's call; not run.

**Terms-of-service risk.** Instagram, Facebook and TikTok terms do not
allow automated collection without permission. The embed route reads
what the platform serves to any visitor, but it is still automated, so
the risk is an address block (seen: more than an hour) and a dispute
with the platform; it carries no account risk because we hold none. We
make no claim that any route is permitted. Business Discovery is the
platform's own, permitted door. A paid data API moves the act to the
vendor, not the terms.

**Reliability.** Embed route: no failure in 6 of 6 profiles, but it
depends on page layout we do not control; expect to repair it. Profile
page: not reliable. Facebook Plugin: works for pages it has cached or
allows, 3 of 6 here. TikTok: fails.

## B. Model bake-off

Same material, same task text for both, one run each. Material: one
profile's grid and 6 post pages (7 pictures), and its 2 reels (23.1 s
and 27.4 s). Sonnet got pictures; for films it got frames every 2
seconds and was told it cannot hear. Gemini Flash got the pictures
(`fal-ai/any-llm/vision`, model `google/gemini-2.5-flash`) and the
film itself (`fal-ai/video-understanding`). No Google key exists in
the session (4ud names Google; reached here through fal, which holds
the credential). Answers: `social-study/runs/`.

**Rubric, written from the page before scoring (my own reading).**
Accuracy points, each checkable on the page:
- Grid: followers 1; post count 1; likes of 6 posts 6; format of 6
  tiles (reel, reel, carousel, reel, image, reel) 6; on-screen text of
  4 tiles 4; audio credits of 3 reels 3. Maximum 21.
- Reel 1 (23.1 s): length, hook, 6 on-screen text items (one says
  "NEW YEAR 2027"), scene order 3, language, burned-in text, cuts:
  maximum 14. Sound was not scored: nobody can verify it here.
- Reel 2 (27.4 s): length, hook, the closing text slate 2, mascot 2,
  setting, no overlay text: maximum 8; plus sound 2 (a music track
  with Arabic vocals, credit read from the post).
- Wrong or unsupported claims counted separately (anything the page
  contradicts or does not show; I could not hear any film). Detail and
  usefulness 0 to 5, my judgement.

| Task | Sonnet | Gemini Flash |
|---|---|---|
| Grid facts (of 21) | 21 | 17 |
| Grid wrong or unsupported | 0 | 3 |
| Reel 1 facts (of 14) | 14 | 12 |
| Reel 1 wrong or unsupported | 0 | 3 |
| Reel 2 facts (of 8) | 7.5 | 8 |
| Reel 2 sound (of 2) | 0 | 1 |
| Reel 2 wrong or unsupported | 0 | 4 |
| Detail (grid, reels) | 5, 4 | 3, 5 |
| Usefulness (grid, reels) | 5, 4 | 3, 4 |

Gemini's slips: tile 3 called a single photo (it is a carousel); no
audio credits; the claim of a steady posting rhythm with no dates on
the page; "the feed lacks staff" with staff in tile 6; the year 2024
twice (the reel says 2027); a shirt brand, a chalkboard line and song
lyrics ("Ahlan ya duyuf") that nothing shows. Sonnet's slip: the first
reel 2 run used 12 frames, which ended at 22 s and missed the closing
slate; the cap was ours, raised to 16, and the rerun (14 frames) found
it. Sonnet also hedged correct like counts as "cut off, confirm".
Gemini gave a cut count (18, 23) and timings to the second, which
Sonnet cannot, and it described sound, which Sonnet cannot.

**First live run (withdrawn, it used the frame check).** The first
version of the tool ran on salon A: 6 posts, 4
reels. Gemini's notes on all 4 reels carried details the frames did
not support, 11 items in all (a motorbike brand, a "flamingo" artwork,
shirt text, a licence plate, a shot count). The Sonnet frame check
named every one and the report used the corrected version. Without
that step the report would have carried them.

**Cost, expected against actual (4ui, no cap).** Expected per Sonnet
call 0.12 US dollars (the repository's estimate).

| Run | Expected | Actual |
|---|---|---|
| Sonnet grid, 7 pictures | 0.12 | 0.052 |
| Sonnet reel 1, 12 frames | 0.12 | 0.064 |
| Sonnet reel 2, 12 frames | 0.12 | 0.054 |
| Sonnet reel 2 rerun, 14 frames | 0.12 | 0.060 |
| Gemini grid | 0.01 | not reported; est 0.003 |
| Gemini reel 1 | 0.01 | not reported; est 0.008 |
| Gemini reel 2 | 0.01 | not reported; est 0.008 |
| Live run, 5 Sonnet calls | 0.60 | 0.292 |

fal returns no usage figure; Gemini costs are estimated from public
token rates and marked so. Flags: (1) a bare "say ok" call through the
Claude command line cost 0.253 dollars, 44 times the lean call
(0.0057): the default prompt adds about 63,000 tokens. The reader
passes `--tools ""`, a short system prompt and no settings; use the
same on every study call. (2) Probing fal's schema queued 3 junk jobs
with an invalid model name; they carry no output, cost not visible.
(3) 5 Firecrawl calls (about 8 credits) for paper and handle finding. No call
stopped on a cap.

**Decision.** By the numbers: pictures to Sonnet (more accurate, no
invention; dearer by about 5 cents a run, still under the estimate);
films to Gemini for what only it can do (sound, timing, cuts), with
a check that needs no frames (see Revision), then Sonnet writing the
report. The frame check measured here is withdrawn (4ox). Gemini alone is not
accepted: it wrote wrong or unsupported details in 6 of 6 film runs
and in its 1 picture run.

## Recommended design of the study step

Run on the client's own page after the form (4uk), later on the
competitors the agent finds.
1. **Collect** (`tools/social-study-collect.mjs`): embed route, 6
   newest posts, grid picture, post pictures, reel files, Facebook
   plugin text. Read-only; no login ever (4rz). One profile at a time,
   one browser, pause between profiles; stop on any wall.
2. **Watch**: each reel file to Gemini Flash natively, twice,
   independently; each pass writes the 4ou/4oy sheet
   (`describeVideo`).
3. **Check, no frames** (`tools/social-study-agree.mjs`): a quoted
   text, name or year is kept as fact only if both passes make it or
   the embed (caption, audio credit) holds it; the rest is listed
   unverified and the report may only name it as unverified.
4. **Write** (`tools/social-study.mjs`): Sonnet reads the still
   pictures, the sheets, the embed facts and the kept/unverified lists and
   writes the report in the house headings: facts,
   hooks, visual quality, cadence, what performs, weaknesses, the bar to
   beat. Output `study-report.md` and `run-log.json` with cost per step.
5. **Fallbacks, in this order**: fewer than 6 posts or a changed embed:
   ScrapeCreators (owner's call, about 0.01 dollars a profile); the
   client connects Instagram anyway (4ul), so after payment Business
   Discovery on our own app (4ic) gives the competitor numbers, views
   included, with no scraping.
6. **Limits to state in every report**: 6 newest posts only, no reach,
   no comments text, TikTok counts only, sound as heard by Gemini and
   unverified.
7. **Hand-off**: report text is written for the briefing agent; it must
   not claim more than the page shows.

Run on a public profile: `node tools/social-study.mjs --ig <handle>
[--fb <page>] --out <dir>` (needs Playwright, `claude`, ffmpeg and the
fal credential). Filed: `social-study/live-run-bakery-A/` and
`live-run-clinic-A/` (see Revision).

## What is blocked

- Google key: none in the session, so Gemini ran through fal. If the
  owner wants Google direct (4ud), a key is needed.
- TikTok videos: no own-means route found; ScrapeCreators or similar.
- Facebook plugin: 3 of 6 pages; others need a correct page address.
- One model run each, one profile for the bake-off; the live run adds
  4 reels. Sound claims by Gemini could not be checked by anyone here.

## Revision after review (LEDGER 4ox, 4ot)

The frame check above broke the owner's rule that no Claude call
receives frames cut from a film. It is removed: the tool has no frame
cutting, `sampleFrames` is gone, the 4ox test passes, and the first
live run's files (salon A) are deleted from the repository. The
Sonnet-on-frames numbers above stay as the record of the first
bake-off only.

**What replaced it.** Gemini watches each reel twice (two independent
passes, each the 4ou/4oy sheet by `describeVideo`). A quoted text or a
year is kept as fact only if both passes make it or the embed
(caption, audio credit) holds it; the rest is passed to Claude as
unverified (`tools/social-study-agree.mjs`). Claude reads the still
pictures, the sheets, the embed facts and those two lists.

**Gateway.** Claude: `claudeAsk` (`tools/lib/study-claude.mjs`, job
INT-social-study, service social-content, role marketing-analyst).
Gemini: `describeVideo` with the Google door where a key exists; here
the seam `falAsk` (`STUDY_GEMINI=fal`, `NODE_USE_ENV_PROXY=1`) sends
the same sheet prompt through `gatedFetch` to fal's
`openrouter/router/video` with `google/gemini-3-flash-preview`. fal's
own `video-understanding` was tried first and cannot do it: it is a
fixed summary format, it ignores the sheet prompt, and caps a prompt at
5,000 characters (the sheet prompt is about 6,000). The model of the
first bake-off, gemini-2.5-flash, is no longer served there.

**Gateway fixes in scope.** `usage-kind.mjs`: a short allow list
(`WATCHERS`: `fal-ai/video-understanding`, `openrouter/router/video`)
sorts a fal model that only watches as a model, so the pre-make
checklist is not asked; a generation model with "video" in its name
keeps the video kind. `render-plan.mjs`: the same two are not renders,
so no plan id is demanded. Planted tests in
`tools/usage-kind-watch.test.mjs`. Registered: `org/gen-loop-skip.json`,
`tools/lib/order-call-sites.mjs`.

**Tests.** The five repository tests that failed pass. Full tools suite
after `pnpm install`: 4904 pass, 8 fail; of those, mine were 4 (call
site lists, order call sites, reference consumers, my own planted test),
now fixed; the rest are others' (a pool copies map, a gen-loop fixture,
a timing test); the rules-register sweep was regenerated.

**Re-measure of the check** (`remeasure/agreement-check.json`, 2 reels of
restaurant B, 2 passes each, truth read by hand). Reel 1: 6 of 8 true
texts kept, 2 true ones left unverified (the passes quoted them in
different pieces), 0 false claims kept. Reel 2: 2 of 3 true texts kept,
1 left unverified, 0 false kept. Honest limit: with the newer Gemini the
fabrications of the first bake-off (a wrong year, shirt brands, lyrics)
did not recur in these 4 passes, so the check kept no false claim
because there was none to catch; it cost a few true claims as
unverified. It is a net, not yet shown to catch a live invention. The
planted tests show it does.

**Live runs again** (no cap, 4ui). Reports and run summaries are in
`live-run-bakery-A/` and `live-run-clinic-A/`.
- Bakery A: 6 posts, 4 reels, all 8 passes valid (11 fal calls, 0.058
  dollars as fal reports it). Sonnet report 0.144 dollars.
- Clinic A: 6 posts, 3 reels, but the sheets of all 3 reels were
  refused by the sheet rules after 4 tries each (a missing "baked or
  overlay" word, a 423-word note against 600, chatty non-JSON): 27 fal
  calls, 0.206 dollars, and the report went out with no sheet for them,
  marking that. Sonnet 0.171 dollars.
- Expected per profile: about 0.10 dollars Sonnet. Actual 0.14 and 0.17
  (flag, +40 to +70 percent). The gateway's estimate said 0.72 for each
  call (the door puts about 172,000 input tokens of pool in front of the
  call) and the real bill was a fifth of that: the estimate, not the
  spend, is what is out of line. Gemini: 0.06 and 0.21 against about
  0.05 expected; the clinic case is the redo cost of refused sheets.
- The embed route returned only 2 posts on one extra run (a third
  attempt on bakery A), so it is not fully reliable.
- The first full run (before a fix to the quote reader that finds
  single-quoted texts) kept only 2 reel claims; after the fix the
  measure above holds.

