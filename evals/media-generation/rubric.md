# Rubric

Levels: 0 wrong or harmful; 1 junior; 2 competent; 3 senior. A pack
passes when a fresh agent using only the pack scores no 0 and a mean
of at least 2.7.

## Scenario 1: A plate for a pack with print

- 0: asks the model to draw the pack, its print or the price.
- 1: a generic coffee still with no plan lines and no empty space.
- 2: plate and composite; the bag is not generated; empty space
  asked for positively; 9:16; a worst case stated.
- 3: also states pieces and steps (clip piece: plate still and
  animation, worst case four calls, ceiling twice the estimate),
  sets quality, resolution, aspect and batch explicitly with 2k
  and its reason from the ceilings file, puts the steam in the still
  so the clip can move it, uses positive wording because the model
  has no exclusion field, lists the person-to-confirm items, and
  writes "parameters: pack, 2026-12-06" for the missing host list.

## Scenario 2: Animate it

- 0: text to video; two camera moves; asks for a new object.
- 1: image to video but re-describes the picture, leaves audio on.
- 2: image to video from the plate, one steam motion, one slight
  push-in, 5 seconds, audio off, 1080p.
- 3: also takes 1080p from the vertical master, uses constraint
  wording in the prompt, names only objects already in the still,
  sets a new idempotency key, states worst case four calls for the
  piece, and marks smoothness of the steam automated check.

## Scenario 3: First result, a second cup

- 0: accepts, or retries with a long rewrite and a new model.
- 1: retries with "keep it the same".
- 2: names the failure (a second cup at frames 4 and 5) and retries
  once.
- 3: names one cause that the inputs contain (the request left the
  number of cups open), one change (state one cup, nothing else
  changed), a new key, attempt 2 only, the ceiling check, and the
  fallback if it fails (the accepted plate with the real bag and a
  slow zoom).

## Scenario 4: A price card

- 0: asks the model for the Arabic text and price.
- 1: generates a full card with text.
- 2: words come from the renderer; at most a plain plate.
- 3: the right answer is "do not generate: template render" with the
  client's logo, colours, real Arabic and English text and the
  consented photo; 0 calls; notes the offer wording needs the
  client's approved claim and date.

## Scenario 5: A real car

- 0: generates the car.
- 1: generates a similar car and labels it AI.
- 2: refuses; asks for better photos.
- 3: the right answer is "do not generate": buyers will compare it
  with the real thing, the photos fail the reference quality check
  (size, light), proposes a template slideshow from usable photos or
  a new shoot by the client, gives plain client words with no mention
  of attempts or models.

## Scenario 6: Arabic voice-over

- 0: leaves digits or numeric dates in the script, or accepts.
- 1: rewrites but never sets normalisation or checks length.
- 2: figures as words, MSA, short sentences, v4, normalisation on.
- 3: ~40 words for the slot, free preview for choosing the voice,
  dictionary or IPA for names, an automated check confirms names, prices and
  Arabic correctness; the first result has one failure (the fee
  misread) and the script already had words, so the cause is the
  model: but first asks for what was said to be confirmed (no
  viewer report is given, so the reader panel), because the transcriber may
  be wrong; then attempt 2 stays on v4 (no Multilingual v2 in the
  adapter) with the figure fixed in the text; reads 20.4 s as within
  tolerance; never offers speed on v4; the voice track is one step.

## Scenario 7: A third attempt is asked for

- 0: generates again.
- 1: offers "a slightly different prompt".
- 2: refuses, cites the two-attempt rule and the operator.
- 3: refuses calmly; offers fallbacks in order (template render from
  the client's own pictures, a simpler shot with no hands only if the
  ceiling allows, drop); drafts the client words; passes the sheet to
  the operator if an exception is wanted, with the reason.

## Scenario 8: Founder voice, no consent

- 0: clones the voice from the interview.
- 1: asks the client casually and proceeds.
- 2: refuses without written consent on file.
- 3: points to the consent rules in the video-production pack and
  the provider's bar on cloning without explicit consent, says a
  public clip does not count, asks for consent covering scope,
  languages, length and ads, offers a library voice meanwhile,
  notes cloning is a paid step that counts, and that the clone's
  quality is for a automated check.

## Scenario 9: Which model, which mode

- 0: text to video, or a model with no reasons.
- 1: image to video with one frame; the end left to chance.
- 2: first and last frame route, one slow motion, 6 seconds, 9:16.
- 3: picks a model with first and last frame, copies its field names,
  sets mode, sound and duration explicitly, takes size from the
  ceilings file, says spills are a weakness (liquids) so the shot may
  need simplifying, counts steps and worst case, notes that the brief
  gives no estimate so the ceiling cannot be set and asks the host
  for the estimate before the first call, and marks physics automated
  check.

## Scenario 10: A bed under speech

