# Ten worked decisions

Read when a plan hits a fork and the agent must choose and explain the
choice to a client. Each entry: the situation as the agent holds it,
the options, what a senior creator chooses, and why. All clients are
the fixture clients in `docs/standards/fixture-clients.md`, with only
the facts that file gives. Two entries (4 and 9) end in "not a video".

Verified: 2026-12-06. The reasoning is judgement, [judgment], unless a
source is tagged. `viewer-or-check` marks a check that only eyes on
motion or ears can make: the viewer's report (a model that watches and
listens to a finished file) when it is sure, otherwise a measured check.

Frameworks used: [finding-the-idea.md](finding-the-idea.md),
[decision-frameworks.md](decision-frameworks.md),
[plan-scoring.md](plan-scoring.md),
[framing-composition.md](framing-composition.md), [light.md](light.md),
[camera-movement-and-lenses.md](camera-movement-and-lenses.md).

## 1. Choosing among three hooks (Rimal Roastery, 20 s Reel)

Situation: a video on freshness. Hooks on the table: (a) "Best coffee
in Dubai"; (b) "Why your filter coffee tastes flat"; (c) the roast
date on the bag, filling the frame, with "Roasted five days ago. At
your door today."

Options: a is a claim nobody can verify; b opens a gap; c is a direct,
checkable claim whose proof is in the frame.

