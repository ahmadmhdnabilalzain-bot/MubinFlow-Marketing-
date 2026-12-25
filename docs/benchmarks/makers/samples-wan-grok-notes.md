# Maker samples: Wan (Alibaba), Happy Wan, Grok video, others

Read 2026-12-11. This file records what the makers' own public pages
give for models the Higgsfield files left thin or empty. Where a page
gives a prompt but no clip, the entry is prompt-only: the breakdown is
the shot list the maker wrote, not footage we saw. Nothing generated,
no sign-in, no paid tool.

Record only. These are a maker's showcase, and a "Copy" line is not an order:
films are made with Muse Video 2 or Happy Wan, pictures with Nano Banana 3,
Flux 3.1 or Muse Image 2; no words are generated in them (code lays the
lettering), nothing is made in 4K, and no artist, brand or real face is
copied.

## Wan 2.7 text to video: four prompt-only samples

Source: Alibaba Cloud Model Studio, "Wan2.7-T2V API Reference",
`alibabacloud.com/help/en/model-studio/text-to-video-api-reference`.
The page gives the request body for each example and no output clip
(the response shows placeholder links only). Prompts are in Chinese;
they are described here in our own words, and a Chinese brief is a
useful fact for us: the maker writes its own examples in Chinese.

### WN01 Five-shot detective chase, 15 s, 720p, 16:9
- Link: the page's "multi-shot narrative" example (model id with the
  2026-06-12 date)
- Settings (as the page prints them): 720P, 16:9, prompt rewrite on,
  watermark on, duration 15
- Prompt (ours): a tense detective chase with film-level storytelling,
  written as five timed shots
- 0-3 s: Wide; a rainy night New York street, neon flicker, a detective
  in a black trench coat walks fast
- 3-6 s: Medium; he enters an old building, rain on his coat, the door
  closes slowly behind him
- 6-9 s: Close-up; steady eyes, distant sirens, a small frown
- 9-12 s: Medium; he moves down a dim corridor with a torch
- 12-15 s: Close-up; he finds the key clue; a look of realisation
- Held: the maker names nothing to hold; continuity is left to the model
- Sound: not stated except the sirens in shot 3
- Cuts: four hard cuts at 3 s steps
- Faults: not viewed (no clip)
- Why it works (maker's own method): shot number, time range and shot
  size lead each line; one action per shot
- Copy: this is the shape of a brief for a 15 s clip: five shots, 3 s
  each, size then action then one detail

### WN02 Cat general on a cliff, with supplied audio, 10 s, 1080p
- Link: the page's "pass in an audio file" example
- Settings: 1080P, 16:9, prompt rewrite on, duration 10, an audio URL
  (a recording of a classical poem) is passed in
- Prompt (ours): an epic yet cute scene; a small cartoon cat general in
  gold armour and an oversized helmet stands on a cliff on a small horse
  and recites a line of Tang poetry; below, a huge army of mice charges
  with improvised weapons; snow mountains and dark cloud behind; mood is
  cute and mighty together
- Shots: single scene; the page says shots follow the prompt when
  unspecified
- Sound: the supplied audio drives it
- Faults: not viewed
- Why it matters: shows that spoken verse can be sent as an audio file
  and the model builds the picture to it
- Copy: for voiceover-led pieces, send the audio and describe the scene

### WN03 The same cat scene with automatic sound, 10 s, 720p
- Link: the page's "automatic dubbing" example
- Settings: 720P, 16:9, prompt rewrite on, duration 10, no audio URL
- Prompt: the same as WN02; the page says that, with no audio supplied,
  the model makes music or effects to match the picture
- Faults: not viewed
- Why it matters: same prompt, one setting changed; a clean A/B

### WN04 Negative prompt, a cat running by moonlight
- Link: the page's "negative prompts" example
- Prompt (ours): a kitten runs under the moon; the negative field says
  "flowers" so no flowers appear
- Faults: not viewed
- Why it matters: shows the maker's own use of a negative field

## What the maker states about shot control (from the same page)

- One line "Generate a single-shot video" makes one shot; "Generate a
  multi-shot video" or timed shots makes several; a `shot_type` field
  has no effect on this model (the page says so).
- Prompt rewrite makes short prompts better and adds time.

## Not found (and why)

- Wan 3.0, Happy Wan, Wan 2.6: the maker's consumer site
  `wan.video` serves a 5 KB shell with no gallery without sign-in, and
  the Model Studio overview page lists model ids with no sample
  clip. No maker clip was reachable; entries stay "not found".
- Happy Horse 1.0 and 1.1: listed by id on the Model Studio overview;
  no sample page was reached.
- Grok Video (Imagine) 1.5 and Lite: `docs.x.ai` gives request
  fields and no sample clips; `x.ai` pages answer 403 to our client,
  and a launch clip named in the Grok Imagine page's own settings
  (a file on `data.x.ai`) returned a web page, not a video. Not found.
- Seedance and BytePlus pages were not in this unit.

## Lessons for our system

- Alibaba writes timed shot lists as its own multi-shot method; our
  Wan briefs should copy it: number, range, size, one action.
- Audio can be a supplied file or made by the model; choose per brief.
- Clips for Wan 3.0 and Happy Wan can only come from a held account;
  that needs the owner's word (4cy), so not done here.
