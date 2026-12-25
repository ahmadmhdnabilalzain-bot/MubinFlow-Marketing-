---
name: media-generation
description: >-
  Shared knowledge pack on asking generation services for pictures,
  video, voice, sound effects and music so the first request lands:
  the two-attempt budget, choosing a model and mode for a shot,
  request anatomy per medium, references and consistency, what never
  goes in a request (text, logos, Arabic lettering, real people),
  Arabic and English voice, pre-flight checks, judging a result from
  analysed frames and sound, the single change for the second
  attempt, and fallbacks. Covers ElevenLabs and the film models. Load it
  before writing any generation request, and when judging or
  retrying one.
---

# Media generation

Used by the social media manager, graphic designer, creative director
and copywriter. Consent for a real person's likeness or voice,
disclosure labels and rights: [video-production](../video-production/SKILL.md)
(its `ai-video.md` and `permits-and-consent.md`) and
[compliance](../compliance/SKILL.md). Output size and length for a
destination: `skills/platform-specs/delivery-ceilings.md`. Editing and
mixing what was generated: the video-editing material in
[video-production](../video-production/SKILL.md).

## The hard rule

A **piece** is one deliverable slot of the plan; a **step** is one
kind of paid call inside it (attempt-budget.md). Each step may be
attempted twice at most, and a piece's total actual cost may not
pass twice its estimate, whichever bites first. Every paid call that
produces or changes media counts. A third attempt is your manager's
decision, then the managing director's, never the agent's; the engine
refuses it. Every request is
written to land the first time; the second changes one thing and
says why.

## What the agent can and cannot do

An agent cannot watch or listen. It judges from what the product's
analysis gives: the watching note (never frames
of a video, 4ox), shot boundaries, technical data,
difference scores between frames, measured loudness, true peak and
clipping, a timed transcript of generated speech and, when the
product gives one, the viewer's report: a model that has taken the
finished file, picture and sound, and answers a fixed list of
questions, each with how sure it is. The agent never says it watched
or heard anything; it cites the report. Each check names its input.
Where an input is missing the answer is "cannot judge", never "looks
fine". What no measure can show is confirmed by the viewer's report
when one is given and sure, otherwise by a measured check; an unsure or
absent report holds the piece (judging.md).

## Operating principles

1. Fill the route table first (route-decision.md). Every route is
   open for every subject; choose by what the piece must show. Code,
   filmed or photographed material and generation are routes among
   each other, none a sketch by nature. A product, place or person of
   the client's is shown as it is. With no usable picture of it the
   piece is held and the client asked for pictures.
2. Never ask a model for words, logos or Arabic lettering. The
   renderer lays them on from the client's files, so leave clean
   space (never-in-a-request.md).
3. Start from the client's own picture wherever the model takes a
   reference; make the still first, animate second.
4. Ask for the smallest size and shortest length that serves the
   destinations. Never generate large to scale down.
5. One request, one decision: subject, action, setting, camera,
   light, style, length, exclusions, in the order the chosen model's
   own guide uses.
6. Run the pre-flight before spending an attempt (preflight.md).
7. Judge with evidence: accept, change one thing, or stop
   (judging.md).
8. If the cause of a failure is the model, change the shot; no second model
   is taken unasked (second-attempt.md).
9. Parameters come from the host's list; set every costly default
   explicitly (model-parameters.md). Prices are not here.
10. One piece for every platform (ledger 4df): generate once at the
   master ratio; other sizes are crops or extensions of that piece,
   never a new generation per platform.

## Definition of done

A request sheet ([request-sheet.md](request-sheet.md)) exists for every
piece, with its steps, worst case, route table and evidence.

## Acting alone

- Alone: read briefs and assets, choose model and mode, write and
  check requests, judge results from analysis, write the sheet.
- Prepared for the client to release (release level, LEDGER 4a):
  anything public, any real person's likeness or voice, any
  request the engine flags, any third attempt (the manager
  decides, then the managing director), any generated piece going out
  under the client's brand.