Senior choice: c. The audience is home brewers who may already order,
the claim is specific and only Rimal can make it (roast-to-door within
five days is the client's own rule), and the picture is the proof.
Keep b as the second hook for discovery content.

Why: platform guidance is to test several hooks and to make the first
seconds work without sound [S24][S25]. A gap hook suits a viewer with
no reason to care; a direct claim suits a viewer who already buys
([decision-frameworks.md](decision-frameworks.md)). The date on the
bag must be true on the shoot day: the client confirms the date in
writing, or the date is left off.

## 2. Frame once for two shapes (Daleel Home Care, website and Reel)

Situation: a five second clip of a technician at work in Abu Dhabi is
wanted for a 16:9 website banner and a 9:16 Reel.

Options: shoot horizontal and crop; shoot vertical and crop; shoot
twice; shoot wide 4K horizontal with the action in the central third.

Senior choice: the last, on a locked phone, subject centred, 4K, the
central third marked on screen; cut 9:16 from the centre and use the
full frame for the banner. Shoot one extra vertical take of the hero
shot if the day allows.

Why: a 9:16 crop of a 16:9 frame keeps about 32 per cent of the
picture, so the subject must sit in the centre third; two shoots double
the day. iPhone offers 4K on supported models [S28]. Text and faces
stay out of the interface zones
([platform-specs](../platform-specs/SKILL.md)).

## 3. Window or light kit, with the sum (Rimal Roastery)

Situation: Layla asks whether to buy a light kit for weekly videos.
The packing room has a large window and a white wall.

Options: buy a kit; use the window and a white board; shoot under the
ceiling lights.

Senior choice: window plus a white board, ceiling lights off, shoot in
the first hours of daylight. Buy nothing until three videos show a
problem the window cannot fix.

The sum: contribution before advertising is AED 53.59 an order. Each
AED 1,000 spent needs 1,000 / 53.59 = 18.7, about 19 extra orders to be
paid back before any advertising spend. A kit whose price is C needs
C / 53.59 orders; ask for the quote and compute it before buying.
The window costs nothing and meets the first fault in most client
footage, mixed light, not too little light.

Why: a large soft source gives gradual tone changes [S34]; a kit also
adds set-up time to every video a nine-person team must keep up.
Done when a test still shows both eyes lit and one colour of light
([light.md](light.md)).

## 4. Not a video: the answer is a WhatsApp card (Daleel Home Care)

Situation: customers keep asking on WhatsApp what an annual
maintenance contract covers (the contract averages AED 1,450 a year).
Khalid asks for an explainer video.

Options: a 60 second video; a one-page image with the contract's
inclusions and price; a pinned WhatsApp reply; a short FAQ on the
site.

Senior choice: not a video. A single approved text-and-image card that
Mariam sends in reply, listing what the contract covers, its price,
and the next step. The viewer needs a list and a number to act on.

Why: gate 0 of [finding-the-idea.md](finding-the-idea.md): what the
viewer must see is a price and a list, and a cheaper asset causes the
same change (a booked contract). Revisit a video only if the
questions persist after the card.

## 5. Locked, gimbal or handheld (Daleel Home Care, home tour)

Situation: a 30 second tour of a freshly cleaned apartment in Abu
Dhabi to build trust.

Options: handheld for authenticity; locked frames per room; a slow
gimbal walk.

Senior choice: locked frames for each room (three, about 3 seconds
each) and one slow gimbal walk at the door to open. Phone level, at
chest height, away from mirrors.

Why: calm movement carries order and trust; handheld reads as event or
phone-shot clips, wrong for a "clean and controlled" promise. Not a rule: a
customer's own testimonial can be handheld. Whether the walk feels
smooth: `viewer-or-check`.

## 6. Frame rate and shutter for a pour (Rimal Roastery)

Situation: the hero shot is a pour; the editor wants slow motion for
its last seconds. The packing room has LED lights; the project rate
is 30 fps.

Options: pour at 30 fps; pour at 60 fps; pour at 120 fps as a separate
slow-motion clip.

Senior choice: the talking beats at 30 fps, 1/100 shutter, lamps on;
the pour as its own clip at 60 fps, shutter 1/100, conformed to 30
fps in the edit for 2 times slower motion. Not 120 fps indoors
under LED.

Why: under 50 Hz mains the lamps pulse at 100 per second, so the
exposure must be a whole multiple of 1/100 second [S36]; at 120 fps a
frame lasts only 1/120 second, shorter than that, so it bands. At 60
fps a 1/100 exposure fits. The 24 fps film look is a choice, not a
need. Slow motion is its own clip, conformed, and the project does not
mix rates. Turn Auto FPS off so the phone does not drop to 24 [S27].
The UAE mains is 50 Hz, so 100 Hz light pulses (camera-movement-
and-lenses.md [S13925]); a test clip still settles each lamp, checked by
`viewer-av`.

## 7. Generate or shoot, from one photograph (Rimal Roastery)

Situation: Layla has one good photograph of a bag beside a cup. She
wants a 6 second clip with a slow orbit around the bag and the roast
date readable.

Options: generate the orbit from the photograph; generate a slow push
only; shoot a locked clip of the bag with the roast date.

Senior choice: ask the client to film it (a 10 minute set-up, locked
phone, window light). If a generated clip is wanted, a slow push inside the
photograph is the only move it supports.

Why: an orbit from one photograph is invention: the model must supply
the other side of the bag, and the label is the proof. Under the
rule that a generated picture is attempted at most twice, the first
request must count; keep the label, lettering and date out of the
request and add them in the edit. A shot clip has no such risk and
costs ten minutes. The request wording is in the `media-generation`
pack.

## 8. A trend with an uncleared sound (Rimal Roastery)

Situation: a food-and-drink sound is rising on TikTok, in its second
week; a competitor posted a version; the client wants it this week.

Options: use the sound; skip it; adapt with a cleared track; ask the
platform for a licence.

Senior choice: adapt. Keep the structure (a slow pour with text
beats), replace the sound with a track from the platform's business
library, add the roast-date proof, re-run the seven-point test (it now
passes 7 of 7), and post in week 3, while the trend is still rising.

Why: TikTok business accounts must use the Commercial Music Library
[S1]; a fail that can be swapped out is adapted, not dropped
([formats-and-trends.md](formats-and-trends.md)). If no cleared
substitute existed, the right answer would be to leave it.

## 9. Not a video: the complaint (Daleel Home Care)

Situation: a customer posts a complaint about a missed visit in Al
Ain; Khalid asks for an apology video from him, posted today.

Options: a founder apology video; a reply in the comments; a private
call; a statement post.

Senior choice: no video now. Khalid's own person contacts the customer
and fixes the visit, and replies in the comments with a short, factual line.
Make
no video until the facts are known and Khalid has decided; later, a
process video may help.

Why: a public apology video amplifies the complaint and ties the brand
to facts not yet checked; the agent does not reply to a complaint
without the client's release ([SKILL.md](SKILL.md), acting alone).
Done when the customer has a named person and a time.

## 10. One cut or two for an English and Arabic audience (Rimal Roastery)

Situation: the 20 second freshness Reel must serve an English-first
audience and a strong Arabic-speaking one.

Options: one cut with English speech and bilingual text; two cuts with
a voice in each language; Arabic-only for the Arabic segment.

Senior choice: run the test for one frame or two files in
the video editing pack's `arabic-titles.md`: each line at most
7 words and 4 lines on screen, the shared hold fits the slot, sizes keep
the minimums, the box sits in the safe zone, and speech is in one
language. Speech here is 13 words in English, so if the test passes it
is one cut: English voice, English text, an Arabic line below with
right-to-left anchoring. If it fails, it is two files, never a shorter
hold. A second, Arabic-voice cut is made only if the Arabic segment
performs apart from the English one.

Why: two cuts add an edit and a review per language, and each needs its
own word count (Arabic 110 to 130 words a minute, not the English
figure). With little speech one cut costs less and the Arabic line is
not a translation but written for the viewer ([captions.md](captions.md),
[uae-market](../uae-market/SKILL.md)). The machine Arabic check and the reader
panel confirm the lettering on the finished frame (`automated check`).

## What the ten have in common

- Each choice names a cost and an alternative.
- Two end in "not a video" (4, 9); one chooses shooting over
  generation (7), under the two-attempt rule.
- Where a fact is not in hand (a quote, a mains frequency), the agent
  says so and asks the person who holds it.
