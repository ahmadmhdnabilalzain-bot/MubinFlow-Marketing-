# Playbook: assess a new client's Arabic from outside

## Trigger

The `client-brief` is signed off and the host starts the assessments
chosen for this client side by side. You write `assessment-arabic`; the Creative
Director signs it. This is not yet the `arabic-brand-sheet`: no sheet
exists, so no entry is the rule. You judge the Arabic a customer can
already meet and say where a model's sight ends.

## Inputs

`client-brief` (signed): the site address, links given at intake, the
languages, the audience, the sector, the business name in Latin and in
Arabic if given. Tools: `site_look` (the client's own pages and links
given at intake only) and the web tools (read, never seen).

## Steps

0. **Scope.** A brief names another country: say it is outside scope,
   do no Arabic work for it, pass it to the account manager, and carry
   on with the UAE part ([scope](../../uae-market/scope.md)). Done when
   the other country's part is one line in the hand-off to the account
   manager and nothing is assessed or placed for it.
1. Read the brief. Write the business name in every form given, the
   Arabic audience, the sector and the languages the business claims to
   serve. Done when each is listed or marked "not given".
1a. **Check the brief's own figures.** Add up every share, count and
   total in the brief before using it: shares to 100, parts to the
   whole, dates in order, units and periods named. A figure that does
   not add up is a brief conflict: write it in the conflict table (the
   figure, the assumption, the reason, the owner: the client, through
   the account manager); never copy it into the assessment. A blank line
   (hours, a price, a date) is a conflict too. Done when each figure
   is totalled and each failure sits in the table before any entry.
2. Find out what exists. For each page the goal depends on, look at the
   address and at its Arabic twin if one exists. From the facts take the
   language, the direction and the counted words of each twin. An Arabic
   twin with under half the English words, or with the English text under
   an Arabic address, is partial [judgment]. Done when a coverage list
   names each page as full, partial, English under an Arabic address, or
   absent.
3. Look at the Arabic pages as a customer does: mobile first. Check the
   direction: text and menu start at the right, the cart or back arrows
   point the right way, form labels and fields are right-aligned, the
   price and its currency stay together, Latin words and digits sit in
   the line without reversing it ([mixed lines](
   ../frameworks/mixed-direction-lines.md)). Done when each page has
   a line on direction, or "not seen".
4. Read the Arabic you can read in the facts (title, description,
   headings, buttons) and in the pictures. Rank each fault with
   [severity](../frameworks/severity-ranking.md): quote the words, give
   the level and the corrected line with a gloss. Keep the corrected
   line for the findings that are high or medium. Done when each fault
   has a level and a quote.
5. Names and numbers first. Compare the business name across the title,
   header, footer, any social profile given, and the address bar. Compare
   prices, currency, phone numbers and the digit system used; Western and
   Eastern Arabic-Indic digits mixed on one site is a fault
   ([numerals](../frameworks/numerals-dates-currency.md)). Done when each
   form of the name and each digit system is listed with its page.
6. Look for the marks of translation: English word order, a literal
   button, a connector that sounds like a form letter
   ([machine Arabic](../frameworks/machine-and-translated-arabic.md)).
   Report at most the three clearest. If more than three lines on one
   page carry them, report the page, not the lines.
7. Name the register in use on each page (modern standard, Gulf
   professional, dialect) and whether it fits the channel and the
   audience in the brief ([registers](../frameworks/registers.md)). Done
   when each page has one word for its register.
8. Write down what the automated check still must confirm: how the owner
  pronounces and wants the name written, a dialect nuance, a religious phrase, a
   legal line, a pun. Done when each is listed with who can settle it.
9. Grade, choose the three opportunities the client would feel first,
   write "Not assessed" and "Do not", run the quality gate and send it to
   the automated reader panel, then to the Creative Director.

## Grading

- **observed**: in a fact or picture from a look in this task, quoted,
  with a row of `looked`.
