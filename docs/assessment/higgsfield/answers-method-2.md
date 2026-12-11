# Blind answers: scenarios PM5 to PM8 (unit BA2)

Continues `answers-method-1.md`. Same method: written as the generation
specialist, from the pack only, no rubric, assessment or benchmark file
opened, not scored. Paths are relative to `skills/generation-specialist/`
unless they start with `../`.

## PM5: sound-only spot (Sabil Water Company, 20 s radio, English and Arabic)

**Intent (two, one brand).** A listener, with no picture, understands
that Sabil water is clean and delivered, and calls or orders. The English
and the Gulf Arabic spots are two intents with one brand, not a
translation; each fixes its register first. The line must be understood
from voice and sound alone.

**Beats, as entrances in time:**
1. 0.0 s: a glass filling (the effect, caused by a pour), room tone.
2. 0.4 s: the voice enters, line one; no sound at frame zero.
3. About 8 s: one accent, a bottle set on a step (cause: a delivery).
4. About 10 s: a half-beat of silence before the key line.
5. 12 to 19 s: line two with the brand and the call to action.
6. 19.6 s: the end; the last word ends 0.4 s before the end, tail and
   room tone. One accent per three seconds at most.

**Spec fields for sound:** voice: who, age, register, pace, accent;
space: room and distance (a close, dry booth); bed: a quiet instrumental
(separate); effects with their causes; the end: a silence length. The
line in quotes with its language and dialect.

**Routes.** Voice: a separate voice made through ElevenLabs direct or a
recorded actor, never a video model; English by Eleven v4; Gulf Arabic
only after the attested-usage check and a listen, since no page states a
Gulf setting and the accent comes from the voice's own training audio.
Register: standard Arabic unless the colloquial line passes the
gulf-reader check; a water-quality claim goes to `compliance`. Effects:
ElevenLabs; bed: an instrumental music model, no artist or song named.

**Grammar rules that apply.** Order: voice, space, bed, effects with
cause, end silence; short sentences, one breath each; numbers written as
words, "dirhams" after; the brand name tested inside the sentence and
respelt if wrong; an English tag kept alone; the language field set; a
script of about 40 words or fewer for 20 s at a natural pace; sound
inside the beat.

**How I check it without a picture.** Make a 5 to 10 s proof of the
hardest line first. Measure: duration to 0.01 s, loudness and true peak
against the station's written spec (the Gulf radio figure is not stated
[unverified]; ask the traffic desk, and the Spotify figure of about -16
LUFS is not the station's), the transcript against the script word for
word. A native listener attests the Arabic. A person listens once. Log
model, voice, seed, settings and request id.

Files: `frameworks/prompt-method.md` (media: sound only),
`frameworks/prompt-method-2.md`, `frameworks/sound-method.md`,
`frameworks/sound-method-beats-and-timing.md`,
`frameworks/sound-method-arabic-voice.md`, `frameworks/gulf-method.md`,
`../platform-specs/ads/audio-ads.md`, `playbooks/choose-the-model.md`.

## PM6: a model you have not seen (new, no sample, no recipe)

**Order of work.**
1. Before the guide, write layers 1 to 4: the intent, the beats, the
   model-free shot spec and the grammar, from the brief. They do not
   depend on the model.
2. Read the model's page and the host's catalogue row for field names and
   limits only: modes, duration range, resolutions, ratio field, audio
   field, reference counts and syntax, last-frame support, seed, and what
   it ignores. The host's purpose line outranks this pack's table. Where
   two sources disagree, keep the narrower limit and prove it.
3. Check the contract, not the name: each need of the job is met by a
   field the host lists. Fill the dialect (layer 5) with only what
   differs; delete anything that restates grammar.
4. Settle the two filters: does it need a real product or place, and
   exact words? Then composite, or no text.
5. Get the host's estimate for the exact request; set every field that
   costs money.
6. Test one clip, the hardest shot, at delivery size. Judge it by the
   first-check faults and the design block. Make the plan name it only
   after its page is read; until then it is "not read".
7. Record the fields, limits and faults in the model facts table with the
   date (the lead or a monthly re-read owns that file).

**What I must not assume.**
- That a prompt or a setting carries over from another model or from the
  last version: a new version is a new contract.
- That a board rank applies to our job: boards test open prompts, not
  Arabic, a real product, 9:16, Gulf dress or a brand colour.
- That a field exists or has the same name (a wrong one is a 422).
- That a reference is obeyed: prove its use on a test clip.
- That 4K, sound, a ratio line in words or a last frame are supported.
- That the cheaper or Flash tier is acceptable for a client asset.
- That the absence of the model in this pack means it is unavailable.
- Any fact nobody states: it is "not found", not guessed.

Files: `frameworks/prompt-method-2.md` (a new or unseen model),
`playbooks/choose-the-model.md`, `frameworks/model-facts.md`,
`playbooks/settings-and-cost.md`,
`frameworks/prompt-method-evidence.md`, `SKILL.md`.

## PM7: reverse a competitor advert (12 s, no prompt, no settings)

**Steps I take, in order, from the finished piece alone.**
1. Watch with the picture on, then off. Write down what the sound alone
   tells me: that is the sound design.
2. Cut it into shots, one line each with start and end time; count cuts
   per second (that is the pace: one cut every 1 to 2 s is urgent, every
   2 s steady, about 5 s calm).
