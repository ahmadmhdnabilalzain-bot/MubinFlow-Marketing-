# Checklist: production plan

Before a `production-plan` goes to review and to the Creative Director.
Each item passes or fails on the evidence named. A fail is fixed or
written in Open items.

## Frame
1. Every piece has an id, a kind and its destinations. Evidence: the
   Piece and Destinations rows.
2. Every part has a route (generate, film, composite) with the reason.
   Evidence: the route rows.
3. No part is left to a model that cannot hold it (lettering, logos,
   Arabic, a product's face). Evidence: the route reasons.

## Money
4. Every paid step is declared with kind, provider, estimate and request
   sheet. Evidence: the steps table.
5. The steps' estimates sum to the piece's estimate. Evidence: the sum.
6. Every shot class has an attempt budget. Evidence: the budget rows.

## Rights and people
7. Each person, place, track, font and clip has a rights row. Evidence:
   the rights table. The log also has:
   a. one row per generated element class (plates, crowds, period
      settings, voices, music, likenesses), each with consent or
      licence, owner, date and status;
   b. exclusion rows, each with its cost and the action;
   c. the risk themes every log covers: late vendor, rating, music, an
      AI fault found late, Ramadan timing. Three rows are always there:
      (i) a generation fault found late: the 1 / 0.9 line funds one
      retry, the second failure is the agency's loss, and the row names
      the fallback route; (ii) the outdoor midday work ban, dated in
      `uae-market` (`calendar-fixed.md`, 15 Jun to 15 Sep, 12:30 to
      15:00), tied to the authority the source names (the file names
      none: write "authority not named"), with the indoor or shade
      plan; (iii) summer heat and dust, as a row even for an indoor
      shoot (load-in, transport, equipment);
   d. CSV rule: quote every field that holds a comma, keep the same
      field count in every row, then parse the file back before
      handing it in;
   e. every client or staff photo and clip: strip location and device
      metadata first, and write "stripped: yes" in its rights row.
8. Each task has an agent or a person and an owner. Evidence: the
   Who does what table.

## Score
9. The plan score is shown with evidence for each line. Evidence: the
   score table and its gates.
10. No claim of compliance, certification or regulator acceptance.
    Evidence: a search of the plan text.

## Choosing

- **Return the plan** when the average is under the bar or any line is at
  3 or below; the pass mark is 90 for the leading piece and 85 for the
  rest, and the recorded score is the `creative-director`'s.
- **Run the money and rights items before the frame items**: a plan with
  no estimate or no consent row is stopped, whatever its frames.
- **A regulated client** adds the client's release; the check never says
  cleared.
