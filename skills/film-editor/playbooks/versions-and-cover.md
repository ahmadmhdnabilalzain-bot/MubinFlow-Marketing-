# Playbook: versions and cover

Verified: 2026-12-14

## Trigger

A signed `rough-cut` exists and the plan lists more than one
destination: a platform's own length, shape, language or cover. Limits
and safe zones are in [platform-specs](../../platform-specs/SKILL.md);
this playbook says how to cut to them. One piece for every platform
(ledger 4df): every version is the same film fitted to a size, a
length ceiling or a language, never a new idea per platform.

## Inputs

The signed `rough-cut`; the plan's destinations table; the delivery
ceilings; the titles; the cover candidates.

## Steps

1. List the destinations with their needs from
   [platform-specs](../../platform-specs/SKILL.md): length ceiling,
   ratio, safe zone, caption support, audio rules. Done when each has a
   row.
2. Decide the master: the longest vertical film that holds the story.
   Cut shorter versions from the locked master, never the reverse.
   YouTube Shorts allow up to three minutes [S1]; that is a ceiling, not
   a target.
3. Short versions of a 22 second master: a 15 second cut keeps the hook,
   one proof, the turn and the end; a 6 second cut keeps the hook, one
   proof and the end, and has no turn
   ([structure](../frameworks/short-film-structure.md)). Write the frame
   list. Each short version is its own `rough-cut`
   version row, signed with the master or by the Director on request.
   Done when its story reads alone.
4. Re-frame for another ratio shot by shot
   ([reframing](../frameworks/reframing.md)), never a centre crop of the
   whole film. Done when each shot's subject and titles are inside the
   version's safe zone.
5. Language versions: re-time the titles in the other language; the
   voice, if re-recorded, comes from the sound pass; do not stretch the
   picture to a longer voice. Done when each language has its own timing.
6. Platform audio: a platform's own music rules apply to the sound
   designer's track. YouTube says most songs in its Shorts library can
   run 90 seconds in a three-minute Short, some 30 or 60, and that
   Shorts under one minute are unchanged [S1]. Tell the `sound-designer`
   the destination so it chooses.
7. Cover: choose by [cover frame](../frameworks/cover-frame.md) for each
   version. Done when each destination has a cover or a stated reason.
8. Name every file by the creative pattern of the plan, in its safe
   form (steps 9 and 10). The version token is the destination and
   language.
9. The safe name rule. The client's pattern names the fields; the
   delivered name is that pattern rebuilt in the safe form of
   [video-editing](../../video-editing/SKILL.md) (`media-management.md`,
   Naming): lower case, ASCII only, no spaces, no colon or other
   reserved character, no Arabic letters, under the length limit. Never
   keep a space or a colon in a delivered name. Done when every name
   matches the rule.
10. Run `scripts/safe-names.mjs <list>`: it applies the regex, prints
    each fail and proposes the repaired name. Keep a table of client
    name beside delivered name in the hand-over note. Done when the
    script exits zero on the delivered names.
11. A loop for a screen at another frame rate: choose by cost, in this
    order, and write the choice. (a) Retime to the screen's rate by
    speed, or with true in-between frames (optical flow, never blended or
    repeated ones, 5ai), with a judder check on the pan.
    (b) Cut a shorter seamless loop that needs no conversion.
    (c) A priced regeneration at the screen's rate and resolution.
    Dropping every nth frame is the last choice, never the first. State
    the choice; do not hand it to the Creative Director as an open
    question. Done when one option is written with its reason.
12. A shot too weak to loop is a priced regeneration line: say the
    resolution, the unit price and who pays, then list it in the
    `rough-cut`'s `openIssues`. Done when the line has all three.
13. Variants for a test: only the hook changes, and the control and the
    variants are exported together with a table. Follow the variants
    section of the [video-editing](../../video-editing/SKILL.md) pack.

## Worked example: safe name rule

Invented: Asir Juice Bar, Dubai, a 12-second loop for a mall screen
that plays at 30 fps, 1080 x 1920. The source loop is 24 fps. The
client's file list:

```
Asir Loop Final: Mall Screen.MP4
asir_c0004_loop_9x16_en_v2.mp4
```

`safe-names.mjs` fails the first (space, reserved character, upper
case) and proposes `asir_loop_final_mall_screen.mp4`; the table goes in
the hand-over note. The second passes. The pan in shot 2 is the
judder risk. Choice (a): retime 24 to 25 fps by speed, with no blended
or repeated frames (a 4 per cent change,
inside the 3 to 8 per cent range of [speed and
time](../frameworks/speed-and-time.md)) and check the pan frame by
frame: it passes. Shot 3 drifts at its end and will not loop: choice
(b) fails because the shorter loop drops the product. Write the costed
regeneration line: 1080 x 1920 at 25 fps, unit price AED 1.80 / 0.9
= AED 2.00, ours because the shot failed our own check; a client who
asks for new content pays it as a new order, paid first.

## Decision points

- A short version loses the turn: do not publish it as the same film;
  tell the Director, who decides whether the plan needs another film.
  Do not make a new film per platform.
- A version for a platform whose rules the plan does not carry: stop and
  ask the Director; do not guess a limit.
- A regulated client: versions need the same sign-off as the master;
  none is exempt.

## Quality gate

Each version has its length, its safe-zone check, its titles and its
cover; no version has a claim the master has not.

## Output

The version rows in the `rough-cut`'s `openIssues` or its own document
section; the files in the `video-deliverable`.

## Failure modes

- Cutting a short version from another short version: quality and
  timing drift.
- A 16:9 centre crop with the product lost.
- Sharing one cover for every version.

## Effort

20 minutes a version, more for a new ratio.

## Choosing

- **A cut-down of the same film** fits a platform that needs a shorter
  length; **a different film** fits one whose short version loses the
  turn, and the Director decides.
- **A new file per language and ratio** fits any plan with several
  destinations; **one file with burnt text** fits a single destination.
- **Stop and ask** when a platform's rules are not in the plan; guessing
  a limit is rejected.
- **Same sign-off as the master** for every version of a regulated
  client's film.
- **Cover per platform** when grids differ (see [cover
  frame](../frameworks/cover-frame.md)).
