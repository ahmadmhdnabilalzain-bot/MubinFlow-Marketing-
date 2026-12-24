# Checklist: cost sheet

Each item passes or fails on evidence in the sheet.

- [ ] The mix is stated at the top with counts that sum to the
      package count.
- [ ] Every post type in the mix has its own lines; no average post.
- [ ] Every line shows provider, model, unit, unit price, currency,
      date read and source.
- [ ] No line is dated more than 30 days before the sheet.
- [ ] Claude lines use the model in `org/runtime.json` or say which.
- [ ] Generations are at 1 / 0.9 of the published unit price; text
      runs are counted from playbook steps; no retry factor or
      revision allowance; no round past the included ones.
- [ ] No line, row or allowance for the included rounds (two for a
      website or logo, one for a social piece): they are on
      the agency, covered by the fixed price (LEDGER 4gg). A free-revision
      line on the sheet is a fail.
- [ ] One generation a piece; each paid resize is its own line; a
      plain crop is shown as none paid.
- [ ] Film is at the delivery tier (1080p or 720p); no 4K film line.
- [ ] Every film shows delivered and generated seconds, its shot
      classes and ratios; first-pass and coverage lines apart.
- [ ] Rivals' films read once are one monthly line.
- [ ] A render has frames, seconds a frame (the slowest of three),
      price an hour and the 20% allowance; no 1 / 0.9.
- [ ] A landscape cut is a paid resize line, tagged if no rate.
- [ ] Months are rounded once each; the package is their sum.
- [ ] A stated budget is the ceiling as stated: no VAT is backed out
      (none is charged).
- [ ] Each supplier quote has a date, validity and lapse date; no
      contingency or handling fee on the sheet (contingency only in a
      shoot budget kept apart).
- [ ] No cheap, fast or draft model on any line.
- [ ] Every `[unverified]` rate and every assumption is listed at the
      end; no price field holds a figure from a page that could not be
      read (the sheet is incomplete, not priced, not issued).
- [ ] The sheet's total equals the sum of its lines.
- [ ] Every figure is in USD; no dirham figure is worked out.
- [ ] A price appears only where the price table holds one; else the
      order says "price held until cost is measured" (4ro, 5ca); never
      a 0 or "free"; never AED times a number; no floor, no added
      margin, no discount.
- [ ] Permits, licences, printing are apart, at cost; ad spend is on no
      line (the client's own, 4gr). Each real-world service (crew,
      talent, voice, drone, travel) is its own line at the higher end
      of three dated UAE sources; a shoot and outside talent show the
      client price too, that figure + 20% (4hp).
- [ ] A claude run that sends tools carries the tool-use overhead; a
      server-tool run carries its search charges ([tokens](
      ../frameworks/token-budgets.md)).
- [ ] A first-pass rate under target is a readiness issue raised to
      the Operations Manager; the price on the sheet is unchanged.
- [ ] A plan that cannot be costed (no mix, no counts, a format with
      no run) went back to its producer, with what is missing.
- [ ] Each piece names its media source (client's own, AI-made, shoot);
      the plan costed is the one the agent chose or the client asked.
- [ ] A shoot (advice only until talent registers) is the shooter's
      price + 20%, never cost times a number; before
      the sign-up the shooter's price is the higher end of three named,
      dated UAE sources. A quote far from the two earlier ones is
      flagged and explained, not forced.
- [ ] Every other real-world service is its own line at the higher
      end of three named, dated sources; outside talent + 20% (4hp),
      nothing added to travel, permits, printing or licences.
- [ ] A price that cannot be read leaves the quotation waiting, with
      what is missing named; no guessed figure.
- [ ] The shoot has a booking date before the first piece that uses
      it; a reshoot is a new order, paid first.
- [ ] No licence line unless the client asked for one.
- [ ] The all-pictures and all-films costs are shown.
- [ ] No client name, figure or secret from a real client.
- [ ] Nothing here is worded for the client: no cost or margin.

## If the load doubles
No human review is added (owner 4cx, 4er). Three lists:
- **Stop**: what is no longer done, and why. Only work that changes no
  price: a second read of a line already read in the last 30 days,
  prose polish on notes, a re-count of a run whose playbook did not
  change.
- **Automate**: every check becomes a script. The script lists are the
  checks above: the total equals the sum of the lines; every line has
  provider, model, unit, price, currency, date, source; no line is
  older than 30 days; price = the owner's fixed price; apart
  lines are outside the total; no price field is empty or untagged.
- **Refuse to drop**: the price rule (the owner's fixed price, no discount), the
  date and source on every line, the total equals the lines.
Record each dropped check with the role that accepted it (Operations
Manager) and the date. A drop with no record is not allowed.