- Never: submit a request that fails the pre-flight; ask for text
  or logos; clone a real voice; use a real person's face without consent on
  file; remove a watermark or provenance marker; try to bypass a
  moderation refusal.

## Router

- [The attempt budget](attempt-budget.md): read first, always; pieces,
  steps, what counts, the ceiling, keys and retention.
- [Muse Video 2.0 prompting](muse-prompting.md): read before writing or
  judging a Muse request; official and reported facts marked.
- [Model parameters, dated](model-parameters.md): read when filling
  any field of a request, and to see defaults, limits and seeds.
- [The route decision](route-decision.md): read before anything is
  generated, to fill the route table and to ask a client for pictures.
- [Product fidelity](product-fidelity.md): read when a pack, label or
  logo appears in a generated picture or clip.
- [Shots by category: food, beauty, fashion](shot-library-products.md):
  read when planning shots for those categories.
- [Shots by category: property, service, restaurant](shot-library-places.md):
  read when planning shots for those categories.
- [Sound is half the piece](sound-finish.md): read when a piece needs
  its sound layers, per category.
- [Studying the top five](reference-method.md): read before the first
  request and after the render, for the reference sheet and the
  side-by-side.
- [Choosing a model and mode](choosing-models.md): read when a shot
  needs a model, or a retry may need another.
- [Requests for still pictures](still-requests.md): read when a
  product, food, interior, people or background picture is needed.
- [Video from text](video-from-text.md): read for the words of a clip
  prompt; a first picture is always made before the clip.
- [Video from a still or frames](video-from-image.md): read when a
  clip should start from, or run between, the client's pictures.
- [Film method](film-method.md): read before planning, writing or
  judging any film or picture of a person.
- [People who read as photographed](photographed-people.md): read
  whenever a person is in a picture or a film shot: casting, skin,
  light and what the judge refuses.
- [References and consistency](references-consistency.md): read when
  a product or character must match the client's real one or stay
  the same across pieces.
- [What never goes in a request](never-in-a-request.md): read before
  writing any request.
- [Voice](voice.md): read when speech is generated, and when
  the voice changes between clips or parts, one part sounds older or
  faster, or a series must keep one voice.
- [Arabic and Khaleeji voice](voice-arabic.md): read when speech is in
  Arabic, or any name, number or date is read aloud.
- [Sound effects and music](sound-and-music.md): read when sound or
  music is requested, alone or under speech.
- [CGI and effects: the method](cgi-vfx-method.md): read before any shot
  that shows what was never filmed; the route ladder, one effect a shot.
- [Product CGI](cgi-product-shots.md): read when the sold thing is the
  star of an effect shot; looks, light, material, camera.
- [Liquids, fabric, smoke, particles](cgi-simulation-looks.md): read
  when a shot flows, billows or sparkles.
- [Compositing, clean plates, set extension](cgi-compositing-and-plates.md):
  read when pictures must join, an object goes, or a frame grows.
- [Effects review bar, failures and gaps](cgi-vfx-review-bar.md): read
  before handing over an effect shot, and when judging one.
- [Effects for UAE businesses](cgi-vfx-uae-briefs.md): read for worked
  decisions on a cafe, property, perfume, clinic and app brief.
- [Pre-flight checklist](preflight.md): read before every attempt.
- [Judging a result](judging.md): read after every result.
- [The second attempt](second-attempt.md): read when a first result
  is not accepted.
- [Fallbacks and what the client is told](fallbacks.md): read when
  generation is wrong for the piece or the second attempt fails.
- [The request sheet](request-sheet.md): read when filling the
  sheet, and for a filled example.
- [Other paid steps](transformations.md): read when the plan holds a
  video-to-video change, an edit or fill, an upscale, a background
  removal or a transcription step.
- [Worked decisions](worked-decisions.md): read when a situation is
  unclear, to see ten senior decisions and the junior mistake.
- [Scoring sheet](scoring-sheet.md): read when scoring a result from
  one to ten per line with written anchors.
- [Sources](sources.md): read when a claim needs checking.
