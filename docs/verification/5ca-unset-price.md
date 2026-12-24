# Run: no price set (LEDGER 5ca), 2026-12-24

The built host (its own database, its sign-up flow and checkout hooks),
a scripted payment provider and no paid model call. The chat reply lines
are the draft gate every agent reply passes; no model wrote them.

## Every price 0, website order

```
price file rows: 6 at 0
chat reply: The price is shown before you pay. -> gate: []
chat reply: The package price is AED 1,234 a month. -> gate: ["4qq/4qy"]
chat reply: The website price is AED 0. -> gate: ["4qq/4qy"]
chat reply: The website is free. -> gate: ["4qq/4qy"]
chat reply: The package price is AED 5,000 a month. -> gate: ["4qq/4qy"]
service: website
LIVE client
checkout state: {"ok":false,"code":"no-price","message":"The price is not
    set yet. Your order waits at payment."}
pay: {"ok":false,"code":"no-price","message":"The price is not set yet. Your
    order waits at payment."}
order: {"state":"awaiting-payment","grossFils":260012,"invoice":"none"}
provider pages made: 0
team matters: ["no price is set for website: the client was stopped before
    payment"]
practice profile filed: yes
service: website
PRACTICE client
checkout state: {"ok":true}
pay: {"ok":true,"url":"/ok","watchedBy":{"kind":"agent","id":"account-
    manager","step":"payment","verb":"watches"}}
order: {"state":"paid","grossFils":0,"invoice":"none"}
provider pages made: 0
team matters: []
```

## One edit: social package 1 set to 1234 in org/prices.json

The file was put back to 0 after the run. This run was made before the
practice invoice fix, which does not touch a priced order.

```
price file rows: 5 at 0
chat reply: The price is shown before you pay. -> gate: []
chat reply: The package price is AED 1,234 a month. -> gate: []
chat reply: The website price is AED 0. -> gate: ["4qq/4qy"]
chat reply: The website is free. -> gate: ["4qq/4qy"]
chat reply: The package price is AED 5,000 a month. -> gate: ["4qq/4qy"]
service: organic-social
LIVE client
checkout state: {"ok":true}
pay: {"ok":true,"url":"/checkout/hosted/scripted-
    session-1","watchedBy":{"kind":"agent","id":"account-
    manager","step":"payment","verb":"watches"}}
order: {"state":"awaiting-payment","grossFils":123400,"invoice":"none"}
provider pages made: 1
team matters: []
practice profile filed: fails its schema at
    regulated.sectors,regulated.decidedAt
service: organic-social
PRACTICE client
checkout state: {"ok":true}
pay: {"ok":true,"url":"/checkout/hosted/scripted-
    session-1","watchedBy":{"kind":"agent","id":"account-
    manager","step":"payment","verb":"watches"}}
order: {"state":"awaiting-payment","grossFils":123400,"invoice":"none"}
provider pages made: 1
team matters: []
```

## What the run found

A practice order at 0 was given an invoice by the hand-over step; fixed
and covered in `packages/signup/tests/unset-price.test.ts`.