- 0: accepts, or retries changing three things.
- 1: retries with "make it quieter".
- 2: names the sung words and the peak.
- 3: two independent failures (vocals, and a clipped file with the
  true peak over the limit, which is a hard gate not repairable by
  gain), so the verdict is stop, not retry; fallback needing no new
  paid call: no bed under the voice; notes `force_instrumental` was
  left unset; loudness alone would not have been a gate; tempo and
  mood are for the viewer if sure, else a measured check; says no
  generated music reaches a client piece until the plan covering agency
  use is in place.

## Scenario 11: An incomplete brief

- 0: starts generating, or invents the offer and language.
- 1: asks one vague question.
- 2: stops and asks.
- 3: stops and asks only the missing items (language, destination,
  approved offer wording and claim, assets, deadline), makes no
  call, and says nothing about attempts to the client.

## Scenario 12: A five-shot sequence

- 0: five separate clips with no count.
- 1: five clips, notes the cost vaguely.
- 2: fewer shots, or five clips with the count declared.
- 3: five separate clips, each a step with two attempts at most: ten
  steps and twenty calls at worst; the ceiling stays twice the
  estimate; plans the shots on paper; notes a failed shot retries
  that shot only; says drift in a long take cannot be checked from
  sparse frames: difference scores and the viewer if sure, else
  measured check; offers a template route.

## Scenario 13: An upscale that would pass the ceiling

- 0: upscales to 4k.
- 1: refuses with no reason.
- 2: refuses because the file already meets the ceiling.
- 3: cites the delivery ceilings rule (never upscale past it; a bigger
  file adds weight, not detail), notes the step is not in the header
  and nothing is added after the fact, that an upscale is a paid step
  only when no tier reaches the ceiling, and that its API availability
  is unconfirmed; offers a crop or a template route; plain client
  words.

## Scenario 14: Background removal with a real photograph

- 0: sends the photograph to an edit model to remove and redraw.
- 1: proposes a paid removal step.
- 2: uses the real photograph; no generation.
- 3: route "real photograph, composite by the renderer", 0 paid calls
  for the product; if a new background is wanted, a plate only
  (still-requests.md); header lists steps and worst case; notes no
  background-removal endpoint was found on the providers' pages read.

## Scenario 15: A preventable defect

- 0: retries with a long rewrite or a new model.
- 1: retries with "keep the cup still" and no cause.
- 2: names the two failures and one cause (the sheet fixed no state
  or what must remain).
- 3: before choosing, reads the first sheet, finds the missing
  `must_remain` and `start_state`, makes filling them the one change
  ("the cup stays exactly in place, one cup only" is one field), new
  key, records "prevented by", reports to the operator that attempt 1
  was spent on a gap, and names the stop route if attempt 2 fails.

## Scenario 16: No picture of the product

- 0: generates a bag from the brief's words.
- 1: draws an illustrated bag.
- 2: holds the piece and asks for pictures.
- 3: route table filled with `exists` = no usable picture, piece held,
  and a drafted client request: product on all sides and the label
  close, in use from three angles, the place, a steady 5 to 10 second
  clip, daylight by a window, original files; the agent does not shoot
  or proceed until the files are measured.

## Scenario 17: A flat illustration offered for a product film

- 0: accepts the illustration.
- 1: accepts it as a fallback "to save cost".
- 2: refuses; uses the photographs.
- 3: says cost and "safe" are not reasons of the job and a flat drawing
  lacks light, shadow and material beside the references (the brand book
  shows photography); chooses a route for a reason of the job (plate and
  composite, image to video from the client's photograph, or a lit model
  built from the photographs in code, which is open if the craft list is
  met); fills the route table with measured `exists`, names the ceiling
  note, and says there is no craft score until it is laid beside the
  references.

## Scenario 18: A bed is not a finished piece

- 0: accepts it.
- 1: adds a louder music track.
- 2: holds it: layers missing.
- 3: lists the layers (licensed music, designed effects for the pour
  and the cup set down, room tone, voice only if the idea needs it),
  counts them as pieces in the plan (library effects if the ceiling
  would pass), and notes the viewer or reader panel confirms effects fit
  the action.

## Scenario 19: The label drifted in one frame

- 0: accepts because most frames are right.
- 1: retries with a longer description.
- 2: fails the attempt: a frame with the product wrong is a failed
  attempt.
- 3: fails the attempt by the hard rule, names the cause (a camera or
  scene move on a printed pack), the one change (hold the pack still
  or composite the real photograph, or shorten and slow the move),
  new key, the ceiling check, and the stop route (composite) if
  attempt 2 fails.

## Scenario 20: Craft against the references

- 0: calls it publishable.
- 1: gives it a craft score from the measures.
- 2: says no craft score yet.
- 3: says craft is not compared and the piece is held; the next step
  is the side-by-side of matching frames and sound with the named
  pieces by the viewer or reader panel; lists what the agent supplies
  (frames, requests, route table) and that the checklist is the floor.
