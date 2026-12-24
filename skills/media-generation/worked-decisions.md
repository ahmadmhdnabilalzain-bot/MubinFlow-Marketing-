# Worked decisions

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead. Gemini never reads Arabic (a cropped caption excepted).

Ten decisions in the form a senior media director makes them: the
situation as the agent holds it, the options, the senior choice and
why, and what a junior would have done. All clients are fictional.
Every threshold is a judgment [judgment] unless a file it points to
carries a source.

## 1. A printed coffee pack in a Reel

Situation: Rimal Roastery, Reel, 5 seconds, the bag with its print
must show beside steam. Assets: a sharp cut-out photo of the bag.
Options: (a) generate the bag from the photo in a scene; (b) text to
video of "a coffee bag"; (c) plate and composite.
Senior: (c). Generate only the table, cup and steam; the renderer sets
the real cut-out into the clear space. The print is the client's file,
so nothing can drift; the worst case is four calls.
Junior: (a) or (b), then spends the second attempt on print drift.

## 2. A price card: do not generate

Situation: Daleel Home Care, story card with "from AED 199, book by
15 December" in Arabic and English. Assets: logo, brand colours,
consented technician photo.
Options: generate the whole card; generate a background plate;
template render.
Senior: template render, zero calls. The piece is words and a price;
models misspell Arabic lettering, and exact colours drift. A plate is
a luxury the piece does not need (fallbacks.md).
Junior: asks the model for the card text and loses both attempts to
misspelt Arabic.

## 3. A listed car: do not generate

Situation: a dealer wants a video of a specific used car; the photos
are 640 by 480, dim and blurred.
Options: generate the car; generate a "similar" car; ask for a new
photo shoot; a slideshow of the usable photos.
Senior: do not generate. A buyer compares the film with the real
car, so a generated car is a claim problem, and the photos fail the
reference check. Ask the client for a shoot; offer a template
slideshow from the usable photos.
Junior: generates a car and labels it AI.

## 4. First result: one wrong thing, one change

Situation: the clip's first result shows a second cup at frame 4;
everything else matches; the request did not fix the number of cups.
Options: rewrite the whole prompt; change the model; add one clause.
Senior: add "one cup only", keep all else, new key, attempt 2. One
cause, one change, and the cheapest.
Junior: rewrites everything and cannot tell which change worked.

## 5. A model failure, not a wording failure

Situation: three sampled frames of a pour show liquid breaking up;
the wording already follows the model's guide.
Options: reword; shorten the clip; change the model.
Senior: this is physics, a known weakness (choosing-models.md). If a
simpler shot serves (a still of the finished cup with steam), take
it within the header; otherwise stop. Never bounce between wordings.
Junior: tries two wordings and spends both attempts on one cause.

## 6. The 15-second sequence

Situation: five shots in one scene, 15 seconds, vertical.
Options: five clips; one multi-shot call; template slideshow.
Senior: plan the shots on paper; each shot is its own call. One
multi-shot call (two steps, four calls at worst, against twenty) only when
the shot list plans it and kept results show the model holds the order.
Judge a multi-shot call as one clip; continuity is confirmed by the viewer if
sure, otherwise a measured check (video-from-image.md).
Junior: five clips, twenty calls at worst, and a jumpy sequence.

## 7. The voice-over that is too long

Situation: a 20-second slot, the read comes back at 22 seconds on v4.
Options: speed 1.1; cut words; change model for a speed setting.
Senior: speed is not available on v4; cut the script by two or three
words and make it attempt 2 of the same step. If it lands within
about 5 per cent, trim in the edit instead and accept
(voice.md).
Junior: sets speed 1.1, which v4 does not take.

## 8. A name said wrongly

Situation: the client's brand name is heard as a different word; the
transcript, primed with the brand's terms, shows it spelt correctly.
Options: trust the transcript; add IPA or a dictionary entry; reword.
Senior: a primed transcript proves nothing about sound. Ask for the
viewer's report on that name and the reader panel's judgement, on an
unprimed transcript; unsure holds the piece. If the name is wrong, the
one change is a dictionary entry or IPA for that word
(voice-arabic.md).
Junior: accepts because the transcript matches.

## 9. A clone without consent

Situation: the client wants the founder's voice, from a public
interview clip.
Options: clone from the clip; ask the founder; use a library voice.
Senior: do not clone. No real person's voice is cloned, consent or not.
Use a library voice.
Junior: clones and spends an attempt.

## 10. The third attempt

Situation: both attempts of a hero clip failed on hands; the client
likes the concept.
Options: one more try; reframe without hands within the header;
template with a still; drop.
Senior: refuse the third; a reframing step is made only if the
header already holds it; otherwise a template render from the client's
pictures, with the client told in plain words. Pass the sheet to the
managing director if an exception is wanted (fallbacks.md).
Junior: tries again and breaks the ceiling.

## Choosing

Use these cases as a check, not as templates:

- Does the brief put a printed pack, a price or a person in the picture?
  Cases 1 and 2 show the route that never generates it.
- Is the failure a model weakness or a sheet gap? Read the second-attempt
  prevention note before spending an attempt.
- Would the client notice the difference? If a real photograph serves,
  the senior choice is almost always the one that keeps it.
