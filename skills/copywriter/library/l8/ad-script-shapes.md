# Script shapes: explainer and launch

Use when a script names a shape. The base craft is in
[ad script craft](../../frameworks/ad-script-craft.md), the fields in
[script fields](../../frameworks/ad-script-fields.md); this file adds
the beat rules of two shapes. A piece that names a shape MUST carry its
script and pass the check; a piece with no shape stays optional for now.
Source tags are listed at the end; `[G]` is the owner-supplied guide.

## The shapes

`ad` (the base craft), `explainer`, `launch`, `testimonial`,
`short-film`. The last two take the base rules only until their beat
rules are written. Name the shape in `shape` on the piece and on the
script; the check refuses a script of another shape.

## Explainer

An explainer makes one thing understood: a product, a service or a
process. It is not a brand story [A][S].

**Types, and when each fits a UAE business.**

- **Product**: what it is, who it is for, why it matters. Fits retail
  (a new range, a gadget, a fragrance) and an app (what it does in
  three taps) [S][A].
- **Service**: how the work goes from the first message to the finished
  job. Fits a clinic (how a first visit runs; no medical claim, no
  result promised), real estate (viewing, offer, handover) and a trade
  such as AC servicing [A][W].
- **How-to**: the viewer does it themselves, step by step. Fits an app
  (set up in two minutes), retail (care and use) and a clinic (how to
  prepare for a visit) [T].

**The beats, in this order**: problem, solution, how it works in
**exactly 3 steps**, proof, call to action [A][S][T]. Name the problem
in the viewer's words and spend only a few lines on it; the how-it-works
part is where scripts run long, so keep the three steps that matter most
to this viewer [A]. The proof is one dated fact, never a mood [S].

**Timing** (the end time is the length; the call to action starts in
the last 8 seconds, once):

| Length | Problem | Solution | Three steps | Proof | Call |
|---|---|---|---|---|---|
| 30 s | 0 to 6 | 6 to 10 | 10 to 22 | 22 to 26 | 26 to 30 |
| 45 s | 0 to 8 | 8 to 14 | 14 to 32 | 32 to 38 | 38 to 45 |
| 60 s | 0 to 10 | 10 to 17 | 17 to 44 | 44 to 54 | 54 to 60 |

The windows are a shape to hit, not a spec; the checker holds the order,
the length and the last-8-seconds rule [T][G].

**Words.** Voice-over runs at about 150 words a minute, 2.5 a second
[S][W]. The check allows **at most 2.5 words a second over the whole
script** (75, 112 and 150 words for 30, 45 and 60 seconds) and **the
same in any one line**. Plan lower: 60 to 70, 90 to 105 and 120 to 140
words leave room to breathe, and a rushed read tires the viewer [W][A].
Plan the Arabic and English versions separately: the same script rarely
runs the same length in both [A].

**One idea per scene, and a picture for every line.**

- Every line sits in a named scene, and the scene has one idea in one
  phrase. A scene runs at most 15 seconds [A].
- Say what the picture cannot; do not narrate what it shows. Where the
  picture makes a point clearly, the line can be shorter [W].
- Where each picture comes from is known: the client's own or a generated
  shot, never stock [G].

**Make it through our own models and steps**: Muse Video 2.0 or Happy
Wan for the motion, frames by the picture's kind (Nano Banana 3, Flux 3.1 or
Muse Image 2), and our own motion and
title steps for text. A shot is 4 to 8 seconds, with the product and the
person described the same way every time [V]. Plan the vertical and the
sound-off cut with the first scene, because they change how the scenes
are drawn [A].

## Launch

A launch is a short sequence, not one film: a **teaser**, a **reveal**
and the **launch-day** piece, with cutdowns from one master [H][F].

**The sequence.** `pieces` lists teaser, reveal, launch-day, in that
order.

- **Teaser**: 6 to 15 seconds, posted in the days before. It hints
  and does not show everything [H][F][D].
