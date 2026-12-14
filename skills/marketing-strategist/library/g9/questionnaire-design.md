# Questionnaire design and Arabic fielding

Use when writing any survey. Not for in-depth interviews (read
[interview method](interview-method.md)).

Verified: 2026-12-14 (Pew Research Center's survey-writing guide read
that day [S18301]).

Decision rule: one idea per question, neutral words, balanced answers,
pilot with five people in each language before launch.

## Writing rules

1. One question, one idea: split double-barrelled items such as "how
   satisfied are you with price and quality" [S6426].
2. Neutral wording: no loaded words; no "do you agree that X is
   excellent".
3. Agreement statements invite yes-saying (acquiescence), more in some
   groups; prefer a direct question with specific answers [S6415] [S6426].
4. Balanced scales: equal positive and negative steps, a clear middle
   and an "I don't know" for people who truly have no view.
5. Order: general before specific; unprompted before prompted; keep
   sensitive items for the end; rotate lists.
6. Length: under 10 minutes on a phone, about 20 questions.
7. Open questions: two at most; they are coded later by theme.
8. Screening first: category buyer, age band, area of residence.
9. Open or closed: the same issue question gave 58 percent "the
   economy" when it was offered as a choice and 35 percent when asked
   openly, so run an open pilot first, then build closed options from
   the common answers [S18301].
10. Option order: order and count of options shift answers; randomise
    lists of names, but keep ordinal scales (good to poor) in order
    [S18301].
11. Split test: write two forms and give each to half the sample when
    a wording choice matters; to track change, keep the wording and
    the position in the form the same [S18301].
12. Pretest: cognitive pretest with five people per language, asking
   them to say what each question means in their own words [S6426].

## Arabic and bilingual fielding

1. Write in Modern Standard Arabic with plain, short sentences; do not
   write in spoken forms, which vary between communities.
2. Translate by two people: one translates, one translates back, and
   the editor settles differences with the strategist. Use the
   Arabic editor agent for review.
3. Right-to-left layout: check scale direction, numerals (state the
   numeral style once, use it throughout), and that each option stays
   on one line on a phone.
4. Offer a language switch on the first screen; log which was used.
5. Compare results by language only if both groups are large enough;
   otherwise report them together and say the mix.
6. Do not put brand or religious sensitivities in examples.

## Release gate for an Arabic questionnaire

Run before any Arabic survey goes to a panel or a list. Each check
passes on evidence, [judgment] unless a source is shown. The agency
releases nothing to real people alone: the client's authorised user
releases (see the pack's Acting alone).
1. **Frozen pair.** The English and Arabic forms are frozen with version
   and date; each question has an id in both. Done when no later edit
   is possible without a new version.
2. **Independent back-translation.** A reader who has not seen the
   English translates the Arabic back; differences are listed by
   meaning unit: number, negation, scale words, time frame, quantifier
   ([back-translation](
   ../../../arabic-editor/library/m1/back-translation.md)). Done when
   every difference is settled and re-run if meaning moved.
3. **Scale words checked by Arabic editor.** The ends and middle of each
   scale read as balanced in Arabic; "somewhat" and "quite" are not
   swapped by the translator. Done when the editor's note is on file.
4. **Digits and direction.** One digit family, answer options on one
   line on a phone, right-to-left preview of every screen. Done when
   screenshots from a phone are on file.
5. **Cognitive pretest in Arabic.** Five people in the Arabic version
   say each question in their own words [S6426]. Done when no question
   is read two ways by two people, or it is reworded and re-tested.
6. **Same logic both languages.** Skips and quotas give the same path;
   a test respondent runs both forms. Done when the two exports match
   column for column.
7. **Release.** The client's user signs the frozen forms and the date.
Fail rule: a failed check holds the release; the form is not "nearly
ready". Worked: the Arabic reads "كثيراً" for "somewhat" at the scale's
fourth step, a back-translation shows "very"; fixed, retested, then
released.
Not read today: a primary source for the translation method (the WHO
and survey-research translation guides were unreachable); the gate
stands on the pack's own back-translation and pretest files.

## Tools

Google Forms: free, simple, limited logic. LimeSurvey (open source,
GPL): rotation, quotas, branching, right-to-left languages; self-hosted
and the managing-director agent settles hosting. Paid platforms and panels
go to the managing-director agent, who settles under the standing
rules.
Not run here: no survey was fielded in building this file.
Trap: a question the respondent cannot answer in the order given.

## Choosing

- Short phone survey in two languages: fits most consumer questions.
- Interviews first, survey after: fits an unknown topic; do not field a
  survey on a topic you cannot yet word.
- Intercept or phone: fits groups hard to reach online; costs more.
- Two-form split: fits a wording that could sway the result (a price,
  a claim); halves each sample, so it needs the larger one.
Why not the others: a long survey in one language loses the very groups
the client wants to reach.
