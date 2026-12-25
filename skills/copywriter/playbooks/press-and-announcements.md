# Playbook: press releases and announcements

Advice only: not a service we sell.

Verified: 2026-12-11

## Trigger

News the client wants told: a launch, an opening, an appointment, a
partnership, a result. Inputs: `creative-brief`, the facts with their
dates and sources, the claims log, the quotes the client has said
they stand behind, the media list from the strategist. Placement,
journalists and sending are not yours.

## Studied work

- **Apple, "Apple Reinvents the Phone with iPhone", 9 January 2007.**
  The first sentence holds who, what, where and when in one go: the
  company, the product, the venue and the date, then what makes it
  news. The quote then says something a reader can repeat ("five
  years ahead of any other mobile phone") and the body is headed by
  plain bold subheads, one per product feature [S133]. Why it works:
  an editor who reads one sentence has the story; one who reads the
  second paragraph has the proof. Lesson: put the news first and let
  the quote carry the opinion, never the fact.
- **The inverted pyramid used by wire services.** Most important first,
  detail in falling order of importance, so any paragraph can be cut
  from the bottom [S135]. Method only.
- **Our own rule**: a release is honest and does not mislead; every
  fact carries a source and a date [judgment]. We claim no body's
  approval of our work.

## Facts that shape the work

- Gulf outlets publish in Arabic and English; the Arabic is a
  separate text written from the facts, not a line-by-line copy
  ([transcreation](../frameworks/localisation-transcreation.md)).
- Official names, titles and ministries are written exactly as the
  body writes them; protected terms are the same in both languages.
- Royal, religious, national and health content is avoided or
  qualified, never styled up
  ([policy-safe wording](../frameworks/policy-safe-wording.md)).
- Every number has a source and a date, or it is not in the text.

## Steps

1. **Find the news.** One sentence: what changed, for whom, and why it
   matters this week. Done when it names a change, not an intention.
2. **List the facts** with source and date in the claims log
   ([claim research](../frameworks/claim-research.md)). Anything
   without a record is out or marked uncertain.
3. **Write the first sentence**: who, what, when, where, in 35 words
   or fewer. Done when it works as a headline's longer form.
4. **Write the headline** in plain verbs, 7 words or fewer, no
   adjective the sentence has not earned.
5. **Order the body** by falling importance: the detail, the number
   with its source, the context, the quote, the boilerplate. Done
   when cutting any paragraph from the bottom leaves a whole story.
6. **Write one quote** that gives a reason or a view. Use only words
   the client has said they stand behind, put through the client's own
   approval. Never invent a quote for a named person. Done when the
   quote could not be moved to another company's release.
7. **Add the notes**: boilerplate of at most 60 words, contact
   channel, date, embargo line if the client set one.
8. **Where the client chose Arabic (5bf), write it** from the facts and
   the same order; set the address and register, then gloss it
   ([Arabic copy](arabic-copy-and-transcreation.md)).
9. **Run the gates**: the claims gate
   (`packages/engine/src/marketing/preflight-claims.ts`),
   `arabic compare` (`packages/engine/src/marketing/arabic-compare.ts`)
   for exact protected terms in both languages, and the Arabic gate (4me):
   the line passes or the piece goes back at most twice, then is
   refused. Done when both pass.
10. **Hand over** English, Arabic, gloss, claims log and the gate
    results, marked "checked by automated readers". The client confirms
    the quote and the facts before release (the client's own approval).

## Mistakes

- Burying the news under company history.
- A quote that repeats the headline.
- A number with no date.
- An Arabic text that mirrors English word order.

## UAE media rules page, read 2026-12-14 [S14126]
The government portal's media regulation page (dated 12 November 2025)
describes the role of the UAE Media Council (now the National Media
Authority, NMA; see compliance map-of-regulators), licence and permit
requirements, a public reporting platform with a category for
advertising content that is unauthorised or non-compliant, and the
telecom regulator's monitoring of online advertising including
medical products [S14126].
The page is a map, not the rule: advertiser and creator permits and
content standards sit in the compliance pack, and the client's adviser
confirms what a release needs.

## Methods
1. **Fact box first.** Who, what, when, where, number, quote, contact;
   each with its source and approver before any prose.
2. **Inverted pyramid.** The most important fact in the first sentence
   so an editor who cuts from the bottom loses nothing [S14111].
3. **Quote discipline.** A quote is the speaker's words, approved by
   them in writing; never written by the agency and attributed unseen.
4. **Embargo and timing.** Date and time in Gulf time; check against
   Ramadan hours and public holidays ([UAE calendar](../uae.md)).
5. **Chosen languages.** One release per language the client chose
   (5bf), from the same fact box; Arabic is written, not translated,
   then run through the Arabic gate (4me).

## Decision rules
1. No release without an approver and approval on file.
2. Figures and claims go through the claims log.
3. A sponsored or paid placement is labelled as the media rules and
   platform ask.
4. Regulated sectors: the regulator's wording rules apply to news too.
5. Nothing is "the first", "the largest" or "the only" without evidence.

## Traps
- A quote the speaker never saw.
- Superlatives with no proof.
- A release timed against a holiday announcement.
- Arabic and English with different numbers.
- A headline that promises news the body does not hold.

## Choosing
- Press release: fits news a journalist can use (launch, award,
  appointment); a blog post fits an update with no news value.
- Statement: fits a response to events; a Q and A fits a complex
  change.
- Exclusive pitch: fits one outlet and a strong story; a wide release
  fits a broad announcement.
Choose by what is genuinely new and who needs to read it.

Sources: [S14111], [S14126].