- **Reveal**: the product named and shown for the first time. Name it
  on screen **by second 8**, and ideally show it in the first 5 [E][D].
  `reveal.t` is that second; `heroShots` are at least two product shots
  (one wide on the product, one close on the detail that matters): our
  own rule.
- **Launch day**: the master, 30 to 90 seconds, with the product
  working and one proof [H][F].

**Pacing to music.** Put the cuts on the beat; a cut off the music reads
as careless even when each shot is good [B]. No client piece carries
generated music until the agency's music plan allows organisation use. Give the
music's `bpm`
(60 to 200); every line starts within 0.2 s of a beat. At 120 bpm a
beat is half a second, so whole and half seconds are safe.

**One ask: available from, and where.** The call to action says when
the product can be had and where: `availableFrom` a date, `where` a
place or page. One action, not three links, in the last seconds
[E][B]. Confirm the date, the specification wording and the price line
again just before delivery [P]. Open on the problem or the product, not
the logo [E][D].

**Cutdowns from one master.** Cut **6, 15 and 30 seconds** from the
master, using its lines by `id`; write the master so the cuts fall out
of it, because a cut written afterwards is a new script [H]. The check
holds each cutdown to its length and to 2.5 words a second. Name every
version with one scheme: channel, ratio, length, language [F].

**The campaign calendar.** Lock the master and the cutdowns two weeks
before; post the teaser three to five days before; publish natively on
launch day [H]. The script gives `calendar` dates (teaser, reveal,
launch) in order, and a **launch pre-roll** date between the teaser and
launch: the slot the campaign calendar books for the 6 or 15 second cut
ahead of paid reach [H][G]. Use UAE dates: a launch is not set against
Ramadan hours, Eid, the school term or the Dubai Shopping Festival
without checking the calendar first.

**UAE fits.** A retail range or cafe product: where it is on sale from a
date. An app: the store and the date. A property: the viewing date and
the place. A clinic: a launch is rare; use the explainer.

**Make it through our own models and steps**, as for an explainer: Muse
Video 2.0 or Happy Wan for motion, hero frames by kind (Nano Banana 3, Flux 3.1
or Muse Image 2),
our own motion and title steps. No celebrity photo, no film still [G].

## Failure modes

- An explainer with four steps, or two; or a proof placed before the
  steps.
- A scene with two ideas, or a line that reads the picture back.
- A launch with no date or place in the ask.
- Cuts that fall between beats.
- A 15 second cut that needs a line the master does not have.

## Sources

- `[G]` owner-supplied guide, 2026-12-21
- `[S]` https://www.studiobinder.com/blog/product-explainer-video/
- `[T]` https://www.techsmith.com/blog/explainer-video/
- `[A]` https://animus-agency.com/insights/what-is-an-explainer-video
- `[W]` https://www.wienotfilms.com/post/explainer-video-guide
- `[V]` https://creativeclaw.co/blog/video-scripts-examples/
- `[B]` https://baz.studio/how-to/make-a-product-launch-video
- `[H]` https://studiohuncho.com/blog/product-launch-video-guide
- `[P]` https://tapvid.ai/blog/product-launch-video-examples
- `[F]` https://www.grafiskadesignstudio.com/post/product-launch-video
- `[E]` https://wevi.ai/make/product-launch-video
- `[D]` https://videly.io/blog/best-product-launch-videos

Read, nothing taken:
https://clickstrike.com/blog/product-launch-video-production/

Not seen: https://ltx.io/blog/how-to-make-explainer-videos-with-ai
(the fetch failed); https://animationexplainers.com/explainer-video-examples/,
https://www.backstage.com/magazine/article/how-to-make-an-explainer-video-80629/
and https://creamyanimation.com/explainer-video-examples/ (403, behind a
sign-in). Nothing is taken from them.
Word counts and timings differ between pages; the numbers above are this
pack's own plan, checked by the script check, not a page's promise.
