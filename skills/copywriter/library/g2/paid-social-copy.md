# Playbook: paid social text fields

Verified: 2026-12-13

## Trigger

A `creative-brief` or `paid-media-plan` asks for Meta, TikTok, Snapchat
or LinkedIn ad text. Search ads stay in
[paid ad copy](../../playbooks/paid-ad-copy.md) ; this file adds what social
fields
need: a first line that survives truncation, a field map, and a
creative-and-text pair.

## Inputs

`creative-brief`, `paid-media-plan`, the creative the text sits with
(image or video, with its first three seconds), the offer and its
conditions, the claims log, and the landing page.

## Steps

1. Read the limits for each placement in
   [platform specs](../../../platform-specs/SKILL.md): Meta primary text
   125 characters shown before "see more", headline 40 on Instagram
   feed and 27 on some Facebook placements; Reels primary text 44;
   LinkedIn introductory text 150 and headline 70; Snapchat headline 34
   [S5709]. TikTok: ad text up to 100 English characters, 4 to 60
   recommended so it is not cut [S5714]; captions show four lines
   then "see more"; non-Spark text carries no links or hashtags
   [S5709]. Done when each field has its limit and the date read.
2. Choose the job of the text. Text beside video carries the offer and
   the next step; the video carries the story. Text over a static image
   carries the claim the image cannot. Done when each ad names what the
   creative says and what the text adds.
3. Write the first line as the whole ad: it must stand alone before
   "see more", and carry the benefit or the offer, not the brand's
   history. Done when the first 125 characters (Meta) or first 60
   (TikTok) read as a complete message.
4. Write the body: one reason, one proof, one step, in that order
   ([structures](../../frameworks/copy-structures.md)). Done when each ad
   has exactly one call to action.
5. Write headline and description as the click prompt: the
   thing the buyer gets by clicking, with price or condition if there
   is one ([offer frames](offer-and-price-framing.md)).
6. Write the variants as a test: change one variable (angle, offer
   frame, proof) per test
   ([testing copy](../../frameworks/testing-copy.md)).
7. Where the brief asks for Arabic (ads are English otherwise), write it
   as its own text: nouns or brand "we" for a mixed audience
   ([address and gender](../../frameworks/arabic-address-gender.md)). Check
   truncation in the right-to-left preview.
8. Run the limits and claims check, then the pre-handoff list.

## The field map

| Field | Job | Rule |
|---|---|---|
| Primary text / caption | Hook, reason, step | First line complete |
| Headline | The click prompt | Offer or outcome, no brand-only |
| Description | Condition, second proof | May not show: no lone condition |
| Call-to-action button | The step | Match the page; "Book" if it books |
| Name / handle | Who | Short, as on the licence |

A condition (price basis, date, "from") sits in a field that always
shows, not only in one that platforms may drop
([price with a condition](../../playbooks/paid-ad-copy.md)).

## Per-platform voice

- Meta feed: a plain sentence, a number, a verb. Emoji only where the
  brand uses them.
- Reels, TikTok, Snapchat: speak as the creative speaks; text is a
  caption to the video, not a second ad; the first line repeats the
  hook of the first three seconds.
- LinkedIn: a business reason in the first line (cost, time, risk); no
  slang; long text is allowed but the first 150 characters decide.

## Quality gate

- Every field within its limit with a margin; first line complete.
- One call to action per ad; text and creative tell one story.
- Claims in the log with proof rung; the offer shows its condition.
- Arabic reviewed against [Arabic review](../../checklists/arabic-review.md).
- Variants differ on one stated variable.

## Failure modes (traps)

- A first line that begins "At [brand], we ..." and is cut.
- Text repeating the on-screen words exactly.
- A condition only in the description.
- A hashtag or link in a TikTok caption that the format bans.

## Choosing

- Awareness goal, cold audience: a hook and a scene; no price. Not a
  discount.
- Conversion goal, warm audience: offer, proof, condition, step.
- Lead generation: name the exchange (what they give, what they get),
  and the next contact; see
  [data wording](../../../compliance/data-protection.md) .
- Retargeting: answer the objection that stopped the visit
  ([objection mining](objection-mining.md)).
- Boosting an organic post (Spark or boost): the caption is already
  written; edit only the first line and check it still fits.

Why not one text for all: a field limit, a culture of the platform and a
buyer's state differ; a single text fits none well.

## Worked example

[Paid social for Rimal Roastery](g2-paid-social-rimal.md).

Output: the field map per placement with counts, the variants table,
the claims log, the Arabic block. Effort: two to four hours for a
four-ad test.

Guidance for marketers, not legal advice; confirm with the regulator or
counsel before acting.
