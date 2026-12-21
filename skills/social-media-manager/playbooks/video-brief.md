# Playbook: brief a short-form video or reel

## Trigger

A calendar slot needs a reel, TikTok or Short. Output: `video-brief`,
signed off by the Creative Director. Production craft is in the
[video production pack](../../video-production/SKILL.md); editing craft
is in the [video editing pack](../../video-editing/SKILL.md); this file
is the briefing job.

## Inputs

Calendar row, `content-pillars`, `brand-guidelines`, any `creative-
direction`, `review-decision` notes, product or service facts, talent,
location, client approver for claims.

## Steps

1. Write the single message in one sentence. Done when someone not on
   the project can repeat it.
2. Choose the platform and its constraints from the platform
   playbook: length, ratio, safe area. Instagram reels reach
   non-followers up to 3 minutes [S63]; TikTok's API lets a creator
   post up to the length their account allows (3 minutes for all
   creators) [S84]; YouTube Shorts run up to 3 minutes. [S38]
   Done when the master spec is in the brief.
3. Pick the hook from [hooks](../frameworks/hooks.md); the first
   second must show the subject or the claim. [S62] The case is in the
   creative brief: point to it (`caseOf`), name the copy asset whose hook
   is shown, and state the first frame in a line.
4. Write the script in beats with timecodes, one idea per beat; read it
   aloud against the target runtime. Done when it fits with 2 seconds
   to spare. Any toggle or setting the script names is written as the
   platform labels it ([setting labels](../frameworks/setting-labels.md)).
5. Build the shot list: one row per shot with framing, action,
   location, talent, duration. Include a vertical-safe-area note for
   captions and platform interface: run the numbered shot-plan checks
   in [vertical cutdowns](../frameworks/vertical-cutdowns.md) (lengths
   and the safe box per placement, with a worked case).
   Write one line under the list, "Craft lines used:", naming the ids
   from the [craft index](
   ../../generation-specialist/frameworks/craft-camera-colour-index.md) that the
   sizes, moves, light, cuts and sound joins follow. Example: Craft
   lines used: CAM-SZ-1, CAM-SZ-2, CAM-MV-1, CAM-LT-1, CAM-CT-1,
   CAM-CR-1, CAM-CR-4, CAM-CR-7, CAM-CR-10 (sound joins and held
   titles are CAM-CR-7 and CAM-CR-10). Done when each size, move and
   light in the list has its line.
6. Plan sound: voice, location sound, music from a library cleared for
   business use (TikTok business accounts use the Commercial Music
   Library [S88]); plan captions in each language. Write the sound plan
   from the sound craft files and name the line ids it used (`SFX`,
   `KIT`, `MUS`, `MIX`, `LUD`, `PRM`): the bed's tempo as a whole
   number of frames a beat and its length in whole beats (MUS2, MUS4);
   accents only where the picture moves or reveals, within the cap
   (SFX1, SFX2, SFX10); voice-led or music-led balance (MIX1, MIX2);
   -14 LUFS, -1 dBTP (LUD1); the piece working muted (LUD11, LUD12).
   Done when every sound has a visible event and an id, and the review
   bar (sound craft review bar) has its measured checks listed.
7. List risks: claims and their approvers, talent releases, minors,
   disclosure, AI use, sensitive content in the UAE (religion, dress,
   alcohol, gambling, medical outcomes).
8. Add a cut-down plan: 8 to 15 second versions and a still. For each
   cut-down state how it derives from the main film: the beats or
   timecodes lifted, what is re-cut, what is re-recorded, and that it
   keeps the master's frame rate. Done when no cut-down needs a shoot
   the master did not plan.
   Cut-down lengths: state each in seconds and check it against the
   placement table in vertical cutdowns. Each Reel gets a cover image
   (`cover_url`) designed for the grid and feed crops, not only a
   frame offset; list a missing cover as an issue (vertical cutdowns,
   "Reel cover"). Reels conform: probe first;
   re-mux (`-c copy`) only when the rate is already 23 to 60 and
   constant and the container is wrong; repeat or drop frames
   (re-encode) when the rate is variable or outside 23 to 60.
   Frame rate: keep the source's native rate through every cut-down
   and export. Change it only where the platform needs it: Instagram
   reels list 30 fps minimum on the help page, TikTok accepts 23 to
   60 fps. [S38004][S84]
9. Run the [brief review checklist](../checklists/video-brief-review.md);
   send to the Creative Director. Done when sign-off is logged.

## Decision points

- Creator or in-house talent: in-house costs time and shows
  authenticity for a clinic or technician; a creator buys reach and
  needs permit and disclosure work
  ([creator playbook](creator-collaboration.md)).
- A trend format: only when the message survives the format; if the
  brand has to bend, skip it.
- Medical content: the client's doctor approves the script before the
  shoot,
  not after.

## Quality gate

The checklist passes; every claim has an owner; every language has a
reviewed caption plan.

## Failure modes

- A script that reads well and takes 42 seconds aloud for a 25-second
  slot: time it.
- No payoff: viewers drop after the hook; show the answer by the
  midpoint.

## Effort

One to two hours per brief.

## Platform facts to put in the spec (read 2026-12-14)

- The length that reaches non-followers on Instagram is up to 3
  minutes; third-party sources report longer upload ceilings that
  differ (15 to 20 minutes), so the brief states 3 minutes as the
  reach length and checks the upload limit in the app on the day.
- Realistic AI picture, voice or footage in the brief means a label on
  YouTube and TikTok [S15006][S15007]; say so in the brief and log it.
- Do not plan a trial reel for a verdict; it shows a test audience
  [S144].

## Advanced method: the brief test

A new editor reads the brief and answers five questions without
asking: what is the one message, what is in the first frame, what must
be shown in each beat, what claim needs proof, what is the master
spec. Any question they cannot answer is a gap in the brief, fixed
before the shoot, not after the first cut.

## Traps

- A brief with a hook but no payoff.
- A master spec missing safe areas for the tightest platform.
- A claim in the script with no approver named.
- Music not cleared for the platforms listed.
- Two messages in one brief.

## Choosing (additional)

- A talking head with a claim: a script check by the approver before
  the shoot. Not after the cut.
- A product demo: show the use in frame one. Not a teaser.
- A length question: shorter than 60 seconds unless the story needs
  more. Not padding to reach 3 minutes.
