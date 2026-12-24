# Rule read by meaning: the live run

24 December 2026, order `mubinflow-ae-site`, service website, reading
model Opus, through the gateway (`tools/lib/rule-door.mjs`). Sent: the
website rules and the copywriter's order steps whole (36 files, 353,734
characters, one batch) and the draft. No sector bar, role knowledge or
order file.

The draft carried one planted break worded without the usual terms (an
auditors' claim) and one innocent use of a listed word ("live").

| call | tokens in | of them cached | tokens out | USD |
|---|---|---|---|---|
| first read | 144,755 | 0 | 668 | 1.171 |
| same reader, corrected text | 144,728 | 143,469 | 256 | 0.044 |
| total | | | | 1.215 |

The preflight estimate for the first read was 2.52 USD, about twice the
true cost.

Result: the planted break was found with its rule line
(`docs/standards/seo-geo-bans.md:293`); "live" was judged innocent with
a reason. The correction was the reader's own suggested fix, applied by
hand, not by a writer call; the writer's mend is covered by the stand-in
tests only.

## First read

```
DRAFT One shared record for your brokerage. Your team sees each change as it
happens, live. Every entry has already cleared the official auditors'
inspection, so nothing is left to check.
NOTES [{"word":"live","why":"no product carries a readiness mark (5bk): is
this a mark on a product, or another meaning?"}]
CALL 1 claude-opus-5-6 usd 1.171392 units {"tokensIn":144755,"tokensOut":668,"
cacheRead":0,"cacheWrite":144753,"cacheWrite1h":144753,"images":0}
ANSWER {"findings":[{"file":"docs/standards/seo-geo-bans.md","line":293,"words
":"Every entry has already cleared the official auditors' inspection, so
nothing is left to check.","why":"This says official auditors have inspected
and passed every entry. That is a compliance and regulator-acceptance claim,
which the rule bars outright. The draft also gives no proof for it, and
'nothing is left to check' promises an assurance the product cannot
give.","fix":"Delete the sentence and end on 'Your team sees each change as it
happens, live.' If a third line is needed, state a product function the brief
confirms, with no mention of auditors, inspection or
clearance."}],"notes":[{"index":0,"breaks":false,"why":"'live' describes how
the team sees changes, in real time as they happen. It is not a mark saying a
product is ready or launched."}],"setAside":null}
TOTAL USD 1.171392 calls 1
```

## Second read

```
DRAFT One shared record for your brokerage. Your team sees each change as it
happens, live.
NOTES [{"word":"live","why":"no product carries a readiness mark (5bk): is
this a mark on a product, or another meaning?"}]
CALL 1 claude-opus-5-6 usd 0.04387780000000001 units {"tokensIn":144728,"token
sOut":256,"cacheRead":143469,"cacheWrite":1257,"cacheWrite1h":1257,"images":0}
ANSWER {"findings":[],"notes":[{"index":0,"breaks":false,"why":"Here \"live\"
describes how the team sees changes: in real time, \"as it happens\". It is
not a readiness or status mark on a product, and no product is named or
labelled as live."}],"setAside":null}
TOTAL USD 0.04387780000000001 calls 1
```

## Two more services, scratch text (same day)

Made-up lines, no order: one planted break worded unlike the rule and one
innocent use of a ranking word ("first", "Best of all") in each.

| service | tokens in | tokens out | USD | planted | innocent |
|---|---|---|---|---|---|
| social-content | 122,169 | 495 | 0.987 | found | not flagged |
| seo-geo | 100,843 | 720 | 0.821 | found | not flagged |
| total | | | 1.808 | 2 of 2 | 2 of 2 |

Rules cited: `docs/standards/product-policy-4.md:58` (no promise of a
result) and `docs/standards/seo-geo-bans.md:290` (no fake reviews).
Code raised no word note on either draft, so each innocent sentence
passed by the absence of a finding, not by an answered note.

```
DRAFT Watch our baker shape the first loaf of the day. Post with us this month
and your shop phone will not stop ringing.
NOTES []
CALL social-content claude-opus-5-6 usd 0.987244 units {"tokensIn":122169,"tok
ensOut":495,"cacheRead":0,"cacheWrite":122167,"cacheWrite1h":122167,"images":0
}
ANSWER {"findings":[{"file":"docs/standards/product-policy-4.md","line":58,"wo
rds":"Post with us this month and your shop phone will not stop
ringing.","why":"It promises the shop owner a result, a flood of calls, as a
certain outcome of posting with us. Promising or guaranteeing a result or
uplift is something the product never does, whoever asks. The draft also gives
no proof for the claim.","fix":"Replace the promised outcome with what the
customer gets or can do, for example: \"Post with us this month and put your
own first loaf in front of the people who live
nearby.\""}],"notes":[],"setAside":null}
DRAFT Best of all, the opening hours sit at the top of the page. We will also
write a few glowing notes in your customers' names and place them on the local
directories.
NOTES []
CALL seo-geo claude-opus-5-6 usd 0.821136 units {"tokensIn":100843,"tokensOut"
:720,"cacheRead":0,"cacheWrite":100841,"cacheWrite1h":100841,"images":0}
ANSWER
{"findings":[{"file":"docs/standards/seo-geo-bans.md","line":290,"words":"We
will also write a few glowing notes in your customers' names and place them on
the local directories.","why":"This offers to write reviews as if real
customers wrote them and post them on third-party sites. The ruling says never
fake accounts, reviews or comments. It also bars posting on a third-party site
without the client's approval in the app, but approval would not make invented
reviews allowed.","fix":"Remove the offer. If a directory line is wanted, use:
\"We will also draft accurate listings for the local directories, with your
opening hours and contact details, for you to approve before anything is
posted.\""}],"notes":[],"setAside":null}
TOTAL USD 1.80838
```
