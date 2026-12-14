# Currency exposure and VAT on foreign vendor charges

Verified: 2026-12-14

## Currency

Vendors bill in US dollars; the dirham is held at USD 1 = AED 3.6725
([currency](../../frameworks/currency-and-rounding.md)). The peg
page of the Central Bank of the UAE returned a block page to a plain
request on 2026-12-14, so the sheet date stays the last good reading
(2026-12-10) and the day's rate is `[unverified]` until the page is
read again.

Exposure to another currency arises in three places:

1. A vendor that bills in a currency other than USD (the pack has
   none). Convert at the Central Bank's published rate of the sheet
   date, from the page read that day, and show it beside the USD.
2. The agency's card or bank: a fee or rate on foreign payments is
   a cost the sheet does not carry today; read the bank's own
   statement and tell the Managing Director the size over a month
   [judgment]. Not estimated here, no figure was read.
3. A client who pays in another currency: out of scope; the price is
   in AED.

Refresh triggers for the rate: every rate-card refresh; any
announcement concerning the peg; any vendor invoice in a currency
the card does not list. The peg moving would be a major event:
escalate ([currency](../../frameworks/currency-and-rounding.md)).

## VAT on a foreign vendor's charge

The sheet carries no VAT as a client line, and the agency charges
the client none (LEDGER 4io). The vendor side is different: a
supplier's VAT is a cost to the agency, never passed on as VAT.
Method only; the agency's tax adviser confirms and the Federal Tax
Authority's page of the day governs. The page read for this file
showed the 5% calculator and no reverse-charge text [S10411], so
nothing below is quoted from it.

1. Ask of each foreign vendor bill: did the vendor charge UAE VAT,
   and does the bill show a tax registration number?
2. If no UAE VAT was charged, a UAE VAT-registered buyer is
   commonly required to account for the tax itself (a reverse
   charge) and may recover it as input tax when the purchase serves
   taxable sales [judgment]. The adviser confirms for this agency.
3. If the agency is not registered or the tax cannot be recovered, the
   VAT is a cost: add 5% to the bill's line and keep the evidence.
4. Where the sheet's cost is the net of recoverable tax, say so on
   the line. Where it is gross, say that.
5. Record the treatment per vendor once, with the adviser's date.

Worked (invented): an AED 1,000 equivalent subscription bill, no UAE
VAT charged. Recoverable: the sheet carries AED 1,000. Not
recoverable: AED 1,050. A five-vendor month at AED 4,000 total shifts
by AED 200 between the two cases.

## Rule, start, depart, trap

- Rule: tag every foreign vendor line with its VAT treatment.
- Start: assume not recoverable until the adviser says otherwise
  (the higher cost) [judgment].
- Depart: the adviser's written treatment.
- Trap: treating the 5% on the client price as the agency's cost
  recovery; it is a different tax event.

## Choosing

- Net of recoverable VAT: fits a registered agency with taxable
  sales. Gross cost: fits an unregistered or exempt case.
- Near alternative: ignoring VAT on vendor bills. Not chosen; the
  error is 5% on every foreign line.
