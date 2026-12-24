# The motion templates: when to use one and how to read its result

Verified: 2026-12-14

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

Read when a piece could be made from the product's own motion
templates in `packages/motion-html`, before choosing between a
template and a piece built for the job, and when a template render
comes back.

Checked 2026-12-11 against the package as merged. The package's
README wins where it and this page differ. The engine is HyperFrames, whose
rules are in
[tool-hyperframes.md](tool-hyperframes.md).

## What the tool is

HTML and CSS with animation that can be seeked to any frame,
rendered through FFmpeg to an MP4 whose picture at a given frame
depends only on that frame [S52]. The same input gives the same
file. Five template kinds, each driven by the client's brand
tokens (colours, type, mark) and each in 16:9, 9:16 and 1:1:

- logo reveal (`logoReveal`: optional `tagline`);
- kinetic type, in English and in Arabic set right to left
  (`kineticType`: `text`, optional `accentWords`, the zero-based word
  positions set in the accent colour);
- lower third (`lowerThird`: `title`, optional `subtitle`);
- captions (`captions`: `cues`, each `text`, `start`, `end` in
  seconds);
- end card (`endCard`: `headline`, `cta`, optional `contact`).

Every template also takes `duration` and `dir`; direction follows the
text unless `dir` is set. A piece is made with `renderPiece(piece,
brand, { out, format })`; the package's `probe`, `sample` and `diff`
read a render back. Fonts are local files named in the brand tokens.

## Template or built piece: the judgement

A template is right when the element recurs and the content
changes: the name strap in every episode, captions on every film,
the end card of every advert, the sting on every owned video. The
value of a recurring element is that it is the same each time
(pattern 5 in [studied-motion.md](studied-motion.md)); a template
keeps it the same without effort, in three ratios and two scripts.

A template is wrong when the piece is the idea. A launch film, a
campaign's lead asset or any piece whose motion should belong to
this client alone is built for the job, because a template's
motion belongs to every client who uses it. The middle case is
common and has a clean answer: build the hero moment, and take
the strap, captions and end card from the templates.

Three tests settle most cases. [judgment]

1. Will this element appear again next week with other words? If
   yes, template.
2. Covered logo, could a rival run it unchanged? For a strap or a
   caption that is acceptable. For the lead of the piece it is a
   failure, and no token change will fix it.
3. Does the idea need the object to do something
   (pattern 4)? Templates move type and marks; they do not pour,
   open or assemble.

## Each kind: what it is for and where it goes wrong

**Logo reveal.** A signature of about a second [judgment] at the end of a
film or the top of an owned page. It reveals the mark as drawn; it
never redraws, stretches or re-colours it, and the brand sheet's
clear space holds on every frame
([logo-reveals.md](logo-reveals.md)). Wrong as the opening of a
feed film, where it spends the hook on the brand's own name
(pattern 7). A bilingual lockup arrives as one mark.

**Kinetic type.** For a line that is the message: an offer, a
date, a figure, a claim with its proof. One line per beat, held
for its reading time ([method-type.md](method-type.md)). The
Arabic version is not the English one mirrored: order of entry,
direction of travel and line breaks follow the Arabic sentence,
letters stay joined, and digits and Latin brand names keep their
own direction inside the line
([method-arabic-and-gulf.md](method-arabic-and-gulf.md)). Wrong
for a paragraph; wrong over a face.

**Lower third.** A name and a role over footage. It is support,
never the lead (pattern 2): it enters after the person has begun
to speak, sits inside the platform's safe zone
([platform-specs](../platform-specs/SKILL.md)) and leaves before
the cut. Judge it on the longest real name and on an Arabic name,
and on its tenth appearance in a series.

**Captions.** The words as spoken, timed to speech; timing and
line rules are in [video-editing](../video-editing/SKILL.md).
Styling is the brand's type at a size read on a phone; a caption
that animates each word competes with the speaker. Word-by-word
highlight is a choice for a hook line, not for a whole film.
[judgment]

**End card.** The mark, one action and, where the offer has one,
the price or date, held long enough to be read and acted on
([end-cards.md](end-cards.md)). One action only. The end card is
the same across a campaign; changing it per film throws away the
recognition the campaign has paid for.

## Tokens in: what to set and what to leave

Set from the brand sheet: colours by role (ground, type, one
accent for the action), the licensed type files in both scripts,
the mark files, and the motion character as its three constants
(curve, duration palette, entry;
[motion-judgement.md](motion-judgement.md)). Leave everything
else at the template's values on the first render.

If the right result seems to need a change to the template's
structure, that is the signal that the job is a built piece, not
a reason to bend the template. Report it instead.

## Ratios are three compositions, not one cropped

A 16:9 strap sits low and wide; in 9:16 the same strap must clear
the platform's interface and usually stacks; in 1:1 it shortens.
Check each ratio on its own frames
([vertical-composition.md](vertical-composition.md)). A passing
16:9 render says nothing about the 9:16 one.

## Reading the result

The package's own test renders a two-second clip and checks its
frames and its duration. Read a render in the same order, cheapest
evidence first ([measuring-a-render.md](measuring-a-render.md)):

1. **File data.** Duration, frame count, frame rate and size
   match what was asked. A mismatch here means the request was
   wrong; look no further until it is fixed.
2. **Determinism.** A second render of the same input gives the
   same frames. If it does not, something reads a clock or an
   unseeded random ([in-code.md](in-code.md)), and no other
   finding can be trusted.
3. **The settled frame.** Sample the frame where each element has
   come to rest. Everything is inside the safe zone, the longest
   text fits, the mark is untouched, and the accent appears once.
4. **Arabic.** Read the Arabic back from the settled frame with
   the product's Arabic check: joined letters, right-to-left
   order, digits and Latin names in place. A font that fell back
   shows here first; the font file must ship with the piece
   [S52].
5. **Frames in motion.** Sample the middle of each move: one
   lead, nothing clipped, no element crossing a face or the
   mark.
6. **What frames cannot settle.** Smoothness and feel are marked
   `viewer-or-check`, never asserted from stills.

What a pass means: the render is what was specified. It does not
mean the piece is good. Whether it should exist, and whether it
beats the other candidate, is judged by
[two-candidates.md](two-candidates.md) and then by the quality
reviewer.

## What the templates never do

They never render a client's real product data, a real person's
likeness or a claim that has not been through the copywriter and
compliance; they take text as given. Anything public waits for
the client's own approval. Nothing here sends a render anywhere:
never run the engine's `share` or `publish` commands
([tool-hyperframes.md](tool-hyperframes.md)).

## Choosing

Pick template, code or footage by the brief. [judgment]

- A template (the five kinds): fits a repeat format with the client's
  tokens: a weekly offer card, a captioned clip, a lower third. The
  same input gives the same file, so it suits batches. Does not fit a
  hero piece, a story or a product film: a template cannot place a
  product or time to music.
- A built piece (code with HyperFrames): fits any piece
  with a layout the templates lack: data, a screen, two scripts in one
  line. Costs build and check time.
- Footage with a template overlay: fits a talking head or a venue
  clip that needs captions and a lower third. Does not fit footage
  whose own text is the message.
- Kinetic type template against a built type piece: the template fits
  one line per beat; build when two lines must overlap or one word
  must travel.
- Ratio: render each of 16:9, 9:16 and 1:1 as its own composition
  (as the file says), never crop one; choose the ratio from the
  destination first.

Traps: a logo reveal as the first second of a feed film; captions with
cues that overlap; an Arabic line set in an English template without
the `dir` and a font that holds Arabic; tokens with a font file that
fell back.
