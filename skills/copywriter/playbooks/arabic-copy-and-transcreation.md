# Playbook: Arabic copy and transcreation

Verified: 2026-12-06

## Trigger

Any deliverable that needs Arabic, or an English text going into
Arabic (or Arabic into English). Inputs: `creative-brief`, `creative-direction`,
`brand-guidelines` (voice and Arabic register), the English source if one
exists, placement limits, and a native Gulf reviewer (the client's, or the
agency's).

## Steps

1. **Choose the route** per item: translate, localise, transcreate or
   write original Arabic
   ([localisation and
    transcreation](../frameworks/localisation-transcreation.md)).
   Done when each field carries its route and reason.
2. **Fix the register** (MSA, light Khaleeji, or Khaleeji) and the
   address form from the voice guide
   ([Arabic craft](../frameworks/arabic-craft.md)). Done when the brief
   says who is speaking to whom.
3. **Collect Arabic customer phrases**: reviews, WhatsApp, comments in
   Arabic, tagged with nationality when visible. Done when at least
   five Arabic phrases are logged, or the gap is flagged.
4. **Write the Arabic** from the brief and phrases. Where an English
   source exists, read it once for intent, then write without looking.
   Done when the Arabic could stand without a gloss.
5. **Write the English gloss** for each Arabic line: a plain meaning
   gloss, not a polished version; the Creative Director needs to
   check intent.
6. **Handle names and numbers**: Latin brand names stay as the brand
   writes them; choose digit family and keep it consistent; keep phone
   and price order left-to-right
   ([bidi rules](../frameworks/arabic-craft.md)). Done when a layout
   preview shows no reversed runs.
7. **Check length**: Arabic often needs more room; fit it to the
   placement (`platform-specs`) without cutting facts.
8. **SEO layer**: Arabic title, description and h1 with natural query
   wording; confirm variants with the SEO Specialist.
9. **Seasonal wording**: use greetings from [UAE](../uae.md); never
   reuse last year's Eid text without checking dates.
10. **Native review**: run the
    [Arabic review checklist](../checklists/arabic-review.md) with a
    native Gulf reader. Done when each item is signed or marked "not
    reviewed", with the risk stated.
11. **Re-sync**: if English changes after the Arabic is done, update the
    Arabic and re-review. Done when both versions carry the same
    version number.

## Decision points

- **No native reviewer available**: ship nothing paid in Arabic
  without one; for organic posts the Creative Director decides, and the
  deliverable states the risk.
- **Client supplies Arabic**: edit lightly for typography and
  consistency; do not rewrite their register without asking.
- **Machine translation as a draft**: allowed as a first pass only
  for facts; transcreate persuasive lines; review everything.
- **Medical, tax and legal Arabic**: translate, do not transcreate;
  the subject approver reads the Arabic too.

## Quality gate

Route labelled; register matches the guide; glosses attached; digits
and names consistent; fits the placement; native review recorded.

## Output

`copy-deliverable` with Arabic text, English gloss, route label and
reviewer status for every field.

## Failure modes

- English structure in Arabic words.
- A formal government register on a playful reel.
- Missing diacritics causing ambiguity in a rare word; add only where
  the reading would otherwise be unclear.
- Hashtags broken by spaces.

## When results are bad

Compare the Arabic variant's engagement with the English per
placement; read the comments for tone complaints; test a more
Khaleeji or more MSA variant, changing one thing.

## Effort

A bilingual caption set (12 posts): half a day, plus review time.
