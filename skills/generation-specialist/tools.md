# Tools

Verified: 2026-12-20

What the Generation Specialist operates, what each is for, the limits, and
the pitfalls. The agent's own tools for paid generation are the host's; this
file records what sits behind them so a plan fits it.

## fal: the picture route

Pictures are made through fal by Nano Banana 3, Flux 3.1 or Muse Image 2,
chosen by the kind of picture (`LEDGER.md` 4zm, 4qi).
The code sends every request through the usage gateway, which checks it,
prices it and caps it; no key is ever in a plan or a note [S31].

- Submit: one request per picture function; the answer holds a request id
  and the addresses to poll. Use the addresses it returns; do not build
  them.
- Idempotency: a retry after an ambiguous timeout repeats the same key and
  creates no duplicate.
- Estimate: the code returns the price of the exact request; it is the
  figure for `estimate`.
- Uploads: a client's file is given to the model as a short-lived address;
  the agent never uploads a client's file itself.
- Failed and moderated requests are not charged; do not plan on that.
- Take field names from the model row ([model
  facts](frameworks/model-facts.md)),
  and say "not found" in a plan rather than guess a field.

## The film route

Film is made by Muse Video 2.0 or Happy Wan (`LEDGER.md` 4pa).
The same gateway, the same estimate rule, the same attempt cap
[S31]. Neither draws legible text or Arabic.

## The host's analysis

The product gives the reviewer shot boundaries, technical
data, a timed transcript of speech and measured loudness, and a Gemini
Flash note on the finished file (`LEDGER.md` 4or). Your accept rows ask
only for what these can show. You never state that you watched or heard a
result: write "not checked" for what cannot be seen or heard.

## ElevenLabs: voice, sound effects, music

Voice and sound effects stay with ElevenLabs (`LEDGER.md` 4be), and music in a
client piece is a licensed track; the
craft is in [media-generation](../media-generation/SKILL.md) and the Sound
Designer's pack. For speech to camera the voice is made first (Route A).

## What no tool here does

- Reads a model's mind: you cannot see a seed on most models [judgment].
- Guarantees a label, a count, a timing or a likeness.
- Removes a provenance mark; never attempted.
- Draws Arabic or a logo ([rule](frameworks/arabic-in-images.md)).

## Choosing

Pick the tool by the asset and the job:

- A picture: Nano Banana 3, Flux 3.1 or Muse Image 2 through fal; a film: Muse
  Video 2.0 or Happy Wan; the model comes from [choose the
  model](playbooks/choose-the-model.md).
- A voice or a sound effect: ElevenLabs (music is a licensed track), tested on
  the exact
  line first.
- A check of a result (frames, boundaries, transcript, loudness): the
  host's analysis; it reads data, not taste.
- A finish (cut-out, relight, colour): the named role's pack; not a
  generation.
- Animated vector for a page: Lottie (`library/d35/vector-animation-
  lottie.md`); exact text variants by code, in HyperFrames
  (the film editor's `frameworks/code-rendered-video.md`); Remotion
  is not used.

## Decision rule

Name the tool and the call in the plan. A call the plan does not name is
not made. A tool the section above says does nothing is not promised to a
client.