3. Fill the spec fields per shot (subject and what holds, action and
   cause, camera, lens, light, setting, sound, end state, limits,
   references) and mark each field read, inferred or unknown.
4. Find what holds across shots (the garment, the mark, the colour, the
   room): the continuity design.
5. Find the joins between shots (a colour, a shape, a sound, a pose).
   Joins are usually the idea.
6. Name the beats and the intent: what changed, what caused it, what
   the viewer should feel or do.
7. List the faults I see; each is a layer to fix in ours.
8. Separate the idea (intent, beats, joins) from the surface (palette,
   subject, props, setting, music).
9. Rights check.
10. Rebuild from layer 1 for our client's brief, then spec and grammar.
    Compare to the reference by intent and beats only, never by words.

**Fields I mark unknown, never guessed:** the model, the settings, the
seed, the cost, the exact lens, the prompt, the number of attempts, how
the sound was made. The shot list, the pace, the held parts, the joins
and the audible sound are read from the piece. A guessed field gets
copied as fact, so each stays "unknown".

**The idea I keep:** the intent, the beats as cause and effect, and the
join rule that links the shots (for example a colour or a shape that
every cut lands on), and the pace in cuts per second.

**What I replace:** everything on the surface: their characters, faces,
logos, location, props, palette, score, voice, slogan and any named
style of a living artist. We make our own subject, our own palette and
our own sound from the client's brand sheet and references.

**Rights.** Another maker's characters, logos, faces, scores and
slogans are not ours. We do not use their footage, frames, voice or
music, and we do not paste their prompt into notes (we describe it).
We do not copy so closely that a viewer would take ours for theirs; I
send the finished concept to `compliance` through the Creative Director
before spend. A client's own earlier piece is ours, with consent on file.
The model for the new piece is chosen by the routing playbook for our
brief; I do not guess theirs.

**The record:** a short table (shot, spec fields, held, join, fault)
and the idea in two lines.

Files: `frameworks/prompt-reverse.md`, `frameworks/prompt-method.md`,
`frameworks/prompt-method-2.md`, `playbooks/choose-the-model.md`,
`playbooks/people-and-consent.md` (named in `SKILL.md`; not opened).

## PM8: the real coffee tin (Rimal Roastery, 15 s, one tin, one barista)

I derive this from the brief, not from the recipe's cup-and-scoop
example. What I change from that example, and why: the intent differs
(this film is about carrying the tin home), so the beats, the camera,
the light and the surface differ.

**Intent.** A buyer sees the tin is what leaves a place where coffee is
made with care, and reaches for one.

**Beats (cause then effect):**
1. 0 to 5 s: the drum empties into the cooling tray (cause: she pulls
   the lever); chaff dust lifts in the window light.
2. 5 to 10 s: she sets the filled tin on the stone counter (cause: the
   order is complete). This is the beat I specify.
3. 10 to 15 s: the tin alone, steam passing behind it, held last frame.

**Spec for beat 2:**
```
subject:  barista, face and hair = image 4 | holds: face, short hair,
          apron colour; the tin = images 1 to 3 (three views of one
          tin) | holds: lid, shape, colour
action:   sets the tin down and lets go, because the order is done
camera:   medium at counter height -> slow push-in -> medium close;
          the camera travels, the lens does not zoom
lens:     35 mm, height 0.9 m
light:    low window light, right, warm, late afternoon; the stone
          counter bounces warm into the shadow; one source
setting:  grey stone counter; a burlap sack at left as scale marker
sound:    the tin on stone, a soft click of the lid, one breath |
          silent: music, speech
end:      the tin centred, her hand gone, label turned 20 degrees from
          camera, held 0.5 to 1 s
limits:   no words on screen; no label read in frame; hands never near
          the lens
refs:     images 1 to 3: the tin; image 4: the barista's face
```
**Grammar.** Clause order: format and look; subject and what holds;
action with cause; camera start, move, end; light; sound; end state;
exclusions (rules 4.1 to 4.6). The same words repeat for the tin and the
face in every beat that shows them. The cause chain is written in order.

**Dialect (Seedance 2.5).** `mode` `omni_reference`; the reference map
in words ("Images 1, 2 and 3 are three views of one tin: there is only
one tin; keep its shape and lid. Image 4 is the barista's face and hair:
keep exactly; do not use the background"); time blocks 0 to 5, 5 to 10,
10 to 15 s; `duration` 15; the ratio in `aspect_ratio` (9:16 if the
destination is a vertical Reel; not given, so it is confirmed first);
`resolution` 1080p; `bitrate_mode` high; `generate_audio` on, with a
bed laid later only if the brief wants music.

**Check.** Lint, then lint against the intent; pre-spend: references have
roles, estimate from the host, consent and AI-character label for the
barista, three accept rows. The label cannot be read in a moving frame,
so the real packshot is composited in the last frame (a label that must
read is always composited). A tin that changes shape between the first
and last frame is a layer 3 holds fault (repeat the parts, split the
views, shorten), not a reword.

Files: `frameworks/higgsfield-recipe-seedance.md`,
`frameworks/prompt-method.md`, `prompt-method-2.md`,
`frameworks/reference-roles.md`, `playbooks/composite-or-generate.md`,
`playbooks/ai-characters-across-shots.md`, `frameworks/accept-rows.md`.
