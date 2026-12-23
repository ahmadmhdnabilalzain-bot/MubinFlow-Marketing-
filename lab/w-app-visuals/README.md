# W-APP-VISUALS: the app-look order

The client app's look is made by an order (LEDGER 4wx). `run/` holds one
whole run from start to apply with scripted seats on a scratch copy: no
model was asked and nothing was paid. Its stylesheets are stand-ins, not
a design. The door, the guides, the captures, the checks, the gates and
apply are the real code.

## Commands, from the repository root

    O=jobs/mubinflow-app-look/order.json
    A="node --import tsx tools/app-look.mjs"
    $A new $O
    $A run $O --live       # three directions, then waits for the pick
    $A pick $O b --words "his words"
    $A run $O --live       # system, screens, checks, judging
    $A yes $O --words "his words"
    $A apply $O            # writes apps/web, records every hash
    $A restore $O          # puts the former look back

Without `--live` every seat is a scripted stand-in, and such an order can
only be applied to a copy (`--root <folder>`).

## Paid steps

| Step | Seat | Calls |
| --- | --- | --- |
| directions brief | design (Sonnet) | 1 |
| direction pages | design (Sonnet) | 3, up to 2 repairs each |
| directions review | creative director (Opus) | 1 to 3 |
| design system | design (Sonnet) | 1, plus repairs |
| screens | design (Sonnet) | 8 groups, plus repairs |
| judging | creative director (Opus) | 8 to 24 |

Reading the app, the checks, the pick, the yes and apply cost nothing.
The owner's page is `page/index.html` beside the order.
