# Playbook: assess a new client's words from outside

## Trigger

The `client-brief` is signed off and the host starts the assessments
chosen for this client side by side. You write `assessment-copy`; the Creative
Director signs it. No account of the client's is connected yet: you
work from the public face of the business and from the brief. The
assessment feeds the agency's recommendation, so it must say what you
saw, what you suppose and what you cannot know.

## Inputs

`client-brief` (signed): the site address, the links the client gave,
the languages, the sector, any named approver, the words the client
bans. Tools: `site_look` (the client's own pages, and links given at
intake, and nothing else) and the web tools (any public page, read, not
seen). Nothing from analytics, ad accounts or the client's inbox.

## Steps

1. Read the brief. List the addresses you may look at, the languages
   the business writes in, the sector (regulated or not) and the single
   goal the words serve. Done when the list is written and each address
   is either the client's own or a link given at intake.
2. Choose at most five pages, in this order: home; the page the goal
   depends on (booking, product, quote, enquiry); one service or
   product page; about; one page in the second language if one exists.
   Done when the pages are named. The count of looks is given with the
   task: spend it in this order, and when it runs out name the unseen
   pages under "Not assessed".
3. Look at the first screen of the home page on mobile, then desktop.
   Record what a stranger gets in five seconds: what is sold, to whom,
   and what to do next. Cover the logo and the menu and ask whether the
   headline alone says what the business sells. Done when one finding
   quotes the headline (at most seven words) and the page it sits on.
4. Take the words from the facts, not from memory: title, description,
   headings, button words, form labels. Count the claims in the first
   screen and a half that carry a number, name, place or date, against
   those that are adjectives only. Fewer than one specific per screen
   is thin [judgment]. Done when both counts are on a row of `looked`.
5. Read the buttons. A button that names what happens ("Book a
   consultation") beats one that names the act of clicking ("Submit",
   "Learn more"); two to five words, a verb and an object [judgment].
   List the button words on the page the goal depends on. Done when each
   is marked names what happens or does not.
6. Read the form text only: labels, hints, the words of an error if one
   shows, what the page says happens next. Field counts and layout are
   for the conversion assessment; note them only to hand over.
   Done when the form's words are quoted or the form is unseen.
7. Find the proof near the ask. Look for the nearest number, name,
   review, licence or date within one screen of the main button, and
   whether it is attributed and dated. A superlative with no source
   ("the best", "number one") is a claim risk: name it, grade it, and
   leave the legal reading to the client's approver
   ([claims](../frameworks/specificity-proof-claims.md)). Done when each
   claim near the ask is listed with its source or "none shown".
8. Hear the customers. From public reviews and listings (read, with the
   address) take up to ten verbatim phrases, ten if they exist, and set
   them beside the site's own words ([voice of
   customer](../frameworks/voice-of-customer.md)). Done when you hold
   the phrases or have written that you hold none.
9. Read one competitor page for each named competitor, at most two.
   They are `read`, never `seen`. Done when each names one promise the
   client does not make.
10. Test the voice. Read the home page, one inner page and the public
    profile bio. If a second person could have written each, say so.
    Voice drift between two pages you saw is observed; drift between
    channels you only read about is inferred.
11. Note, without judging, whether a second-language version exists and
    where it sits. Its quality belongs to `assessment-arabic`.
12. Grade every finding ([grades](#grading)), choose the opportunities,
    write "Not assessed" and "Do not", run the quality gate and send it
    to the Creative Director with the template.

## Grading

- **observed**: it is in a fact or a picture from a look in this task,
  and a row of `looked` names the page and the date. Quote it.
- **inferred**: it follows from an observed finding by a rule you can
  state in one sentence. State the rule.
- **assumed**: it comes from the sector's habits or from the brief, and
  you did not see it. Say so in the first words.

An observed finding with no row behind it is a defect, whatever it says.

## Decision points

- A fact `site_look` could not measure, or a page it refused, goes to
  "Not assessed". Never fill the gap from what sites like this usually
  hold.
- The client's own words about the site ("it is slow", "our Arabic is
  poor") are `given` at intake: record them, grade nothing on them
  until a look confirms or fails to confirm them.
- Three findings is the least. Ten is too many: a reader keeps three.
  Rank by what a customer meets first and what stands nearest the
  goal.
- The three opportunities are the three the client would feel first,
  each starting from a finding of high weight if one exists. One
  illustrative line of copy is allowed per opportunity, marked as an
  illustration; a draft is a `copy-deliverable`.

## What you never claim without access

- That a line converts, wins a test or loses one: no analytics, no test
  record. Say "weak against the five-second test", never "underperforms".
- What any ad, email or message says that you did not see; what an
  approved claims list holds; what the founder meant by the voice.
- That a claim is lawful, approved or unlawful ([compliance](
  ../../compliance/SKILL.md) and the client's expert decide).
- Anything about the Arabic text's quality or about how it reads aloud:
  that is the Arabic editor's.
- Any number about audience, reach, traffic or sales, and any promise of
  a result. The `effect` of an opportunity is in words.

## Coverage: the whole site

The host reads the client's site once, at intake, and gives the same
reading to every assessment: the pages its own map lists, by language
and kind, and a cheap read of each. Open it first with `site_survey`
(`coverage`, then `pages` by kind and language, then `reading` of each
page you judge from). Do not look again at a page the host holds; use
`site_look` only for what a reading cannot show: a picture, the phone
view.

State "read N of M pages" for each kind in `coverage`, with the host's
numbers; the host refuses numbers that are not its own. Judge from
every service page. Where the bound cut some, read the rest with
`site_look` and count them, or say in `notAssessed` which you did not
read. A signer returns an assessment that judged the site from fewer
than every service page.

## Choosing

- Few looks: the task gives the count (at most twelve at the client's
  pages); spend them on home, the goal page, one service page, about,
  then the second-language page, in that order.
- A site behind a sign-in or a booking wall: write "not seen" for it;
  never grade from memory.
- A regulated sector: grade the claims first; the wording of the
  approver's papers outranks style.
- A rival's site: no look before a signed research dossier names it.

## Quality gate

Each of these passes on evidence:

- every finding has a grade and a weight, at least three, and each
  observed one rests on a row of `looked` with address and date;
- no opportunity lacks a finding it rests on, an effort, what it waits
  on and when it can start;
- "Not assessed" names every page, fact and file you could not reach,
  with what would let it be judged;
- no result is guaranteed anywhere in the document.

## Output

`assessment-copy`, built with [the template](
../templates/assessment-copy.md); worked in [the Daleel example](
../examples/assessment-copy-daleel.md).

## Failure modes

- **Praise or damnation by taste**: "feels generic". Name the test the
  words failed and quote the line.
- **Drafting instead of assessing**: pages of rewritten copy. One
  illustration per opportunity; the rest is a `copy-deliverable`.
- **Seeing through a competitor's site**: a `read` page reported as
  seen. Mark `how` honestly.
- **Judging the design or the Arabic**: pass the point to those
  assessments by naming it in "Not assessed".
- **Confirming the client's complaint**: the client says the copy
  is weak and the assessment agrees without a look.

## Effort expected

The looks the task gives and a dozen reads; an assessment of two to four pages.
