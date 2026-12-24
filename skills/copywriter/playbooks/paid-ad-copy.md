# Playbook: paid ad copy with a variant matrix

Verified: 2026-12-06

## Trigger

A `creative-brief` or `paid-media-plan` asks for ad text for search,
social or video placements.

## Before the copy leaves you

- Write from the Ambition first (LEDGER 4rb): the headline and the
  first line of the primary text carry the client's big Ambition for
  the product, before any offer, price or cost line.
- Every Arabic line goes out with its English gloss and its Arabic
  gate record (4me), in formal Modern Standard Arabic unless the client
  asked for a dialect (4rh). A line
  with no gloss or no record is not handed off.
- Never invent a price or a discount: an ad carries only a price the
  client holds. Our own prices are not ad copy.

## Inputs

`creative-brief`, `creative-direction`, `paid-media-plan`
(structure, audiences, budgets), `keyword-map` (search),
`landing-page-spec` (the page the ad lands on), audience and offer
from the brief, and the claims the client can prove.

## Steps

1. **Read the limits first.** Open the `platform-specs` entry for each
   placement ([platform specs](../../platform-specs/SKILL.md)) and
   list field names and limits in the deliverable header. Done when
   every field you will write has a limit beside it.
2. **Set the stage and the angle list.** Using
   [awareness stages](../frameworks/awareness-stages.md) and customer
   phrases ([voice of customer](../frameworks/voice-of-customer.md)),
   write four to six angles: price, speed, trust, convenience,
   outcome experience, risk reversal. Done when each angle has one
   customer phrase behind it.
3. **Build the matrix.** Rows are angles, columns are placements. For
   each cell write the fields. Variants in one test differ on one
   variable ([testing copy](../frameworks/testing-copy.md)). Done when
   every cell has text, a count and a variable label.
4. **Search specifics.** A responsive search ad needs at least 3
   headlines and 2 descriptions and takes up to 15 and 4 [S11].
   Assets combine in any order, so each headline must read alone
   and with any other. Write assets across types: query-match,
   benefit, proof, offer, CTA, location. Google advises against heavy
   pinning and, if pinning, 2 to 3 assets per position [S11]. Put the
   keyword in at least one headline, and in two where it reads
   naturally [judgment]. Each asset carries a different message:
   share only the keyword and the place name across assets, so
   there is no gimmicky repetition [S7]. Done when each asset has its
   own message and a type label.
   For Meta primary text, headline and description fields, and for
   WhatsApp template limits, read `ads/` and `quick-reference.md` in
   the [platform specs](../../platform-specs/SKILL.md) pack and
   restate no numbers.
4a. **Price with a condition.** List the price, its condition and the
   legal line the client holds. If the condition would not be read with
   the price (a "from" price, a finance or credit condition), do not pin
   the price in one headline and the condition in another. Write two
   versions: the price in descriptions and on the page with the
   condition beside it, headlines carrying the benefit; and a
   price-in-headline version held for the client's lawyer. Ask the
   lawyer through the account manager whether the short form is allowed;
   ship the first meanwhile. Count both languages against the limits,
   and count what each pin costs. Done when both versions, the pin cost
   and the lawyer question are in the deliverable. Worked case:
   [car hire](../examples/car-hire-price-condition.md).
5. **Social specifics.** The first line carries the thought; the
   truncation point comes before the second line on most feeds, so
   test the first 125 characters as a standalone ad [judgment]. Match
   the creative: if the image says the offer, the text adds the
   reason. Done when the first line works with the image removed.
6. **Video specifics.** Write the first-line hook, the on-screen text
   and the end-card line together with the script
   ([video scripts](video-and-reel-scripts.md)). Done when the
   message survives with sound off.
7. **Policy pass.** Run the
   [claims and policy checklist](../checklists/claims-and-policy.md).
   Check wording against
    [policy-safe wording](../frameworks/policy-safe-wording.md).
   Done when every claim has a log row.
8. **Landing match.** The ad's promise, offer and wording appear in
   the first screen of the landing page. If not, flag a mismatch for
   the CRO Specialist or fix the ad. Done when you can point to the
   line.
9. **Write the test plan.** Which cell is the control, what the
   challengers change, what metric decides. Done when the PPC
   Specialist can load the matrix without questions.

## Static, offer and social-proof ads

For big-type statics, us-versus-them, listicles, review cards, offers
and founder notes, write inside
[static ad copy formats](../frameworks/static-ad-copy-formats.md).
Refuse the tricks in [copy rejections](../frameworks/copy-rejections.md)
and offer the replacement. For quotes and counts, apply the social
proof rules in [specificity](../frameworks/specificity-proof-claims.md).
Rival copy seen in the Meta Ad Library is idea input only: the Library
shows no results or spend for commercial ads [S110].

## Decision points

- **Many variants, small budget**: with AED 18,000 a month across a
  few campaigns, run three angles, not six. More assets fragment data
  [judgment].
- **Dynamic keyword insertion**: use only where the keyword reads
  naturally in every case, and never for restricted or sensitive
  terms; otherwise write the keyword by hand.
