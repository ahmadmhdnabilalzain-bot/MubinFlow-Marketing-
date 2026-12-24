# Heuristics of the best practitioners

Use when reviewing a page or flow, explaining a design decision to a
client, or choosing between two layouts.

Map: the ten heuristics from "Ten"; laws from "Laws"; reading from
"Reading"; speed from "Time"; use from "Applying".

Verified: 2026-12-13

## Ten

Nielsen's ten usability heuristics [S38], each with the check a senior
runs:

1. Visibility of system status: every action shows a response within 1 s
   (spinner, state change, message).
2. Match between the system and the real world: words the customer uses
   ("Book a table", not "Submit reservation"), UAE habits (prayer-time
   hours, Friday opening) where relevant.
3. User control and freedom: undo, cancel, back, close; no trap.
4. Consistency and standards: same label, same place, same colour for the
   same thing; follow web conventions.
5. Error prevention: constraints (date pickers, masks), confirmation for
   destructive steps, defaults that are safe.
6. Recognition rather than recall: show options and recent choices; keep
   the order summary visible at checkout.
7. Flexibility and efficiency: shortcuts for repeat users (saved address,
   reorder).
8. Aesthetic and minimalist design: each element earns its place.
9. Help users recognise, diagnose and recover from errors: plain text,
   what to do.
10. Help and documentation: findable, task-based, short.

## Laws

- Fitts: time to hit a target grows with distance and falls with size
  [S45]. Big, near, primary.
- Hick: decision time grows with the number and complexity of choices
  [S46]. Cut options; group; set a default; reveal progressively.
- Jakob: people spend most time on other sites and expect yours to work
  the same [S47]. Use known patterns for nav, cart, login, search.
- Miller: working memory holds roughly 7 plus or minus 2 items [S48];
  chunk numbers and steps (card number in groups of 4, phone in 3-3-4
  style) rather than lean on the law to cap menus. [judgment]
- Von Restorff, Peak-End, Doherty and others are listed in the same
  collection; cite one only when it explains a decision.

## Reading

- People scan, and an F-shape is only one pattern; when nothing guides
  the eye they take the path of least effort, and on phones they often
  fix on one place and scroll ("marking") [S43].
- Therefore: put the answer first, headings that carry the message, short
  paragraphs (2 to 4 lines), lists for parallel items, bold for the 3 or
  4 words that matter.
- First 5 seconds: the visitor must see what it is, for whom, and the
  next step. Test by showing the page for 5 seconds to a blind task
  visitor, then asking what it sells. [judgment]

## Time

Response limits: 0.1 s feels instant; 1 s keeps the flow of thought; 10
s is the limit of attention [S44]. Targets for interaction: tap feedback
under 100 ms; page navigation under 1 s on fibre in the UAE; the Core Web
Vitals thresholds are LCP 2.5 s, INP 200 ms, CLS 0.1 at the 75th
percentile [S31]. [judgment on the navigation target]

## Applying

1. Pick the page's top three tasks.
2. Walk each task and score each heuristic 0, 1 or 2 per step.
3. Fix the 0s first; record the 1s.
4. Explain each fix to the client by the heuristic and the task it
   protects, not by taste.
5. Heuristics find problems; they do not prove the fix works. After the
   fix, run the blind task visitors check in automated review (
   `../../../docs/standards/automated-review.md`).

## Read again (2026-12-14)

Nielsen Norman Group's page (updated 2024-01-30) keeps the ten
heuristics and names them: visibility of system status; match between
the system and the real world; user control and freedom; consistency
and standards; error prevention; recognition rather than recall;
flexibility and efficiency of use; aesthetic and minimalist design;
help users recognise, diagnose and recover from errors; help and
documentation. It calls them broad rules of thumb, not specific
usability guidelines [S16007]. Treat a heuristic review as a list of
suspects, not a verdict.

## Choosing

- Heuristic review or task test: a heuristic review (an hour, no
  users) to find the obvious faults before launch; a task test with
  representative people (the blind task visitors here are models, not
  users) to learn whether a fix worked. Never claim a user result from
  a heuristic review.
- Which law: Fitts for button size and position; Hick for menus and
  choice sets; Jakob for any layout that departs from convention;
  Miller for chunking numbers, not for capping menus.
- Score or fix: score each step 0 to 2 only on the top three tasks;
  beyond that the score table costs more than it returns.
- Explain by heuristic or by taste: always by heuristic and task, so a
  client can follow the reasoning.

Traps: ten problems of equal weight in the report; a heuristic cited to
justify a taste; "visibility of status" met with a spinner that never
says what is happening.
