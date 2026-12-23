ROLE: WORKER

# W-APP-SCREENS: our agents make the app's screens, not only their colours

Read `docs/briefs/attachments/lean-rules.md` first and follow it. Do the
work yourself, start no sub-sessions, skip any plugin set-up prompt.
Never read `HANDOVER.md` or `LEDGER.md`.

## Why

The app-look order (`tools/app-look.mjs`, `tools/lib/app-look/`) lets
the design seat answer with one stylesheet per screen. A stylesheet
cannot move a block, add a picture, change a word or drop the ring the
picked direction forbids, so no number of returns can reach the picked
direction (Daylight Gallery). You build the machinery that lets our own
seats make the whole screen. **You design nothing yourself**: no layout,
no picture, no word, no sample of one. What a seat makes is changed only
by a seat.

## The new step, in the coded order

`app-screens` for one screen group becomes, in this order:

1. **Contract (code).** Each page under `apps/web/src/app/client` splits
   into its loader (server, unchanged in what it reads) and a view that
   takes typed props. Code writes the contract the seat gets: every
   fact, state and action of the screen, which must appear always, and
   which only in some states. Nothing a client can do today is lost.
2. **Screen plan (design seat).** From the picked direction, the
   contract, the pool's guides and the pictures of today's screen: what
   comes first, what is dropped or merged, the layout at 390 and at
   1440 (composed for each, not stretched), where a picture goes and
   what it shows. The creative director passes or returns the plan
   before anything is built.
3. **Words (copywriter seat).** Every line of the screen in English, from
   facts only; the order's true state and the one next action first.
   Arabic goes through the client-line files (held in English where no
   approved line exists).
4. **Pictures (picture seat).** The client's own uploads and finished
   pieces come first. Where the client has none yet, a photoreal picture
   for the client's trade made through our picture path (Nano Banana),
   with its record. Never drawn in code, never stock, never a sample
   client's picture shown as theirs.
5. **Screen (design seat).** The view as TSX over the app's own parts
   (`apps/web/src/components/ui`, `components/app`) plus its stylesheet.
   A code guard reads it: allowed imports only, no fetch, no script, no
   inline SVG but small icons, no text that is not a passed word, every
   contract fact and action used, test ids kept.
6. **Checks (code)**, as today, plus the page's own tests and types.
7. **Creative director**, in light, dark, Arabic and desktop, against the
   direction. A returned point goes to the seat that can mend it: words
   to the copywriter, a picture to the picture seat, layout to the
   design seat, a wrong fact or state to the report as a code fault.

After three returns the screen is not passed on "as the best so far":
the design seat gets the open points and makes a new plan. The order
never offers the owner a screen with an open point. Remove the path that
files a group as left over.

`apply` writes the views, words and pictures into the app, keeps the
former ones, and refuses a file that changed after the owner's yes.

## Stop line

Run the new step for **home only**, with the real seats, until the
creative director holds no point. Then stop. The lead shows that one
screen to the owner before any other is started. Do not apply it.

## Rules that hold

- Every call goes through the model door with its step's guides
  (`org/action-steps.json`); a call without opened guides is a fault.
- No spend figure stops the run, and no answer is paid twice: answers are
  cached by what was asked.
- Never loosen a check or change a seat's answer by hand to pass.
- Order files go in `jobs/mubinflow-app-look/`. Start from the order as
  it stands (direction B picked). `private/` and `work/` stay unpushed.
- Lines at most 80 characters, files about 300, functions about 30,
  British spelling, UAE only. The repository is public: no client name,
  no list of weaknesses in a pushed file. Never delete a folder. Do not
  edit `LEDGER.md`, `HANDOVER.md` or the ledger files in `org/`. Add new
  steps to `org/action-steps.json` and `org/action-sites.json`.
- `unset TMPDIR` and set `CHROME_PATH=/opt/pw-browsers/chromium` before
  a run.

## Done when

The step works end to end with scripted seats in a test for two screens
of different kinds, each guard has a planted fault, the live run made
the home screen with every call's guides opened and no open point, the
tests and types of `apps/web` pass with the new view in a copy, and
`npm run gen:check` and `node tools/check-lines.mjs` pass.

## Report

Branch `claude/w-app-screens`, based on
`claude/dazzling-meitner-68qe52`: push there only, no pull request, at
least every 30 minutes. Do not stop to ask: decide and say so. Your last
message is the report: what the seats made, how many returns and why,
the calls and the cost, where the pictures of the finished home screen
are (390 and 1440, light, dark, Arabic), and what is left.
