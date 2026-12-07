# @payroll/marketing-road (phase 6, part E)

The whole road, end to end, with no model. One long test takes one
made-up client from sign-up to the second month's invoice on the
production host (`@payroll/marketing-host-prod`) over an in-process
PostgreSQL. It is a test package: nothing here ships.

```
pnpm --filter @payroll/marketing-road test
ROAD_ACCOUNT=packages/road/ACCOUNT.md pnpm --filter @payroll/marketing-road test
```

## What stands where a model, a vendor or a person would

- **Scripted agents** (`src/scripts.ts`): a model session that reads the
  task message the runner gives and makes the calls that step asks for
  through the real tool host. The pilot's scripted model (sample
  documents, the sizing of a tier) is reused whole; the road changes the
  client's name, the calendar's month and, where a refusal asks, cites a
  note.
- **Scripted vendors** (`src/vendors.ts`): X, TikTok, Meta and Stripe
  behind each connector's own HTTP seam, built on the connector
  packages' own test scripts. They count what they were asked.
- **The clock** (`src/time.ts`): one instant the host and the queue
  read, moved by the test.
- **The person** is the owner of the client, signed in, answering
  through the services a screen calls (`src/decide.ts`).

Nothing else is made up. Where a part of the product does not do what
the next part expects, the road does it in one named place and says so
in the account (`open-client.ts`, `pieces.ts`, `media.ts`, `figures.ts`:
each says "where the road does a part's work" above the function).

## The account

The test writes `The road of one client`: one section for each step,
what it left, and, where two parts do not fit, which two and what each
expects. `ACCOUNT.md` is a copy of the last run.

## Steps

1 sign-up; 2 set-up; 3 X and TikTok linked through their sign-in; 4 the
client opened and studied (about 38 agent runs, each a unit of the
queue); 5 a tier chosen; 6 the order paid, the call-back a unit of the
queue, one invoice; 7 the plan approved and the calendar released;
7b the piece chain stops; 8 a picture and a film made on the studio;
9 Meta turned on; 10 four pieces wait for the client; 11 the client
answers; 12 the worker publishes once at the hours; 13 the piece nobody
answered lapses; 14 thirty days of figures with a post a day;
15 a post judged behind and its alarm; 16 alarms answered and sent up;
17 a learning note; 18 the next month's calendar is held; 19 the next
month is invoiced.

`tests/meta.test.ts` and `tests/leaders.test.ts` hold the two gaps that
need a host of their own (Meta's sign-in; the dossier with Meta on).
