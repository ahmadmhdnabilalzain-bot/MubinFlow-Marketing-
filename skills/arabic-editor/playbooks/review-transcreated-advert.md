# Review a transcreated advert against the English and the policy

## Trigger

A paid advert (search, social or video) has Arabic assets written or
adapted from an English advert, in a `copy-deliverable` or a
`landing-page-spec`.

## Inputs

- The English advert and the brief; the Arabic assets, each labelled
  translated, localised, transcreated or original.
- The platform's character limits and policy wording, from the
  platform specs and compliance packs.
- The Arabic brand sheet (`arabic-brand-sheet`).

## Steps

1. **Check each label.** An asset marked transcreated may differ from
   the English, since transcreation can replace the original and keep
   only its purpose [S22]; one marked translated may not. Done when each asset's
   label fits what it does.
2. **Run the equivalence review** (bilingual playbook) on the assets
   that must match: offer, number, qualifier, call to action.
2a. **Fresh-write test.** For an Arabic line that reads translated
   though it is grammatical, run the fresh-write test (machine-and-
   translated framework, "Fresh-write test"). The tells count runs on
   your text (`scripts/translated-tells.mjs`); done when the count, or
   "count not seen", is on the note.
3. **Check the limits.** Count Arabic characters against the limit;
   Arabic can run longer or shorter than the English string. [S10] A
   headline cut to fit may lose its verb: read it again after cutting.
4. **Check the policy wording** against the platform's own pages for
   Google, Meta and TikTok [S12][S25][S26] (TikTok's page did not render
   when read on 2026-12-10, so its wording is [unverified]) and
   the sheet: spelling and grammar accepted, punctuation used for its
   purpose, no phone number in the advert text, no claim the sector
   words forbid. [S12] Done when each asset is ticked against each.
5. **Test the combinations.** Responsive assets are shown in any order
   and pairing. Read each headline with each description, and each
   pair of headlines: address, gender and number must agree and the
   pair must not repeat. Done when no pairing breaks.
6. **Check the landing page** the advert points to, when Arabic: the
   same names, price and qualifier. Done when they match or a finding
   exists.
7. **Rank and write** with a result for each asset in the words of
   the [severity ranking](../frameworks/severity-ranking.md): pass,
   pass with fixes, return or escalate.

## Decisions

- An Arabic idea stronger than the English: label it original, keep it,
  tell the copywriter so the English can follow.
- A cut that cannot fit without losing meaning: return to the author
  for a new line, never trim in the review.
- A policy question the editor cannot settle (health wording): hand to
  the account manager with the compliance concern.

## Quality gate

Every asset has a label, an equivalence verdict, a limit count, a
policy check and a combination check.

## Output

A table in list form: asset, label, equivalence, limit, policy,
combinations; then the findings.

## Failure modes

- Passing each headline alone and failing the pair.
- Trimming Arabic by deleting the verb.
- A landing page that still carries the old price in Arabic.

## Effort

Two minutes per asset plus ten for the combinations of a set.

## Method of a senior, in more detail

Verified: 2026-12-14.
- **Judge a transcreated line against the brief, not the English
  words**: the test is whether it serves the same purpose.
- **Read every pairing** of a responsive set, in both orders.
- **Count after the last edit**, with the platform's own preview
  where there is one.
- **Check the landing page last**, because it is the thing most
  often left in the old state.

## More traps

- A headline with the verb cut to fit, so it becomes a label.
- A gendered form in a headline paired with a description in the
  other gender.
- A policy rule met in English but not Arabic (punctuation for
  emphasis, a phone number in text).
- A keyword insert that puts a Latin word at a line end.
- A price in the advert and a different one on the page.
- Two headlines that repeat the same idea in a pair.

## Choosing: label, keep, return or fix

- Label says translated, text differs: return the label or the text.
  Why not pass: the claim is that the Arabic carries the English.
- Arabic stronger than the English and true: label it original and
  tell the copywriter. Why not trim: a strong line is not a fault.
- Too long: back to the author. Why not trim in review: the editor
  does not rewrite headlines.
- Policy doubt on health or finance wording: the account manager
  with the compliance concern. Why not decide: the client's
  approver does.