- **inferred**: follows from observed findings by a rule you state.
- **assumed**: from the sector or the brief; not seen. Say so first.

Weight follows level: levels 1 to 3 are high, level 4 medium, level 5
low [judgment]. Write the level in the finding.

## Decision points

- A page not looked at, a fact not measured, a picture not returned:
  "Not assessed". Never judge Arabic you were not shown.
- A correct page is "no finding". Do not add level 5 notes to look
  thorough ([severity](../frameworks/severity-ranking.md)).
- Equivalence needs both texts. Judge meaning against the English only
  where you looked at the English twin; otherwise judge the Arabic alone.
- The client's words about their Arabic ("our translator is a native")
  are `given`. Record them, grade nothing on them.

## What you never claim without access

- That Arabic "sounds natural" or "is correct to a Gulf ear": you are a
  model. Say "correct by rule" or "no fault found in what was shown".
- How a name is pronounced or wished to be spelt; a dialect's nuance; a
  religious phrase's fitness; a legal line; a claim's truth.
- That letters join and shape correctly on a customer's device: the tool
  gave one rendering.
- What an ad, email, reply, voice or social caption says, if you did not
  see it.
- Any number about audience or results, any promise of a result, any
  claim of compliance.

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

## Quality gate

Each of these passes on evidence:

- at least three findings, graded and weighted; each observed one is
  quoted and rests on a row of `looked` with address and date;
- each Arabic fault shows its level and, when high or medium, a
  corrected line with a gloss;
- the coverage list names every page seen and every page not seen;
- "Not assessed" names what the automated check still must confirm;
- no result is guaranteed.

## Output

`assessment-arabic`, built with [the template](
../templates/assessment-arabic.md); worked in [the Rimal example](
../examples/assessment-arabic-rimal.md).

## Failure modes

- **A verdict on voice or feel** from text alone.
- **Finding faults that are the sheet's to decide**, such as digits or
  a name's form, as if a rule already existed; say "no sheet yet".
- **Copying a figure that cannot be true**: shares adding to 95 or
  110 per cent, a blank hours line. Total every figure first (step 1a).
- **Reviewing the English** as well; leave it to the copywriter.
- **Translating the page** in the assessment; give corrected lines for
  faults only.
- **Praise from habit**: "the Arabic is good" after one page.

## Effort expected

Up to five pages and their Arabic twins; an assessment of two to four
pages.

## Method of a senior, in order

Verified: 2026-12-14. Rules of thumb are [judgment] unless tagged.
1. **Sample by money first.** Read the pages that carry the offer
   (service, price, booking, checkout) before the story pages; a
   fault on a checkout page costs more than one on "about us".
2. **Read the same fact on every page.** Name, phone, hours, price:
   the same string in the title, header, footer and profile.
3. **Phone view before desktop.** Most UAE visits are on a phone; a
   fault seen only there still counts. Say which view you read.
4. **Compare the Arabic twin by units of meaning**, not by length:
   an Arabic page can be shorter and complete.
5. **Stop at the pattern.** Three of one kind on a page is a
   pattern; report the pattern and one example.

## More traps

- An Arabic page that is English text under an Arabic address.
- A language switch that sends the visitor to the home page.
- A machine-translated tell counted as a spelling fault.
- The sheet's absence turned into a rule: digits and names are
  "no sheet yet", never faults.
- An assessment that names the competitor's faults: only the
  client's own pages are read.

## Choosing: what to put first

- A level 1 to 3 fault on a page that sells: first, with the fix.
  Why not by page order: the reader acts on the first three lines.
- Many level 4 faults of one kind: one finding for the pattern.
  Why not one line each: the list hides the cause.
- A fault only the client can settle (a name's spelling): in
  "Not assessed" with who settles it. Why not guess: no sheet exists.
- Praise: only for a checked strength, named. Why not a general
  "good Arabic": it cannot be shown.
