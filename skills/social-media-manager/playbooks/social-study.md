# Playbook: the social study, the client and five rivals, post by post

## Trigger

A social package client is about to have a plan made (4ez, 4fa).
Before any plan, the study reads the client's own account (the last 30
posts) in full, against the five rivals the agency already
holds for the client's category. You do not search for rivals: they
come from the stored file `org/category-rivals.json`, the entry for the
client's own city. The assessment is the first look; this is the
whole read. Output: the study sheet, the visual report with stills,
and the bar the new work must beat.

## Inputs

The client profile (every product and offer read from the site, the
colours, the social links), the signed `client-brief`, the host's
public read of accounts and its video reader, the sizing.

## Take the five rivals from the stored list

1. Read the entry for the client's category in
   `org/category-rivals.json` for the client's city: five accounts, each
   with its handle, site, why it works and the post ids already studied.
   The study step picks it (`tools/social-study.mjs --category --city`,
   filed in `rivals.json`). None for that city: write "no entry for this
   city yet", then find and open five rivals of the sector in that city
   as part of this order's study and file them in the client's folder
   with the opened pages. Never invent one; if fewer exist, say so.
   Another city's list never stands in.
2. Check `asOf`. An entry older than 45 days is stale: ask the
   trend-analyst to refresh it (its playbook `refresh-category-rivals`)
   and wait for the strategist's signature before you use it.
3. Cite the entry and the studied post ids; re-read a rival post only
   where the client's gap needs it. Write the client's gap against
   the five, not a new rival search.
   When the client is the agency itself, also read Altara
   (https://altarasocial.ae), the direct rival the owner named on 23
   December 2026: public facts only, and no rival is named on a page.

## Download the last 30 posts of each account

The client's account and each of the five rivals: the 30 most recent
posts by date, reels included; a pinned post older than those 30 is
left out (4fa). The posts are downloaded and kept outside git, so each
generated piece can later be compared side by side with the exact
pieces it has to beat. The downloader reads public profiles signed
out and paced, with no log-in and no workaround of a wall; a wall is
recorded. Files are for study and comparison only, never republished.

## A report per piece

Each downloaded piece is read once and gets its own report, kept by
file fingerprint so nothing is read twice: the reference (account,
post address, date, fingerprint, stills at timecodes); what it is;
shot-by-shot structure; effects; sound (track, voice, effects,
loudness); text on screen; hook; cover; caption; visible results; what
works, what is weak, and the direction to beat it. Planning comes from
these reports, before anything is generated.

## Read everything, videos included

For each account, over its last 30 posts (and for a rival post you
re-read, the same way):

1. Read every post: date, format (reel, motion graphic, carousel,
   picture, story highlight), caption language, hook, call to action,
   product shown, visible counts, paid label.
2. Read every video through the host's video reader: a Gemini Flash
   note plus code-measured figures; no frames go to Claude (4or, 4ox). Where a
   video was not read, write "not
   read" and count it. Never write a quality verdict on an unread
   video.
3. Take stills: the cover, the first frame, one mid frame and the last
   frame of each reel; slide 1 and slide 2 of each carousel; each
   picture. Name the file by account, date and kind.
4. Record counts only as the host read them; never calculate by hand;
   public counts are "visible, not verified" and dated.

## Mark the faults

Score each post for these faults, yes or no, with the still that shows
it:

- Hook: no reason to stop in the first second; the product named
  before it is wanted.
- Cover: text too small for the grid, a cut-off face, a blank frame,
  a style unlike the grid.
- Pace: a cut every 6 seconds or more in a reel under 20 seconds;
  dead air.
- Picture: soft focus, crooked horizon, cluttered shelf, harsh flash,
  a stock look.
- Sound: no voice, unclear voice, a loud track over speech, silence
  where sound is expected.
- Text: spelling, Arabic lettering broken or reversed, mixed numerals.
- Craft: a transition that jumps, a colour that shifts between
  clips, an effect with no reason.
- Truth: a claim the site does not support, a price, a stock call.

## Gaps, repetition, dullness

Compute from the sheet, per account, and state the sample:

- Gap: a content type, a language, a product or a customer question
  that the account never covers (list from the site profile and the
  customers' questions, and tick).
- Repetition: three or more of the last 30 posts that share one hook
  or one layout; the same product shown the same way twice in the 30.
- Dullness: a first frame that does not move, or a first line that is
  the brand name; a feed where 70 per cent or more of posts are one
  format; no post a stranger would send to a friend.
- Cadence: posts a week; the longest silence in days.

## The visual report

One page for the client and one for each rival: the grid of the last
nine posts as stills, the three best and three weakest by the faults
and the counts, the gap list, and one sentence on what the account
does well. Then one comparison page by content type.

## The bar: beat both, in every content type

For each content type the plan will use, write the best the client has
made and the best any rival has made, then the bar:

| Content type | Attribute | Client best | Rival best | Our bar |
|---|---|---|---|---|

Attributes: hook, cover, pace and cuts, transitions, voice, effects,
animation, picture quality, Arabic lettering, captions. The bar is
stricter than the best of the two on at least four attributes and
equal to it on none that is weaker. A piece that only equals the best
rival, or the client's best, fails the bar and is reworked. Never
write a bar for a type the account will not make.

## The plan from the study

1. Plan the package ordered once (16 or 30 pieces a month). See
   [the content calendar](monthly-calendar.md).
2. Give each piece its type, hook and cover, and the gap it fills.
3. Hand each piece to scripting with its bar; the script says how it
   beats it.

## Quality gate

- Five rivals taken from the stored list, its `asOf` within 45 days;
  the client's 30 posts read in full or the "not read" count stated.
- Every video read or marked "not read".
- Stills named and attached; faults tied to a still.
- A bar for every content type in the plan.
- The plan never claims reach, saves or results for a rival.

## Failure modes

- Rivals from a neighbouring line (toys for a furniture shop).
- Judging a reel from its cover.
- A bar that restates the client's best.
- Copying a rival's best post instead of filling its gap.

## Worked example

[Mahd Nursery Furniture](../examples/social-study-mahd.md).

## Platform limits on the study (read 2026-12-14)

- Public counts only; insights (reach, saves, audience) are not public
  and Instagram's keep 90 days [S157]. The sheet marks each rival
  number as public or derived.
- Originality: a rival whose feed is mostly reposts is not a bar to
  beat; Instagram does not recommend such accounts [S15003].
- Label practice: record whether a rival labels its creator posts
  [S15005]; unlabelled rivals are a risk to copy, not a model.

## Advanced method: the bar

From the five rivals' last 30 posts take the median public engagement
per format and the best single post per format. The bar is the median
plus the best post's structure, never the best post's numbers alone. A
bar from the best posts only sets a target the client cannot repeat.

## Traps

- A rival chosen by name, not by line of business.
- Followers used as a proxy for results.
- Stills from the wrong posts.
- A rival with bought engagement in the set.
- A study stale after 90 days.

## Choosing (additional)

- A package client of any size: the whole study. Not a quick look.
- A rival with a very different scale: swap it. Not note it.
- A new account: the study sets the baseline bar for the first 90
  days.
