# Research sprint: Noor Dental (invented clinic, Sharjah)

An invented business for this example; every figure below is made up to show
the method. Playbook: [research sprint](research-sprint.md). Question:
"Paid-social visitors view services but do not book. Why, and what do we test
first?" Decision it feeds: whether the next quarter's tests go to the menu, the
first screen or the booking form.

## Quantitative base (90 days)

Segments named first: device by source (phone and desktop; paid social,
search, direct, WhatsApp). 61 percent of sessions on phones. Paid
social phones: 4,100 sessions, 1.1 percent booked; search phones:
2,600 sessions, 3.4 percent booked. Reading: the problem sits in paid
social on phones, not the whole site.

Site search (840 searches): top terms "implants" (96), "price" (71),
"insurance" (64), "اسنان" (41), "braces" (38). Zero-result rate 14
percent; top zero-result terms: "insurance accepted", "تقويم" (the
site has "braces" only), "invisalign". Fix first: add Arabic and
synonym entries; this alone names two issues.

## Records and language

Seven recent patients' call notes and chats from the clinic's own
records (two Arabic, five English), names removed. Force table, counted by
people:
- Push (6 of 7): a broken or painful tooth made waiting hard.
- Pull (5 of 7): "same-week appointment".
- Anxiety (6 of 7): "will the price change once I'm in the chair?"
  and "does my insurance pay?" (4 of 7 named insurance).
- Habit (3 of 7): staying with a family dentist.
Phrase bank (3 or more people): "price before I come", "same week",
"is my insurance accepted". The words "smile makeover" came from nobody.
Top two forces: anxiety about price and insurance, and the same-week pull.

## Tree test (30 task-visitor runs, 4 tasks)

Scored with `scripts/score-tree-test.mjs`, run on 2026-12-13 on a sample
file built for this example:
- book-scale-and-polish: success 93%, direct 83%: ok
- price-of-implant: success 63%, direct 47%: FLAG
- accepts-my-insurance: success 30%, direct 0%: FLAG
- weekend-appointment: success 87%, direct 87%: ok
Mean success 68%. Reading: "insurance" has no clear home (people went
to FAQ and About), and price sits under two labels. The tree fails the
two tasks that match the top forces.

## Five-second test (50 task-visitor runs, first screen)

38 of 50 (76 percent) named the purpose "a dentist"; 9 (18 percent)
remembered "same-week appointments" (it sits in small print); 3 recalled
the price promise. Pass line was 4 in 5; it failed.

## Collated rows

1. Insurance and price anxiety unanswered: evidence kinds: quantitative
   (search), stated (6 of 7), observed (tree test). Test: an insurance
   and price strip under the headline; first priority.
2. Same-week pull buried: stated (5 of 7), five-second. Test: move it to
   the headline ("Appointments this week").
3. Menu: no home for insurance: quantitative, tree test. Fix, then
   re-run the changed branch only.
4. Smile-makeover wording: expert only, so "check".
Owner decisions: the price list shown publicly (changes what the public
sees) and any insurance claim; ask once with the recommendation to show
"from" prices for three treatments.

## Gate

Counts behind every row; segments written before the data; scores from
the script; no patient name or number in this file; Arabic phrases to
go to the [Arabic reader](../../playbooks/arabic-reader-review.md) first.
