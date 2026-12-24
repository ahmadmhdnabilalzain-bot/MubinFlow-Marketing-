# Playbook: set agency positioning and the service catalogue

Trigger: a new agency, a quarterly strategy review, a loss pattern, or a
request that the catalogue cannot answer.

Inputs: `agency-scorecard` (last three months), win and loss notes,
client list with revenue and margin, delivery capacity from the
Operations Manager.

## Steps

1. **Read the margin by service.** Compute delivery margin per service
   line over twelve months (see [agency economics](
   ../frameworks/agency-economics.md)). Done when every line has a
   number and the sample size (clients, hours).
2. **Find where you win.** List the last ten wins and ten losses by
   sector, size, service and source. Done when one sector or client
   type accounts for at least four of the ten wins.
3. **Choose the position.** One sentence: for [client type] in [place]
   we do [outcome], proven by [evidence]. Done when a stranger can
   repeat it and a competitor cannot claim the same words. Narrow by
   sector, by outcome, or by method; a position of "full-service
   digital" is no position.
4. **Build the catalogue** from the five services sold: website, logo
   and brand kit, social content, search and AI search, paid ads with
   replies. Done when every item has scope
   counts, a price, hours and an owner.
5. **Remove.** Drop a service if it fails two of: margin at or above
   the 45% test, at least three paying clients, quality you would show a
   buyer. Done when the removed items are archived with a date.
6. **Publish internally, then to the market.** Brief the managers; then
   update the site, decks and partner profiles. Done when the agents'
   introductions and proposal templates match the catalogue.

## Decision points

- Specialise or stay broad: specialise when one sector gives over 40%
  of wins and above-average margin; stay broad while the pipeline has
  no pattern after 20 opportunities. [judgment]
- Add a service: only if two existing clients have asked in writing,
  or it raises retention of core clients. Pilot it at a fixed fee for
  one client first; a sixth service needs the owner.
- Regulated sectors: add health, finance or legal only with the compliance
  pack's automated checks ([compliance](
  ../../compliance/SKILL.md)).

## Quality gate

The catalogue passes when: every price is the owner's fixed price; every
deliverable is countable; capacity covers twice the current volume of
the core package; and the Account Manager can explain each item to a
client in two sentences.

## Output

Updated catalogue with the owner's prices (feeds `proposal`) and a
one-paragraph positioning statement. Record the decision as a row
under Open items of the next
`agency-scorecard`.

## Failure modes

- Positioning by the founder's taste: check against the win list.
- Catalogue sprawl: more than 12 priced items for fewer than 15 clients
  means the catalogue is a menu of guesses. [judgment]
- Positioning that the agents cannot deliver: test with one real brief
  per service before publishing.

A worked case is in [positioning case](
../examples/positioning-and-catalogue-case.md).

## Effort

Half a day each quarter; two days for a first catalogue.

## Choosing

Verified: 2026-12-14. Positioning is judged against the loss and win
notes, not taste [judgment]. Publish only what the agency can
prove it delivers [S15504].

- Over 40% of wins in one sector at above-average margin: specialise.
- No pattern after 20 opportunities: stay broad; record why.
- One client asked for a service: wait for a second written ask, or a
  retention gain, then pilot at a fixed fee.
- A regulated sector: add only with the compliance checks live.
- A rival's price in the loss notes: do not copy; offer the smaller
  scope.

## Traps

- A catalogue that grows by request; each service needs an owner.
- Positioning words nobody can test ("premium, innovative").
- Selling a service the agents do not yet deliver at the bar.
- Copying a rival's package names; the buyer compares them.
- Changing position without telling current clients.
