# Example: Sharjah furniture, earned value (invented)

Client: Burj Wood Furniture, Sharjah. One hero film and four statics,
budget AED 48,000 (film AED 24,000, each static AED 6,000). Thursday
status, 09:00. Spent AED 38,000. The plan said AED 42,000 would be
earned by now.

## Step 1: the rule

The acceptance schedule agreed at kick-off reads: accepted 100%;
accepted with a stated condition 90%; a preview with no answer counts
at hour 48, final previews too. The agreed rule is the board
figure. Had none been agreed, the report would say so as a finding,
show each credible set, name the lower as provisional, and put "agree
the rule" first among the next actions, through the Account Manager.

## Step 2: each item

The statics are social pieces (`service: "social"` in `ev.json`), so an
unanswered preview counts at hour 48; a website or logo never does.

- Hero film: accepted. 24,000.
- Static 1: accepted. 6,000.
- Static 2: accepted subject to a logo shift (10% of the work). 5,400.
- Static 3: preview sent Monday 09:00, no answer. Now hour 72. It
  counted from Wednesday 09:00 (hour 48). 6,000, credited.
- Static 4: preview sent Wednesday 13:00, hour 20, still open. 0.
  It counts at Friday 13:00 if silent.

## Step 3: run it

`node scripts/earned-value.mjs ev.json` prints: PV 42,000; EV 41,400;
AC 38,000; SV -600; CV +3,400; SPI 0.99; CPI 1.09; ETC 7,000 (static 4
revision, the logo shift, a spare day); EAC 45,000; VAC +3,000.

## Finished status line

"Earned AED 41,400 of 48,000 (86%). Planned 42,000, spent 38,000.
Schedule variance -600, cost variance +3,400; SPI 0.99, CPI 1.09.
Forecast at completion AED 45,000 (spent plus a bottom-up AED 7,000
to complete), AED 3,000 under budget. Green on the forecast. Static 3
was sent Monday 09:00 and counted Wednesday 09:00 under the agreed
48-hour rule; static 4 was sent Wednesday 13:00 and counts Friday
13:00 if silent."
