# Playbook: Arabic copy and transcreation

Verified: 2026-12-14

## Trigger

Any deliverable that needs Arabic, or an English text going into Arabic (or
Arabic into English). Inputs: `creative-brief`, `creative-direction`,
`brand-guidelines` (voice and Arabic register), the English source if one
exists, placement limits, and the gulf-reader's attested-usage check
(`../../gulf-reader/frameworks/attested-usage.md`).

## Steps

1. **Choose the route** per item: translate, localise, transcreate or
   write original Arabic
   ([localisation and
    transcreation](../frameworks/localisation-transcreation.md)).
   Done when each field carries its route and reason.
2. **Fix the register** (MSA, light Khaleeji, or Khaleeji; a website is
   always MSA, ledger 4ke) and the address form from the voice guide
   ([Arabic craft](../frameworks/arabic-craft.md)). Open the [Arabic
   review checklist](../checklists/arabic-review.md) now, not at the
   end, and run it as you write. Done when the brief says who is
   speaking to whom.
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
7. **Check length**: translated text normally grows, short strings
   most (up to 10 characters 200 to 300 per cent, over 70 about 130
   per cent, in IBM's figures for European languages, read at W3C
   14 December 2026 [S17520]); no Arabic rate is given there, so
   count the Arabic against the placement (`platform-specs`) and never
   cut facts to fit. Google counts a character as one in Arabic as in
   Latin (only Korean, Japanese and Chinese count as two)
   [S17500].
8. **SEO layer**: Arabic title, description and h1 with natural query
   wording; confirm variants with the SEO Specialist.
9. **Seasonal wording**: use greetings from [UAE](../uae.md); never
   reuse last year's Eid text without checking dates.
10. **Attested-usage check**: finish the [Arabic review
    checklist](../checklists/arabic-review.md) with the gulf-reader's
    attested-usage check (`../../gulf-reader/frameworks/attested-usage.md`).
    Done when each item is signed or marked "not reviewed", with the risk
    stated.
11. **Re-sync**: if English changes after the Arabic is done, update the
    Arabic and re-review. Done when both versions carry the same
    version number.

## Decision points

- **A phrase fails attestation**: replace it with one that is attested, or the
  plainer Modern Standard line; ship nothing paid in Arabic with an unattested
  phrase.
- **Client supplies Arabic**: edit lightly for typography and
  consistency; do not rewrite their register without asking.
- **Machine translation as a draft**: allowed as a first pass only
  for facts; transcreate persuasive lines; review everything.
- **Medical, tax and legal Arabic**: translate, do not transcreate;
  the subject approver reads the Arabic too.

## Choosing

- Legal, medical or tax line: translate; the subject approver reads
  the Arabic.
- Slogan, hook or pun: transcreate, from the brief, not the English.
- Product facts and specifications: localise; keep numbers exact.
- Client-supplied Arabic: edit for typography, not register.
- Tight placement (a 30-character search headline): write the Arabic
  first at that limit, then the English; short strings grow most
  [S17520].

## Short on time

Nothing waits for a person (`LEDGER.md` 4cx, 4er). The automated path,
in this order; each step ships with its risk line:

1. The attested-usage sheet
   (`../../gulf-reader/templates/review-attested-usage-sheet.md`):
   two dated Emirati sources per risky word, or the plainer line.
2. Three blind readers, dated and marked "checked by automated readers".
3. Back-translation to plain English, matched line by line to the brief.
4. Script checks for digits and direction (see
   [digits and bidi](../../uae-market/digits-and-bidi.md)).

If a step cannot run in the time, say which, write the risk line, ship
the plainer line. Never write that a person checked it.

## When checks disagree

- The plainer Modern Standard line wins
  (`../../gulf-reader/frameworks/attested-usage.md`, step 4).
- Add one more automated read, or back-translate the disputed phrase.
- Record what each check can and cannot settle. A pass by one check is
  not proof of attested use; two agreeing reads with no source still
  leave the plainer line standing.
- A piece that fails twice is refused, never escalated to a person.
- Say the residual risk in one line next to the line you ship.

## Quality gate

Route labelled; register matches the guide; glosses attached; digits and names
consistent; fits the placement; attested-usage sheet recorded.

## Output

`copy-deliverable` with Arabic text, English gloss, route label and
reader-panel result for every field.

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
