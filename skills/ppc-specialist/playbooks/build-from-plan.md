# Playbook: build a Search campaign from the plan

**Trigger.** A signed `paid-media-plan` names a Google Search
campaign, and you must turn it into an account.
**Inputs.** `paid-media-plan`, `measurement-plan`, the approved ad
copy from the copywriter, the client's final addresses.
**Output.** `campaign-build`
([template](../templates/campaign-build.md)) plus the dry-run print.

## The idea

Write the whole campaign as data first, ask the tool to say every
change it would make, and read that list like a contract. Nothing is
sent: the Google connector only reads, and the dry run only prints.
The client releases the build, so the list is what they sign. If the
list reads badly, the plan was wrong, and it is cheaper to find that
here than in the account.

## Steps

1. **Write the plan as data.** One campaign, its daily budget in the
   account currency, bidding and locations by their Google ids (UAE
   2784, checked in Google's tables of 2026-10-06 [S18810]); a Search
   campaign takes no language setting [S120]. Ad groups hold
   keywords, each with a match type, and at least one responsive
   search ad. Negatives and assets sit beside them. Done when the plan
   is the same as the signed `paid-media-plan`, line for line.
2. **Split by what the searcher means, not by keyword count.** One ad
   group per intent that deserves its own message. Each language the
   client chose has its own ad groups; where both, each is written in
   its own language, not translated word for word ([Arabic ad
   copy](../frameworks/arabic-ad-copy.md)). Brand terms live in their own
   campaign so they cannot hide a weak non-brand result ([brand
   bidding](../frameworks/brand-bidding.md)).
3. **Check the plan by hand** (no agent tool calls the dry run,
   [tools](../tools.md)). Look for every
   fault: a headline over 30 characters, a description over 90, fewer
   than three headlines or two descriptions, an empty or repeated
   line, a bad address. Fix the plan, never the limit. Done when no
   fault is left.
4. **Write the list of changes and read it top to bottom.** Campaign and ads
   start paused. Check the order (campaign, budget, ad groups, keywords, ads,
   negatives, assets), the daily budget against the signed cap, the match types,
   and that no broad match sits under a bid strategy with no conversion signal
   ([bidding](../frameworks/bidding.md)). Done when each line has a reason you
   can say aloud.
5. **Check tracking before the release request.** No conversion that
   reports the real outcome, no launch
   ([tracking check](tracking-check.md)).
6. **Send the list to the performance lead** with the plan. The build
   goes in as paused through `release_request`; switching on is the
   release, as in [Acting alone](../SKILL.md).

## Decisions

- **Ad limits are Google's, not ours to stretch.** A headline that
  needs 34 characters is a different headline. Cut the idea to its
  strongest word; do not drop a letter to fit.
- **Fewer ad groups win when volume is low.** Under about 30
  conversions a month a campaign cannot feed many groups
  [judgment]. Merge before you split.
- **Starting negatives are a guess.** Begin with the words that never
  buy for this client (jobs, free, course, the competitor's staff),
  keep them campaign-level, and let the weekly review earn the rest
  ([waste review](search-term-waste-review.md)). A long list on day
  one blocks searches nobody has seen.
- **Assets are part of the build.** Sitelinks and callouts have their
  own limits (sitelink text 25 characters [S16915]; description lines
  35 characters, both or neither [S18803]; callouts 25 characters
  [S18800]; all read 2026-12-14 and kept in [tools](../tools.md)); a
  build with none gives away page space. The dry run does not check
  them, so check by hand: no two sitelinks share link text [S18802], no
  callout repeats ad or sitelink text [S18801].
- **Say what the tool did not check.** It checks shape, not truth. Offer,
  price, claims and regulated wording are the quality reviewer's and
  the compliance pack's, not the dry run's.

## Read on the vendor page, 2026-12-14

- A responsive search ad takes 3 to 15 headlines of up to 30
  characters, 2 to 4 descriptions of up to 90, and two paths of up to
  15; a character in a double-width language counts as 2 [S16914].
- Google shows at least one headline and one description, in any order
  and combination, so each line must stand alone and pass in any
  pairing; pin only text that must appear (a legal line), to headline
  1 or description 1 [S16914].
- Unused headlines can serve as link assets, up to 2 in the same ad;
  an unused line from a sister ad in the group can serve too, pointing
  to that ad's final URL. Write every headline as a line you would
  stand behind alone [S16914].
- Sitelink text is limited to 25 characters (12 in Chinese, Japanese
  and Korean). At least 2 sitelinks are needed for them to show; 6 or
  more with descriptions raise Ad strength. Dynamic sitelinks stay on
  unless turned off, so check what Google adds [S16915].
- New Search campaigns include Search partners by default; the build
  writes the setting on purpose, not by inheritance [S18805]. Turn
  auto-apply recommendations off ([guardrails](../frameworks/guardrails.md),
  rule 8) and list what was on in the `campaign-build` [S18804].
- Google advises at least 2 responsive search ads per ad group, each
  with its own final URL and rated Good or Excellent for Ad Strength
  [S16914]. The check script's limits (30, 90, 3 headlines and 2
  descriptions) match the page.

## Quality gate

The printed dry run says ready; every change maps to a line in the
plan; the daily budget equals the signed one; the performance lead has
the list.

## Failure modes

- Treating a clean dry run as a safe campaign. It only says the shape
  is valid.
- Editing the campaign in the account after approval, so the signed
  list no longer matches what runs. Change the plan, run the dry run
  again, ask again.
- Copying a rival's headline set. It reads the same as everyone's.

## Effort

Two hours for one campaign, most of it in steps 2 and 4.

## Choosing

- List of changes first: fits every build; it is what the client signs.
- Search build from data: fits a plan of one or a few campaigns.
  Manual build in the interface: fits Performance Max or Demand Gen
  that the tool does not write; still record each setting in the
  `campaign-build`.
- Search partners off in the build: fits a small budget that cannot
  afford a test of traffic Google itself calls not always highly
  targeted [S18805]. On: fits an account with a placement report to
  read [S18806].
- Merge ad groups: fit under about 30 conversions a month. Split them
  only where each theme can reach its own volume.
