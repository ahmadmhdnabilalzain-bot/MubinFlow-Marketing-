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
A person releases the build, so the list is what they sign. If the
list reads badly, the plan was wrong, and it is cheaper to find that
here than in the account.

## Steps

1. **Write the plan as data.** One campaign, its daily budget in the
   account currency, bidding, locations and languages by their Google
   ids (UAE 2784, Arabic 1019, English 1000 [unverified]). Ad groups hold
   keywords, each with a match type, and at least one responsive
   search ad. Negatives and assets sit beside them. Done when the plan
   is the same as the signed `paid-media-plan`, line for line.
2. **Split by what the searcher means, not by keyword count.** One ad
   group per intent that deserves its own message. Arabic and English
   are separate ad groups, written in each language and not translated
   word for word ([Arabic ad copy](../frameworks/arabic-ad-copy.md)).
   Brand terms live in their own campaign so they cannot hide a weak
   non-brand result ([brand bidding](../frameworks/brand-bidding.md)).
3. **Ask for the dry run.** The plan check comes first and names every
   fault: a headline over 30 characters, a description over 90, fewer
   than three headlines or two descriptions, an empty or repeated
   line, a bad address. Fix the plan, never the limit. Done when the
   check says ready and lists no problem.
4. **Read the printed changes top to bottom.** Campaign and ads start
   paused. Check the order (campaign, budget, ad groups, keywords,
   ads, negatives, assets), the daily budget against the signed cap,
   the match types, and that no broad match sits under a bid strategy
   with no conversion signal ([bidding](../frameworks/bidding.md)).
   Done when each line has a reason you can say aloud.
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
  own limits (25 characters for a callout or a sitelink title, 35 for
  each sitelink line [unverified]); a build with none gives away page
  space.
- **Say what the tool did not check.** It checks shape, not truth. Offer,
  price, claims and regulated wording are the quality reviewer's and
  the compliance pack's, not the dry run's.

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

- Dry run first: fits every build; the print is what a person signs.
- Search build from data: fits a plan of one or a few campaigns.
  Manual build in the interface: fits Performance Max or Demand Gen
  that the tool does not write; still record each setting in the
  `campaign-build`.
- Merge ad groups: fit under about 30 conversions a month. Split them
  only where each theme can reach its own volume.
