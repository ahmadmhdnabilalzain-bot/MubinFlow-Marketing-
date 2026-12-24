# Back-translation: when to run it and how

Verified: 2026-12-14

Read when a piece of Arabic must say exactly what an English (or
other) source says and a wrong reading has a cost: a consent line, a
price condition, a medical warning, a contract clause. The method
finds meaning drift that a fluent read of the Arabic hides. It does
not suit adverts or slogans, where the Arabic is meant to differ.

## Map

- The method; what is compared; who may back-translate; the cost;
  results; Choosing.

## The method

1. Fix the source text and the Arabic. Freeze both; no edits during
   the check.
2. A second reader who has not seen the source translates the Arabic
   into the source language, sentence by sentence. The ISO 17100
   steps (translation, revision by a second person, review,
   proofreading) are the frame; back-translation is a review-step
   technique and not one of the standard's required steps
   [S10005].
3. Compare the back-translation with the source by meaning unit, not
   by word: a number, a name, a condition, a negation, a verb of
   obligation (`يجب`, `يمكن`, `قد`), a quantifier.
4. For each difference, decide: Arabic is wrong (fix), back-translation
   is loose (note), or the source is ambiguous (query the client).
5. Re-run the unit only when the Arabic changed in a way that moves
   meaning.

Rule: the back-translator never sees the source. Starting point: the
agent runs it as a fresh pass given only the Arabic, in a new session
with no source in context. Depart when the piece is under five
sentences and the pair can be read directly; use
[bilingual equivalence](../../playbooks/review-bilingual-equivalence.md).
Trap: giving the back-translator the source "for context"; it then
confirms the match and the check proves nothing.

## What is compared

Meaning units that carry cost, ranked [judgment]:

1. Numbers, units, dates and currency.
2. Negation and scope (`لا`, `ليس`, `غير`, `إلا`).
3. Obligation and permission (`يجب`, `يحق`, `يجوز`, `يمكن`).
4. Conditions and exceptions (`إذا`, `ما لم`, `باستثناء`).
5. Names of parties and products.
6. Tone words only after the rest.

A back-translation that differs only at level 5 is accepted. A
difference at levels 1 to 3 of the
[severity ranking](../../frameworks/severity-ranking.md) blocks.

## Who may back-translate

The agent may run the pass, with two limits:

- It is the same model family that may have produced the Arabic. A
  shared blind spot passes both ways. For levels 1 to 3 content, the
  back-translation is a second signal, never the only one, and the
  client's adviser confirms the result.
- It cannot judge law. A clause the law words in a set way is checked
  against the law's own Arabic, see
  [legal notice Arabic](../g4/legal-notice-arabic.md), not by a
  back-translation.

## The cost

Roughly double the translation effort for the unit [judgment]. Spend it
where a wrong reading is expensive: a consent form, a price footnote, a
safety line. Skip it for an advert body, a caption or a slogan; use
a bilingual review or the
[transcreated advert review](../../playbooks/review-transcreated-advert.md).

## Results to record

Per unit: the Arabic line, the back-translation, the source line, the
class of difference (none, loose, drift, source ambiguity) and the
action. A table of five columns kept short. A form rejected for good
goes under Words not used on the brand sheet (see
[name form and the why-not record](name-form-choice.md)).

## Choosing: back-translation, bilingual review or panel

- Consent, price condition, warning: back-translation, then adviser.
  Why not bilingual review alone: the reviewer sees the source and
  reads the match in.
- Product page, brochure body: bilingual review. Why not
  back-translation: it doubles the work and loses nuance.
- Advert, slogan, headline: transcreated review. Why not
  back-translation: the Arabic differs by design, and a back-
  translation would report false drift.
- A disputed word: a sample panel
  ([samples and panels](../../frameworks/samples-and-panels.md)). Why
  not back-translation: it checks meaning, not preference.

Fits: regulated and costly text. Does not fit: creative copy.