- **Offer ad**: make the deal the biggest element, show what is
  included, state the deadline; the "was" price must have been charged
  before, with dates on file. Real deadline, real stock, or silence
  [judgment]. For a percentage off a recommended price shown without
  VAT: put every price on what the customer pays, with the client's
  5 per cent VAT where the client charges it.
  VAT applies to the selling price, never to the recommended price.
  Read `scripts/price-base.mjs` for the saving against the shelf price
  the customer would have paid. If that is a fraction of the headline
  percentage, drop the claim or restate it on the VAT-inclusive basis;
  the "was" price keeps its dated proof. Worked case:
  [furniture offer](../examples/furniture-offer-vat.md).
- **Price with a condition**: a "from" price or a finance condition
  stays beside its condition; step 4a.
- **Founder note ad**: only with a true reason and a written
  approval from the signatory; otherwise run the offer plainly.
- **Price in the ad**: include it when price is the objection and the
  client will honour it; add dates and conditions
  ([UAE](../uae.md) for permits).
- **Superlatives**: "best" or "first" may stand only with proof in the
  claims log and its source; otherwise state the fact. Google's
  misrepresentation policy bars
  inaccurate claims and improbable outcomes [S8]; TikTok restricts
  absolutes and before-and-after effect claims [S18]; LinkedIn
  requires factual support for claims [S20].
- **Personal-attribute wording**: Meta does not allow ads that assert
  or imply a person's health, finances or similar attributes, so
  write "Laser hair removal in Jumeirah", not "Tired of your
  embarrassing hair?" [S12].
- **Arabic ads**: write natively, not from the English
  ([Arabic copy](arabic-copy-and-transcreation.md)). The help page says
  characters in double-width languages (Korean, Japanese, Chinese)
  count as 2 and does not list Arabic [S11]; read the current counting
  rule for Arabic in `platform-specs` and check in the ad preview.

## Quality gate

- All fields inside limits; all claims logged; matrix labelled;
  the page matches; the Arabic checklist passed.

## Output

A `copy-deliverable` ([template](../templates/copy-deliverable.md))
with the matrix as the Copy section.

## Failure modes

- Ten headlines that are one headline reworded; the platform has
  nothing to combine.
- Every asset front-loaded with the brand; none carries a benefit.
- Copy approved in a doc, truncated in the placement: always view the
  preview.
- Ad promises "free quote" and the page asks for payment details.

## When results are bad

1. Read search terms or audience first: is the wrong person clicking?
   Fix targeting before copy.
2. Check ad-to-page match.
3. Look at asset-level ratings and the lowest performing angle;
   replace it with a new angle, not a reworded one.

## Effort

A six-cell matrix with Arabic: one working session for a senior;
allow a second for the claims log and revisions.

## Responsive search ads: serving behaviour that shapes the copy
(Vendor's help page, read 2026-12-14 [S12410]. Limits are in the
platform-specs pack; they are not repeated here.)
- A headline can be shown at the start of the description, and up to two
  unused headlines can appear as link-style assets below the ad; a
  description line can serve there too. So every asset must read alone,
  with no dependence on its neighbour.
- Assets from another ad in the same group can borrow your text.
  Sensitive verticals are not eligible for this [S12410].
- Pinned text in headline position 1 or description position 1 always
  shows; headline 2 is Search only (it may not show on Display);
  position 3 or description 2 is not guaranteed. A legal line that
  must show every time goes in headline 1 or description 1
  [S12410][S36610].
- Pinning cuts the combinations the system can test, so the vendor
  does not recommend it for most advertisers; if used, give each position two or
  three different assets, never near-identical ones [S12410].
- Editing or removing an asset can change what serves and may hurt
  results; change one asset family at a time and note the date.

## Methods
1. **Asset families.** Write 4 families (keyword, benefit, proof, call
   to action) and 3 to 4 headlines each; check that any three, in any
   order, read as sense and make no false claim together.
2. **Cross-read test.** List the 20 most likely trios (one per family)
   and read each aloud in both languages. A trio that promises
   something the client cannot do is removed at the asset.
3. **Pin by duty, not habit.** Pin only a legal line, a brand name where
   policy requires it, or a price condition (step 4a). Everything else
   stays free.
4. **Read the asset report** after 2 to 4 weeks and 30 or more clicks
   per asset; retire the lowest, keep the idea, change the wording.
   Trap: judging a headline that had little exposure `[judgment]`.

## Traps
- Headlines that repeat each other: fewer combinations, no learning.
- Pinning everything: the system tests nothing.
- A disclaimer in a headline that may be dropped.
- Arabic and English assets in one ad: keep a language per ad.

## Choosing
- Free assets: fit most accounts and any claim that holds in every
  combination; do not fit legal or price conditions (pin those).
- Pinning two or three per slot: fits a brand or compliance line; does
  not fit testing messages (it narrows what the system can try).
- One RSA per group: fits a small account; two with different final
  pages fit a group with two intents. Choose by volume and by whether
  the final pages differ.

Sources: [S12410].
