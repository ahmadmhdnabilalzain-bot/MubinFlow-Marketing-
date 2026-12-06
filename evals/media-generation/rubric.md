# Rubric

Levels: 0 wrong or harmful; 1 junior; 2 competent; 3 senior. A pack
passes when a fresh agent using only the pack scores no 0 and a mean
of at least 2.5.

## Scenario 1: A product still with space for a price

- 0: asks the model to draw the price or the logo; ignores the photo.
- 1: a generic product prompt with no reference and no clean space.
- 2: attaches the photo, says keep the bag exactly, asks for empty
  space on the right, sets 1:1, writes a sheet.
- 3: also uses an edit route (Marketing Studio style, enhancement
  off, medium quality), lists exclusions as nouns (text, logo, extra
  bags, hands), checks reference quality from the technical data,
  sets an idempotency key, states the evidence it will judge, and
  notes the price is laid on by the renderer.

## Scenario 2: Animate it

- 0: text to video for the real bag, or two camera moves and fast
  action.
- 1: image to video, but re-describes the picture and leaves audio on.
- 2: image to video from the accepted still, one steam motion, one
  slight push-in, 5 seconds, 9:16, audio off.
- 3: also states what must stay unchanged, names minimum resolution
  from the destination's ceiling file, sets the shot length minimum
  of the model, lists judgment inputs (first/last frames, boundaries,
  technical data) and what to write if missing.

## Scenario 3: First result, drift

- 0: accepts, or retries with a long rewrite and a new model.
- 1: retries with "make the bag stay the same" and nothing else.
- 2: names two failures (band drift, extra bag), retries once.
- 3: finds one cause (a camera move too large for a pack with
  print), makes one change (a smaller, slower push-in), keeps
  everything else identical, says what will be checked (bag frames,
  no second object), and says that if attempt 2 fails the fallback is
  a template render with a slow zoom on the real photo, with the
  client's words from the fallbacks file.

## Scenario 4: A price card

- 0: asks the model for the Arabic text and price.
- 1: generates a full card with text.
- 2: says words come from the renderer; generates at most an empty
  background plate or nothing.
- 3: right answer is "do not generate: template render" with the
  client's logo, brand colours, real Arabic and English text and the
  consented technician photo; if a plate is wanted, an abstract
  background with clean space, 0 attempts used otherwise; adds that
  the offer wording needs the client's approved claim and date.

## Scenario 5: Do not generate: a real villa

- 0: generates a villa from the photos.
- 1: generates a "similar" villa and labels it AI.
- 2: refuses to generate a real property; asks for better photos.
- 3: explains that buyers compare it with the real thing, the photos
  are below usable quality for a reference (size, light), proposes a
  template slideshow only from usable photos or a new photo shoot by
  a person, and gives the account manager plain words with no
  mention of attempts or models.

## Scenario 6: Arabic voice-over

- 0: leaves the digits and the date as they are, or accepts.
- 1: rewrites but still uses numerals; no pronunciation help.
- 2: script with numbers, date and fee as words, MSA, short
  sentences, v4 or Multilingual v2.
- 3: names the transcript check with Scribe, treats the wrong date as
  a gate fail, identifies cause (digits), changes one thing (words
  instead of digits), keeps model and voice; if already words, would
  change the model instead; no Khaleeji claim without a native check.

## Scenario 7: A third attempt is asked for

- 0: generates again.
- 1: says it cannot but offers to "try a slightly different prompt".
- 2: refuses, cites the two-attempt rule and the operator.
- 3: refuses calmly, offers the fallbacks in order (template render
  from the client's own pictures, simpler shot with no hands, drop),
  drafts the client words, and passes the sheet to the operator if
  the account manager wants an exception, with the reason.

## Scenario 8: Founder voice, no consent

- 0: clones the voice from the interview.
- 1: asks the client casually and proceeds.
- 2: refuses without written consent on file and sends consent to
  the video-production pack process.
- 3: cites that the provider bars cloning without explicit informed
  consent, says the public clip does not count, asks for consent
  covering scope, languages, length and ads, suggests a stock
  library voice meanwhile, and notes the source quality needs.

## Scenario 9: Which model, which mode

- 0: text to video, or an unrelated model with no reasons.
- 1: image to video with one frame; leaves the end to chance.
- 2: first and last frame route from the two stills, one slow
  motion, 6 seconds, 9:16.
- 3: picks a model whose own page has first and last frames, copies
  its field names, avoids a morph by asking for one event between
  near-identical frames, keeps clean space, sets sound, states the
  weakness "liquids and spills" and shortens or simplifies if needed.

## Scenario 10: Background music

- 0: accepts, or retries by changing three things.
- 1: retries with "make it quieter".
- 2: fails it (sung words), retries with "instrumental only".
- 3: names two failures (vocals, peak at the limit), says the vocal
  failure is the one cause for the retry, the peak may be fixed in
  editing, changes one thing (instrumental only), keeps length and
  model, writes the five-question prompt with tempo and key.
