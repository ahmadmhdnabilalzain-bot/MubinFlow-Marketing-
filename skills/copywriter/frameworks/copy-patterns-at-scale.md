# Copy patterns for a modular kit

Verified: 2026-12-14

## When to use it

Use it when a campaign is a system, not a single ad: the creative
director's campaign-system file sets the kit (one idea, many formats,
languages and audiences) and you must supply the words for every part.
Do not use it for fewer than about six assets, nor when each asset is a
different idea; then write each by hand. A kit that is too tight makes
dull words; a kit that is too loose makes a hundred different brands.

## The model: lock, slots, variants

1. **Lock**: what never changes. The brand name, the master line, the
   disclosure and legal lines, the tag. Written once, approved once.
2. **Slots**: the places where words differ: hook, proof, offer, call
   to action, sign-off. A kit has three to five slots; more and nobody
   can tell which slot caused a result.
3. **Variants**: the alternative words for a slot, each with an id, a
   language and a claim id where it carries a claim.

Count before you write: variants multiply. Four hooks, three proofs and
two offers is 24 assemblies. Write the variants, not the assemblies, and
test one slot at a time ([testing](testing-copy.md)).

## Rules for a module that can be swapped

- **Stands alone.** A module must read correctly after any module of
  the next slot. No "it", "this" or "they" that refers back to another
  module; no "and" or "but" starting a module.
- **Same person, same number.** Pick the address once for the kit (nouns
  or brand "we" for a mixed audience; masculine singular only when the
  client chooses it) and keep it in every variant. In Arabic, adjectives, verbs
  and pronouns agree with gender
  and number, so a hook addressed to "you (f.)" cannot sit above a body
  addressed to "you (m.)".
- **Claim and qualifier travel together.** The qualifier lives inside
  the module that carries the claim, in the same sentence, so no
  assembly can drop it ([claims](specificity-proof-claims.md)).
- **No dated words in an evergreen module.** Anything with a date,
  price or stock is its own module with an expiry date.
- **No repeats on assembly.** Where the platform joins modules (search
  headlines, dynamic text), the same word or phrase must not be the
  start of two slots, or the platform rejects or the reader sees an echo.
- **Write the tightest first.** Write each slot to the shortest limit it
  has to fit (the smallest primary text or headline in the plan, from
  [platform specs](../../platform-specs/SKILL.md)), then expand into the
  longer placements. A short line grown is stronger than a long line cut.

## Swap test

1. Lay the hooks in a column and the bodies in a row.
2. Read every crossing aloud, in each language.
3. Fail any pair that breaks grammar, repeats a word, contradicts a
   number, or changes the claim.
4. Fix the module, not the pair. Done when every crossing reads as one
   piece, or when the failing pair is struck from the allowed list
   with the reason.

A kit that fails for more than a fifth of crossings has the wrong
slots; redraw them [judgment].

## Arabic and English together

Write the kit for each language from the same slot plan, not by
translating variants. Keep the module id the same across languages and
add the language code, so a result can be read per concept
([measurement](../../measurement/SKILL.md) holds the id pattern). Arabic
modules are longer in the character count and shorter in the word count;
check the tightest limit in each language separately. In mixed layouts
the right-to-left run and Latin names need the handling in
[Arabic craft](arabic-craft.md).

## Platform assembly

Platforms assemble text from your modules on their own. Read 14
December 2026:

- **Google responsive search ads** take up to 15 headlines and 4
  descriptions, of 30 and 90 characters, plus two path fields of 15
  [S17500]. Any text may show in any order, so each must read alone.
  Pinning a line to headline 1 or description 1 makes it show in every
  ad; headline 2 is Search only (it may not show on Display); headline
  3 and description 2 are not guaranteed [S36610].
  Google does not recommend pinning for most advertisers and says to
  pin two or three variants to a slot, not one [S17500]. Use pinning
  for the lock (legal line, brand, and an offer, price or date that must
  stay exact) and nothing else.
- **Meta text generation** makes up to five variations of primary text
  and headline from your own, only from English, Portuguese or Spanish
  input, not in all regions, and gives no report per variation
  [S17501] (first read [S88]). Arabic modules are your own writing.
  Because there is no
  per-variation report, a test of one slot cannot be read in the
  generated ad; test with your own variants.
- Branding tone and blocked words can be set in Meta's tool [S17501];
  use blocked words for competitor names and banned claims.

So write every module as if it could sit under any other. Where an
offer, price, date or legal line must stay exact, pin it (Google), or
leave generated text off for that ad (Meta) and say so in the
deliverable [judgment].

## Choosing

- Under 6 assets, or one idea per asset: write by hand; no kit.
- A search ad with a mandatory disclaimer: pin it to description 1.
- A price that changes weekly: its own module with an expiry date,
  pinned only while it is current, checked on the date.
- An Arabic-only campaign on Meta: write all variants yourself;
  the generator is not offered for Arabic input [S17501].

## Module library

Keep one sheet per client; the deliverable names it.

- Module id, slot, language, text, characters.
- Claim id and the evidence date, or "none".
- Used in (asset ids), expiry date, status (live, paused, retired).
- Owner and the gate results that cleared it.
- Result note: the metric, period and size of the test that retired or
  kept it.

A module with an expired date is retired the day it expires, with no
exceptions; a module without a claim id may not carry a claim.

## Refresh

1. Wear shows as falling response while frequency rises
   ([measurement](../../measurement/SKILL.md) holds the thresholds and
   test statistics).
2. Replace one slot, normally the hook, and keep the proof [judgment].
3. Keep the lock fixed so the kit stays recognisable.
4. Record what changed and when, so the next reading is not guessed.

## Worked mini-example: Rimal Roastery, Ramadan kit (fictional)

Lock: "Rimal Roastery" and the line "roasted this week, at your door in
five days" (claim confirmed by Omar, operations). Slots and variants,
English first:

- Hook A: "Fresh is a date, not a word."
- Hook B: "Your iftar coffee, roasted this week."
- Hook C: "Gifting before Eid? Start with the date on the bag."
- Proof 1: "Roast date printed on every bag."
- Proof 2: "Roasted in Al Quoz, delivered across the UAE."
- Offer: "Ramadan box, AED 138." (a dated module: expires after Eid)
- CTA: "Order on rimal.example".

Swap test, a failing pair: Hook B "Your iftar coffee, roasted this week."
above Proof 1 "Roast date printed on every bag." works. But Hook C above
the Offer "Ramadan box, AED 138." fails after the offer date: the gift
hook now promises a box that does not exist. The fix is to give the
hook and the offer one expiry date, or to keep the hook evergreen.
Arabic variant of Hook A, written from the plan, not translated: "الطازج
تاريخٌ لا كلمة." (Fresh is a date, not a word.) Formal MSA, since the client
asked for no dialect; the module id differs only in language code.

## Failure modes

- Variants that quietly say different things, so a test measures the
  idea, not the words.
- An Arabic module that agrees with the wrong gender after a swap.
- A qualifier left in a different module from its claim.
- An expired offer still in the library.
- Platform-generated text that changes a price or a date.
- A kit with seven slots, so no result can be traced to a cause.

## When results are bad

Check in this order: which slot changed since the result moved (use the
library's dates), then the swap list for a crossing nobody read, then
the placement: the tightest limit may have cut the text. Only then
rewrite words. If every variant of one slot is weak, the slot is the
wrong job; return to the creative director.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
