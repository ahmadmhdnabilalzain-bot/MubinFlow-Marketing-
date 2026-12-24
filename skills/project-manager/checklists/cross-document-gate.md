# Checklist: cross-document gate

Run once when a set of files goes to the client together (a strategy,
a calendar, a paid plan, a crisis plan, a report), and again after any
change to one of them. It reads across files; the
[pre-delivery gate](pre-delivery-gate.md) reads one deliverable. A fail
in any line stops the set.

## Who reads

The read is automated and runs on every set; no person is asked to
check it. Two parts, both recorded in the result:

- **Figures.** Build the figure table as data (figure, owning file,
  value, unit). Each other file's written value goes through the
  engine's figure log (`MarketingFigureLog` in
  `packages/engine/src/marketing/agency-diff.ts`): it compares the
  written cell with the owner's value, names each figure that differs,
  and lists apart any figure marked "not known". A check that
  compared nothing is not a pass.
- **Dates, names and counts.** Read by the Project Manager agent from
  the files themselves, line by line, with the weekday table below. A
  line it cannot read as data is listed as unread, not passed.

The client sees "checked by automated readers", never a person.

## One source for each number

- [ ] A table lists every figure that appears in more than one file:
      target, forecast, budget, reserve, break-even, store or creator
      count. Each has one owning file and one value.
- [ ] Every other file quotes the owner's value, or links to it. Two
      values for one measure (for example a target of 90,000 in one
      file and 60,000 in another) fail the set.
- [ ] A reserve or contingency is counted once. Add the lines of the
      budget; the total equals the client's figure.
- [ ] A forecast is labelled forecast, target or stretch, in the same
      word in every file.

## Dates and weekdays

- [ ] Every dated line carries its weekday, and each pair is checked
      against the calendar of that year (30 April 2027 is a Friday).
      Write the check as a short table: date, weekday, file, pass.
- [ ] Paid, event and film dates agree in all files. A paid phase
      never starts before the finished creative it runs, or before
      the launch it supports.
- [ ] Holiday and Ramadan dates are the ones in the pack's calendar,
      with the moon-sighting caveat stated once.

## Names, places and counts

- [ ] Brand, product, store and place names are spelled the same in
      every file and language.
- [ ] Counts agree: stores, creators, pieces, markets. A promised
      count (120 pieces) has a list of that length, or is reduced.

## Result

Record: files checked, values reconciled, mismatches found and fixed,
owner of each fix. Send mismatches back to the file's owner; the
Project Manager does not edit another role's file.
