# Questions (senior bar): generation-specialist

### QB1
What does the host's catalogue say about Nano Banana 2.1's use, and where
do photos, product shots, photo edits and exact text go?

Expected answer: its purpose line limits it to a new cartoon or
illustrated character or when asked for by name, not photos, product
shots, photo edits or exact text; those go to GPT Image 2.6, the default,
and a strict edit or character sheet to Seedream 5.5 [S31][S42].
File: `model-facts.md`

### QB2
How long, and in what order, does the monthly model-facts re-read go?

Expected answer: about 20 minutes: list each kind, open each model used,
compare modes, duration, resolutions and media caps, read the purpose
line, then date and log the change [S31].
File: `model-facts.md`

### QB3
What are the Seedance 2.5 reference caps in the host's catalogue and how
do they differ from Seedance 2.5 Flash?

Expected answer: Seedance 2.5 takes up to 30 images, 10 videos and 10 audio
files; Flash takes 10 images, 5 videos and 5 audio, and only 480p and 720p
[S31].
File: `model-facts.md`

### QB4
Who owns captions, the rough cut and the micro-clip repurposing in the
chain, and what is the automated check?

Expected answer: the Film Editor owns the rough cut and repurposing; the
Film Editor and Arabic Editor own captions; AI proposes, automated readers
check (auto-captions are a first pass; `arabic-check` and the reader panel
fix and verify the Arabic).
File: `ai-production-chain.md`

### QB5
In what order are upscale, lip sync, reframe and audio done?

Expected answer: content, identity, audio (re-voice, lip sync), format,
upscale last [S23].
File: `ai-production-chain.md`

### QB6
What makes a variant a real variant, and how is the first wave sized?

Expected answer: it differs on two real axes, not colour or crop; the
first wave is 3 to 5 variants capped by the reserve less a 15 per cent
hold, the rest after the first read [judgment][S32].
File: `batch-variants-and-localisation.md`

### QB7
How do you name a variant asset?

Expected answer: client, concept, anchor id, the two axes, language, ratio
and version in one parsable name.
File: `batch-variants-and-localisation.md`

### QB8
What must a webhook endpoint do to be accepted and trusted?

Expected answer: public HTTPS, a JSON body, reply within ten seconds;
verify `webhook-signature` against the raw body, reject a timestamp older
than five minutes, de-duplicate by `webhook-id` [S34][S35].
File: `automation-and-release-gate.md`

### QB9
What may an automated check do with a generated asset, and what may it not?

Expected answer: it may refuse; it may never accept. Only the Quality
Reviewer accepts, and the client releases anything public (release
level, LEDGER 4a).
File: `automation-and-release-gate.md`

### QB10
How does the agent get the result of ComfyUI, and what does the server's
`/prompt` route return?

Expected answer: it writes the workflow as a node spec and the client's
account builds and runs it; the route takes a workflow and returns a
`prompt_id` and queue position [S38].
File: `tools-outside-the-route.md`

### QB11
Which tool help pages could not be read, and what follows?

Expected answer: Midjourney, Runway and Firefly refused automated reading
on 2026-12-10; their features, terms and prices are not stated; the
studio runs them from the agent's brief if it holds one.
File: `tools-outside-the-route.md`

### QB12
Which matching steps apply to a generated shot placed among live shots?

Expected answer: read frame rate and key side first; put them in the
prompt; audio off; neutral grade, no baked look, no grain added; the editor
conforms the rate, the Colourist grades, the Sound Designer adds room
tone; `viewer-frames` looks at it in the cut.
File: `match-generated-to-live.md`

### QB13
What is the fall-back ladder when no client photographs exist?

Expected answer: hold and move the date; stills-only version; a shot
without the product's face; cleared stock or the client's own footage; a
graphic piece; never an invented product, a competitor's picture or a face
from the web.
File: `stall-plan-no-photographs.md`

### QB14
What do you write when asked for the first-attempt rate with 11 assets
judged?

Expected answer: "no rate yet": 20 assets per kind are needed; a log with
columns for date, kind, model, asset, attempt, accepted at attempt 1,
refused row, fault and cause; "nine in ten" is a target.
File: `audit-first-attempt.md`

### QB15
What three lines does the person in the client meeting never move?

Expected answer: cost outside the signed estimate, consent for any face or
voice, truth about the product and results.
File: `client-in-the-room.md`
