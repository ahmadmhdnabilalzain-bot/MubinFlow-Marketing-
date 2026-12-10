# Digest: four documents on AI filmmaking

Short names used for sourcing: **BK** = BKFILM guide, **LU** = Lingnan workshop, **DAV** = Davaasambuu paper, **COMP** = the 48-page compilation. Page numbers are PDF pages.

## Documents

1. **BK**: "AI Filmmaking Master Guide" by Bahadir Karasu (BKFILM Workshop). 75 pages. Practitioner guide by an independent director/editor, built on his AI films Boiling Point (feature), The Other (short) and First Contact Protocol. Undated. Method-heavy, deliberately light on tool settings. Visual-led: each page gives one decision and a 3-step action strip.
2. **LU**: "AI-powered Video Editing Workshop", Suntong Qi, Dept of Marketing and International Business, Lingnan University (Hong Kong). 23 pages of slides. Undated (refers to 2025 models). Thin; useful mainly for prompt contrast examples and a tool list.
3. **DAV**: "Film Production Artificial Intelligence Use", Tsengel Davaasambuu, Art and Design Review 13(3), 210-220. Published 28 July 2025. Literature review of AI across the film pipeline, Hollywood labour disputes and global adoption. Context, not technique.
4. **COMP**: untitled 48-page compilation of web articles. Contents: "How to Make an AI Film: A Step-by-Step AI Filmmaking Pipeline" (p.1-10, undated tutorial); "How to Generate an AI Film" (starryai, dated 20 Oct 2025, p.10-18); a short tool list (p.19); a LinkedIn "7 instructions" prompt framework (Patrick Chataignier, p.20); "How to Make a Movie with AI" (Evelyn Harper, 8 July 2025, p.21-24); a skills infographic (p.26); "AI Filmmaking: How to Create an AI Film from Idea to Export" (Melies platform, p.27-35, undated, strongest practical section); "AI Filmmaking in 2025" (Fliki, 25 Apr 2025, p.36-40); "Movie AI" (upuply.com, created 11 Oct 2025, p.41-48). Much of it is vendor marketing; credit figures are vendor-specific.

Caveat on sourcing: only BK and the Melies part of COMP contain real production method. LU, DAV and the starryai, Fliki, upuply and Harper pieces are generic or promotional. Treat named model versions and credit prices as dated claims to verify.

---

## 1. Pipeline order (the master sequence)

**COMP p.1-9 (tutorial), the cleanest end-to-end order:**
1. Ideation: a one-to-three-line concept with a hook, an emotional angle and visual potential. Ask the LLM for several ideas and pick one. Example hook given: two spies each unknowingly assigned to kill the other; emotional angle "rekindled love versus unresolved betrayal"; visual potential "split-screen combat, mirror fight choreography" (p.3).
2. Plot: expand the locked idea into acts (setup, conflict and escalation, resolution or cliffhanger). Introduce nothing new beyond the idea. Plot comes before script on purpose (p.4-5).
3. Character bible: per character, name, age, gender, ethnicity or skin tone, facial features, hairstyle, body type, typical clothing, personality, flaws, body language, speech style. It is the "single source of truth" for that character (p.5).
4. Reference images: feed the bible to an image model (Nano Banana Pro via Gemini is named). Ask for ultra-photoreal cinematic references, "indistinguishable from real photography", natural skin texture with pores and imperfections, realistic lighting and depth of field, stated lens and shadow depth. State the look as "stills from a movie, not animation, not CGI, not AI artefacts". Repeat per character. Save in project folder > characters > one subfolder per character (p.6).
5. Script: scene title, location, time, characters present, then dialogue and action beneath. Cinematic, with scene detail (p.7).
6. Scene breakdown: sequence > scene > shot (shot = single camera view). A scene might hold 10 or 20 shots. Ask the LLM for a shot-by-shot breakdown "with high realism and detail" giving angle, framing and visual focus per shot (p.7-8).
7. Image per shot (two routes, see section 4), then image-to-video per shot, dialogue included in the prompt where needed (p.8-9).
8. Edit: trim clips, shots to scenes, scenes to sequences, sequences to film (p.9).
9. Sound design last: ambience, effects, music matched to scene emotion (p.9).
10. Export (p.9).

**COMP p.19 (shorter list):** ideation, scriptwriting, visuals, storyboarding, video production with consistent character and style, editing with audio and sound design.

**COMP Melies, 8 steps (p.27):** concept, characters (cast an AI actor), storyboard, visual direction, video production, editing on timeline, audio, export.

**BK structure (p.3-5):** (1) decide what the scene needs; (2) build and direct the material; (3) find the scene in picture and sound. Chapters: story and production planning, virtual set and continuity, image and video generation, editing and catharsis, sound from the ground up, finishing and delivery, case studies, worksheets. The author returns to one question at every stage: "what does the audience need from this moment?" (p.73).

---

## 2. Story and planning methods (BK ch.1, p.6-12)

- **One-sentence change (p.6):** write the change the scene delivers in one sentence, name the character whose experience leads, describe one image or sound that reveals it. Keep that sentence above the shot list. A frame earns its place only if it helps the scene do that work; this stops a flashy shot upstaging the character.
- **Scene contract (p.7):** write the scene as an exchange of information. Mark what each character knows on entry, what the audience knows, and what changes by the exit. Circle the first irreversible change and the face or action that lands it. Test: remove the explanatory line; if meaning is lost, add a visual or behavioural clue to the coverage. If a cut gives the answer away early, reorder images before generating more.
- **Two timelines (p.8):** keep story chronology separate from screen order. A sheet with columns: scene ID, story date or relative time, screen order, point of view, reveal. Track ages, wardrobe, geography and character knowledge at each flashback jump.
- **Point of view (p.9):** decide what the audience sees and what stays outside the frame; frame size follows. Storyboard the same beat once as a wide and once as a close-up and compare which creates the intended question. Example: a tight eye close-up gives a human detail while withholding the room.
- **Design for the generation window (p.10):** a generation gives roughly 5-10 seconds. Linked actions can exceed what can be directed reliably in that window. List the actions in order, mark which need continuous motion, and split the rest across shots (a step, a hand movement, a reaction can each be a separate shot). Know which action the viewer must see to believe the next. Build a test clip when a sequence truly needs unbroken action.
- **Proof scene (p.11):** before committing to a feature, produce one representative scene end to end (at least two angles, a performance change, a sound transition) from reference through generation, edit and export, and watch it at normal speed. Track hours, attempts and usable seconds separately and use the figures to estimate the rest.
- **Budget in usable seconds (p.12):** five finished seconds may need several attempts; some good material only works as a brief insert. Estimate low, typical and high attempt counts per shot class (a locked reaction and a continuous physical action are different classes). Update from actual results. Log generation cost and review time; sorting alternatives can take longer than submitting them. Keep reserve for pickups and revisions.
- **Numbers from BK:** The Other's production record lists more than 1,200 AI-generated images, using Grok and Higgsfield for visuals, Suno for music, ElevenLabs for sound design (p.63). A 10-second generation may supply "one valuable second" (p.26). The author reports 65 per cent usable for Grok Imagine in his own production experience (p.33) and stresses reporting numerator, denominator and a definition of "usable".

---

## 3. Consistency methods (characters, wardrobe, props, places, light)

**Visual bible (BK p.14):** give each reference a job: one image for the face, another for costume, another for the room. Select identity, wardrobe and environment anchors; write the light and palette for the sequence; record how the look may change over time. Keep a clean sheet readable at a glance while writing a prompt.

**Identity lock (BK p.15):** when a face drifts, go back to a clear identity reference and check it still reads as the same person at the needed angle and distance. Check silhouette, eyes and face from the new angle, and how the person sits in the space (gaze direction, body in the car). With several faces in a prompt, identify exactly which reference belongs to which person.

**Wardrobe and prop state (BK p.16):** list wardrobe per scene (e.g. burgundy shirt, tied-back hair carried across angles). Track each prop before and after each beat (sugar packet on table, in hand, put down). Record which hand holds a prop. Compare adjacent frames before animating. Write prop state beside each shot so you can cut on movement without an object jumping.

**Map the set before coverage (BK p.17):** a reverse angle showed a wall and window and a bar behind one actor; the wide implied a different layout. Fix: sketch a rough floor plan (actors, doors, windows, furniture, camera side of the axis), regenerate related views with the depth behind both actors specified, compare every background to the wide. Even a wide that gets little screen time is a useful check on the room. A 3x3 storyboard contact sheet of the café was used for this (p.17).

**Eyelines and axis (BK p.18):** on the wide, mark the eyeline (e.g. Tom screen left looking right, Marisol screen right looking left). Set each reverse from the same side. Check the height of the look (too high or past the lens reads as not talking to the person opposite). Check eyes after motion as well as on the first frame. If the axis changes deliberately, give a readable bridge (wider view or camera move).

**Performance in beats (BK p.19):** name the emotion under the line; give the actor an observable change (voice rises, others turn to look); specify what triggers the listener's reaction. Write change as a sequence of behaviours. A held look or pause can carry a beat; leave room in the clip before asking for another action.

**Motif (BK p.20):** introduce a physical condition (heat), repeat an image (ceiling fans) with a changed dramatic function, connect the final beat to the accumulated pressure. Leave room between appearances so each registers.

**Mood across a film (BK p.21):** one visual reference per location; track the shared choices that give a recognisable texture; name the light source and its relationship to the face; compare each new angle to its sequence. Keep relationships (cool shadows, warm practicals) rather than forcing one hue.

**Colour composition (BK p.22-24):** set a dominant field; give the eye a quieter area; watch the balance across cuts; judge colour by where it sits around faces (a small light patch can outweigh a large midtone area). Café: amber practicals, wood and cream plaster, burgundy blouse against a cool night through the windows. The Other: cool blue/cyan dominance with warm practicals placed deliberately; check where the eye lands before adjusting saturation. BK notes the swatches are illustrative, not a technical grade.

**Lock the look in the platform (COMP Melies, p.30):** pick one colour grade (teal and orange for blockbuster, monochrome for noir, filmic or faded for indie) and use it across all scenes; pick an overall mood and an era if relevant. Per scene vary camera angle (low for power, Dutch tilt for unease, over-the-shoulder for dialogue), lighting (golden hour for warmth, low-key noir for tension), expressions, weather. Melies says its library has 130+ style presets in 11 categories (p.31).

**Cast a fixed "AI actor" (COMP Melies p.28):** pick one pre-built actor per character (148 in the library, filterable by gender, age group, type), note which actor maps to which character, and keep the appearance constant across scenes. Scene prompts then describe setting, action and mood only; the actor handles appearance. 2-4 main characters for a short; background characters through prompts. Melies' claim: same actor plus same grade variation handles character and visual continuity (p.33).

**Generic consistency tips (COMP):** reuse the same reference image every time a character appears (p.8, 13); white backgrounds for easier editing later (starryai p.13); attach the same character reference images to every shot of the scene (p.8). The 7-part prompt template ends with a KEEP line listing elements that must stay constant (p.20).

---

## 4. Image and video generation technique

**Write a shot by its function (BK p.26):** start with why the audience needs it. Two-shot establishes the relationship; close-up shows how someone receives a line; insert shows what the actor hides. Then specify composition, movement and duration. Add approximate usable duration to the shot list.

**Coverage order (BK p.27):** wide (orient), closer angles at the change in the exchange, cut out to the room when the argument becomes public. Build a contact sheet in intended edit order and ask what each cut adds before producing more angles.

**Choose the starting frame (BK p.28):** approve composition, check what must stay stable, define what must change in motion. Keep a copy of the chosen still linked to the video take so any retry starts from the same frame. Example: a bird's-eye reflection showing fire to imply an off-frame event; a separate low scorpion frame with a distant fire.

**Two prompts per shot (BK p.29):** separate the still brief (subject, framing, light, space, foreground and background) from the motion brief (what moves, in what order, what the camera does). State what stays soft, fixed or outside the frame. Example motion brief: the bird lifts early, slow push-in, the distant fire and smoke remain out of focus.

**Timing the cut (BK p.30):** phrase timing relative to the movement needed (takeoff within the first second). A clip can be technically fine but miss the cut when action starts late. Scrub the render to find the real onset.

**Camera movement (BK p.31):** one clear task for the camera; name the subject's main movement; check framing and focus at the end. Quick camera move plus actor movement plus changing background makes each instruction harder to judge in a short clip. Compare a locked take with a moving one under the same sound and cut.

**Usable motion and handles (BK p.32):** check what a clip hands to the next one (direction, hand position, eyeline, speed). Look for usable frames before and after the intended cut; a clip that only works in its middle can still be used there. Keep small handles so the edit can shift a few frames once sound is in.

**Review the moving image (BK p.34):** play at normal speed, then go back to parts that look wrong. Failure example: a kiss shot darkened several seconds in. Check exposure, face, detail and motion after the starting image. Compare source clip and timeline at the same beat: the defect may be in the generation, the grade or the transition.

**Preserve approved choices (BK p.35):** when asking for a closer angle or different background, describe the single change and list the protected details (distance to the fire, colour palette, identity). Save accepted and rejected versions with a short reason; a rejected take may hold a useful insert. Compare variants in the same edit position.

**Variants and model fit log (BK p.33):** record model version, shot type, number of attempts and the definition of usable. A steady face close-up is a different task from a person crossing a room handling an object. Keep results with the shot class.

**Image routes (COMP p.8):**
- Route A, shot by shot: shot description to image prompt (Nano Banana named), image to video tool (Veo 3 named), same character references attached each time.
- Route B, storyboard (called more professional): generate a 3x3 or 3x4 grid showing multiple shots of one scene at once to hold camera consistency and action continuity, then make a clip per shot.
- Sound rule: tell the video model not to generate background music; allow natural effects (footsteps, punches, shouting); do music in the edit (p.9).

**Prompt structures:**
- Seven-part director template (COMP p.20, LinkedIn, Patrick Chataignier): 1 ROLE (e.g. professional anime animator, cinematic director), 2 STYLE, 3 CHARACTERS (short description plus clothing), 4 SCENE (environment and camera), 5 ACTION (numbered sequence), 6 TECHNICAL (constraints, e.g. natural motion, correct anatomy), 7 KEEP (elements to hold consistent). Example given: young samurai, blue armour and red scarf, mountain cliff at sunset, he stands still, slowly draws his sword, then dashes forward; keep the scarf and sunset lighting consistent.
- LU contrast (p.12-13): vague version "a single goldfish swimming gently in a clear glass bathtub... seamless loop" versus a stronger one that specifies a close tight frame, a pitch-black night room, a slow left-to-right swim, still water apart from ripples, soft minimal ambient light, "realistic cinematic style, 4K, shallow depth of field", and an exact-return loop ("returns to its exact starting position and motion"). The authors highlight the added framing and motion directions as the improvement.
- LU multi-scene (p.14-15): vague single prompt for a Hong Kong time-lapse versus a global style block (cinematic, realistic 4K, shallow depth of field, golden hour into rainy night, amber with neon red/blue, consistent warm colour temperature, each clip 3-4 seconds, designed to loop) plus five separate scene prompts, each a self-contained shot description with angle and lighting. Lesson: one shared style header plus per-clip shot prompts. Note the sample outputs still show garbled signage text, an uncorrected failure.
- LU generic image tips (p.9): precise language, specify the style, include emotion or mood descriptors, avoid policy-violating content.
- Motion prompt examples (COMP Melies p.31-32): static with subtle movement ("slight breeze moves hair, character breathes naturally, background leaves rustle gently"); character action ("slowly stands up from the chair, turns to face the window, hands clenched at sides"); camera ("camera slowly dollies in toward the face, shallow depth of field increases, background goes soft"); dynamic ("running through the corridor, camera tracking from the side, coat flowing behind, fluorescent lights flickering overhead").
- Scene image prompts (COMP Melies p.29): opening "standing at the edge of a fog-covered pier at dawn, calm water, distant city lights, melancholic atmosphere"; confrontation "across a table in an interrogation room, harsh overhead fluorescent lighting, tense, leaning forward"; climax "running through a crowded market at night, neon signs, rain, motion blur in background, urgent energy".
- starryai article (p.13): reference image into Runway, Pika or Synthesia to animate; styles Pixar, cyberpunk, anime to match tone.

**Cheap-to-expensive iteration (COMP Melies, p.29, 31-32, 34):**
- Images: test composition with Flux Schnell (2 credits), then upgrade the prompt that works to Seedream 4.5 (10 credits) or Flux Pro (15 credits) for production quality. Aspect: 16:9 standard, 21:9 cinematic widescreen.
- Video model table (columns partly cut off, the number appears to be credits per clip): highest-quality hero shot, Veo 3.1, 400; best overall, Kling v3 Pro, 100; longer dialogue scenes, Kling v3 Standard, 60; camera-specific movements, LTX 2 Pro, 50; quick test renders, LTX 2 Pro or WAN v2.2, 50-60.
- Iteration: first pass with LTX 2 Pro to test the motion prompt cheaply, refine the prompt, final render with Kling v3 Pro or Veo 3.1 for hero shots. Not every shot needs a premium model: cheap for quick cuts and backgrounds; expensive for close-ups and key moments.
- Veo 3.1 generates native audio with the video; other models need audio added on the timeline (p.33).
- Name finalised frames with a clear convention to build a shot list, as a real production does (p.31).

**Frame counts and durations:** 1-2 minute short needs about 10-20 shots, at least one key frame per shot, several for important scenes (COMP p.29). Script length: 30 to 90 seconds works best for AI video (starryai, COMP p.12). LU stresses clip length 3-4 s in the Hong Kong example and 5-10 key frames for a storyboard (p.18).

**Not covered by any of the four:** first/last-frame chaining, seeds, trained LoRAs or identity models, character-sheet turnaround methods beyond "reference images", lip-sync mechanics, upscaling settings. Where the documents touch these, it is only a headline (see section 7 and 9).

---

## 5. Shot planning, storyboarding and editing rules

**Storyboard process (LU p.18-19):** input script description; generate 5-10 key frames; keep visual style consistent via prompt engineering and parameter settings; sequence and annotate with shot descriptions and transition cues. Storyboarder.ai shown as an example tool with Scene/Shot numbering and edit, retry, variation and upload per panel (p.19; the character name is tagged in prompts to keep identity).

**Script step (LU p.16-17):** provide detailed scene descriptions and character backgrounds, iterate dialogue for realism, add emotional depth, adjust pacing and tension. Workflow: AI first draft, human edit for logic and rhythm, compare several versions. Recommended LLMs listed: Doubao, Tongyi Qianwen, DeepSeek, Grok, Claude.

**Pacing guide (COMP Melies p.32):**
- Establishing shots hold 3-5 s.
- Dialogue and action cut faster: 2-3 s per shot.
- Emotional moments hold on close-ups 3-4 s.
- Scene transitions can hold longer with mood shifts.
- Continuity questions per cut: lighting match between adjacent shots, character position consistent, colour grade consistent.

**Cutting short generations (BK p.37):** assemble the action as the audience will understand it. A cut can carry a hand movement forward, pass from face to object, or let sound imply an action. Reserve continuous shots for moments where the full movement matters. When the generation window forces a cut, find a cut that expresses the same beat at a rhythm the footage can hold. Write each visible action, assign a shot per necessary beat, bridge gaps with movement, reaction or sound. If the action reads differently after the cut, revisit coverage before adding a visual effect.

**Whose scene is it (BK p.38):** on a review the agreement sequence held the story with one character just when the other needed room to learn the truth. Watch the scenes on either side, locate the shift in audience attention, rewrite the beat that needs space. Track the reason with the revision.

**Reaction room (BK p.39):** mark the line's turning word, find a reaction shot with usable duration, try the cut with dialogue continuing. A good reaction can hide a discontinuity in a longer action if it belongs to the same moment. Compare the scene with and without the reaction.

**Cause and effect (BK p.40):** make the chain readable through adjacent shots (light changes, a figure reacts, dust arrives). Test by removing a linking shot. If the viewer must guess the cause, clarify it in image or sound. Compare a cue before its image with a cue after it.

**Case: the first explosion cut (BK p.41-44).** First edit cut a shout to a direct explosion shot (Eisenstein-style rhythm); on full-film review the generated explosion looked cheap at the moment belief was needed. Revision: move the viewpoint to the desert, show the first flash as a reflection in a bird's eye, add a scorpion foreground, keep the fire distant and let smoke and dust carry consequence. Rule: a payoff shot the model cannot render convincingly should be replaced by a viewpoint change, not fixed by regenerating. Also the fan after the dream: cut from dream shock to waking to a ceiling fan to give release; use an ordinary recurring object.

**Catharsis (BK p.43):** prompt direction builds a credible performance; the edit decides whether the reaction arrives at the right time and whether the audience was prepared. Judge payoff in the context of the whole scene with sound. If belief breaks, change the point of view.

**Three scales of review (BK p.45):** frame by frame (defects, usable edges), scene speed (geography, timing, performance), whole film (is the scene getting the right attention). Log frame or timecode and scale of problem before changing the shot.

**Timeline structure (COMP, various):** import clips, arrange in story order, trim, adjust timing (Melies p.32). Editors named: CapCut, Premiere Pro, Descript (COMP p.17). "Storytelling matters more than visual perfection"; keep scenes short and impactful; use filters or colour grading for consistency across shots.

---

## 6. Sound, voice and lip-sync

**BK ch.5 sound method (p.47-53):**
- Start from an empty set: no synchronised recording exists on a virtual set. Watch the scene once without sound; mark visible and implied (off-frame) sources and the sounds the viewer should notice; build a baseline environment before accents. Layers: dialogue, perspective, ambience, Foley, effects, music, all controllable in the cut.
- Keep, replace or blend generated audio (p.48): keep it if clear and landing on the action; replace if timing, noise or perspective feels artificial; blend usable pieces with other layers (an isolated click can work where generated ambience jumps shot to shot). Compare at matched listening levels and check any replacement stays in sync.
- Room tone and Foley (p.49): build a continuous sound floor (interior texture, distant customers, a quiet place for dialogue) so angle changes feel continuous. Spot cups, chair shifts, packet movement only where the image or story calls for them, frame by frame. Closer mic perspective can follow attention without changing the room's identity. Adjust distance, level and decay.
- Dialogue editing (p.50): listen for sense and for breath before and after a line. Different generations of the same words have different timing. Transcription helped sort alternate Spanish lines before assembling a sequence. Label each line and alternatives, choose the version that fits the beat, align breath, emphasis and cut points. Keep names and language notes with line IDs; recheck subtitles after changing a reading.
- Bridging sound over the picture cut (p.51): let the next shot's sound enter early, or let a line continue after leaving the speaker. Example: the fan sound begins just before the cut to lead to the waking room versus entering with the image for more emphasis. Compare with a synchronised entrance.
- Music and silence (p.52): music can set the length of a sequence; in dialogue, leave room for a line or a small action. Cut and listen with music, then without, to check the scene's own rhythm survives. Use separate dialogue, effects and music tracks.
- Mix in passes (p.53): dialogue and essential cues first; ambience, objects and bigger effects around them; second pass for transitions (room tone that drops out, effects that stop abruptly). Check on headphones and small speakers at a reasonable level. Keep the editable session and separate dialogue, music, effects stems for localisation.
- Sound spotting worksheet fields (p.71): timecode, sound source, on-screen or off-screen, keep/replace/blend, sync cue, track, review.

**Tools named for voice and sound:**
- BK: Suno (music), ElevenLabs (sound design) (p.63).
- LU p.22: ElevenLabs, Suno, Jianying, Hunyuan for voiceover, background music, sound effects; choose voice characteristics per character and adjust emotional tone.
- COMP: ElevenLabs and Heygen voices in 175+ languages (starryai, p.16); Fliki claims 2,500+ voices in 80+ languages and voice cloning in 30+ languages (p.39; vendor claim); Descript, Murf, Fliki for narration (p.38).
- Melies audio mix guide (p.33): three layers (music, voice, effects). Starting levels: music 30-50 per cent, voice 100 per cent, effects 60-80 per cent.

**Lip-sync:** the only substantive mentions are: Heygen "talking avatars that lip-sync perfectly" (COMP p.14, vendor claim) and Flawless AI for subtle lip-sync adjustment of foreign-language dubs so new dialogue matches the actor's mouth movements (DAV p.216). BK gives no lip-sync mechanics; its dialogue approach is performance editing and alternate takes. For a dialogue-heavy brief, the Melies table assigns "longer dialogue scenes" to Kling v3 Standard (p.31), and the tutorial says to include dialogue in the video prompt (COMP p.9).

---

## 7. Finishing, delivery and archive (BK ch.6, p.55-61; COMP)

- **Conform (BK p.55):** set editorial frame rate, aspect ratio and output size before the sequence grows. Generated sources arrive with different dimensions and timing: record source properties, inspect motion after conversion, choose crops for the story. For a feature, use stable file names and a source map so replaced clips are easy to find. Use proxies for playback but keep source references so full quality is recoverable for the master. Steps: record frame rate and size, set delivery framing on the timeline, verify playback after conversion.
- **Match colour between cuts (BK p.56):** match in the order the audience sees them; begin with identifiable anchors (a face, a practical lamp) and watch them move through the cut. Watch accidental exposure and skin-tone shifts between adjacent angles. A frame that changes brightness halfway through a take may need time-based correction or a different usable segment. Pick a reference shot per scene, match exposure and skin, watch transitions before adding a final look.
- **Fix or replace a drifting shot (BK p.57):** locate the onset and recovery of the defect in both source and export; compare source with graded export; if localised, correct over that span; if face, lighting or movement changes too much, pick another take or adjust the cut. Review the repaired clip from before the defect through the next cut.
- **Subtitles (BK p.58):** check timing against the cut that will ship; keep track of draft and master subtitle files per export; time lines to actual reading; check line breaks and screen position; read in playback at normal pace.
- **Titles and credits (BK p.59):** place against image movement and music; check contrast and reading speed; watch the ending in the exported master. The Boiling Point credits note tools used (Grok, OpenAI ImageGen for storyboards, character and wardrobe references, locations studies, keyframes).
- **Screen the export (BK p.60):** watch the delivered file from the start; keep a separate timecode note so the screening is not interrupted by timeline changes; then revisit technical points (brightness jumps, loud transitions, short subtitles, missing frames); recheck the start and the end of the final delivery copy. Compare duration, aspect ratio, language tracks and version name to the intended delivery.
- **Package (BK p.61):** keep a master, a viewing copy and everything needed to revisit the cut: current screenplay, approved references, prompts, useful variants, credits, asset log. Trailer, stills and poster have their own versions. Record tools, music, source imagery and permissions used so credits and release claims can be checked later. Record distribution-specific specs separately (festival, streamer, social).
- **Export settings (COMP Melies p.33-34):** MP4 for widest compatibility; 1080p for quality, 720p for smaller files; high quality CRF 18 (medium CRF 23, low CRF 28); 25 fps default for a cinematic feel; 16:9 standard, 9:16 for vertical. Platform presets: YouTube 16:9 1080p high MP4; TikTok/Reels 9:16 1080p high MP4; festival or portfolio 16:9 1080p high MP4; quick sharing 16:9 720p medium MP4. Set a poster frame.
- **Upscaling, noise reduction:** only generic mentions. COMP Harper p.23: AI upscaling revives older footage; AI noise reduction improves dialogue clarity (p.24). No tools or settings given. LU and BK give none.
- **AI editing tools named (DAV p.216, COMP p.17, 23, 38):** Runway (inpainting to remove objects, rotoscoping without a green screen); Magisto (automated mood-based edits); Adobe Sensei in Premiere Pro and After Effects (auto colour correction, audio levelling, speech-to-text, metadata tagging); Wisecut, Descript. Claim: AI editing can cut post-production time by up to 40 per cent for some tasks (DAV p.216; secondary source).

---

## 8. Tools and models named, by role (with provenance)

| Role | Named in the documents |
|---|---|
| Images | Nano Banana (Pro, via Gemini) (COMP p.6, 8); Flux Schnell, Flux Pro, Seedream 4.5 (COMP Melies p.29); OpenAI ImageGen for storyboards and references (BK p.59, 74); Grok and Higgsfield for visuals (BK p.63); Midjourney, Stable Diffusion, DALL-E (LU p.8); starryai (COMP p.12-17, vendor) |
| Video | Veo 3 / 3.1; Kling v3 Pro and Standard; LTX 2 Pro; WAN v2.2 (COMP Melies p.31); Grok Imagine (BK p.33); Runway Gen-3 / Gen-4, Pika, Heygen (COMP p.14); Keling, Hailuo AI, Runway Gen-4, Veo 3, Sora (LU p.21); Sora, RunwayML Gen-2, Luma Dream Machine (DAV p.215) |
| Script/LLM | ChatGPT, GravityWrite, Sudowrite, Jasper (COMP); Doubao, Tongyi Qianwen, DeepSeek, Grok, Claude (LU p.16) |
| Voice | ElevenLabs, Heygen, Fliki, Descript, Murf (COMP); ElevenLabs, Jianying, Hunyuan (LU p.22) |
| Music/sound | Suno (BK, LU); ElevenLabs (BK sound design); AIVA, Amper Music, OpenAI Jukebox, LAIVE (DAV p.216-217) |
| Editing | CapCut, Premiere Pro, Descript (COMP p.17); Melies timeline (COMP p.32); Runway, Magisto, Wisecut |
| Storyboard | Storyboarder.ai (LU p.19) |
| Platforms | Melies (single platform, COMP p.27-35); Fliki; upuply.com (vendor, claims "100+ models") |

BK deliberately does not give model versions or settings beyond the above: its claim is that method matters more than tool.

---

## 9. Known failure modes and fixes (collected)

| Failure | Fix | Source |
|---|---|---|
| Face drifts between shots | Return to a clean identity reference; check silhouette, eyes, face at the new angle; map each face to its reference | BK p.15 |
| Reverse angle shows a different room | Draw a floor plan; regenerate related views with the depth behind both actors specified; compare backgrounds to the wide | BK p.17 |
| Eyeline wrong or too high/low | Mark eyelines on the wide; set reverses from the same side; check eyes after motion | BK p.18 |
| Prop jumps between cuts | Track prop state per beat and which hand; compare adjacent frames before animating | BK p.16 |
| Action starts late in the clip | State timing relative to the movement; scrub to find the real onset; cut inside the usable span | BK p.30, 32 |
| Too many simultaneous moves in a short clip | One clear camera task; keep other motion simple; split actions across shots | BK p.10, 31 |
| Exposure or brightness drift partway through a take | Locate onset in source and export; local correction or alternate take | BK p.34, 56-57 |
| A generated payoff (explosion) looks cheap | Change viewpoint or cut; imply it (reflection in an eye), distance the effect, show consequence | BK p.41-42, 75 |
| Generated audio rough or inconsistent between shots | Solo, keep only the clean piece, replace or layer; continuous room tone | BK p.48-49 |
| Scene gives the answer away early | Reorder images before generating more | BK p.7 |
| Edit holds the wrong character | Watch neighbouring scenes, locate attention shift, rewrite the beat | BK p.38 |
| Plastic AI look | Ask for pores, imperfections, realistic light, lens and depth of field; say "movie stills, not CGI, not animation" | COMP p.6 |
| Disjointed final film | Weak scene breakdown; plan shots per scene before generating | COMP p.8 |
| Garbled on-image text (signs) | Visible in LU's sample output; no fix given. Avoid legible text in generated shots or add in titles/graphics | LU p.15 |
| Unrepeatable results | Keep the selected still linked to each video take; keep prompts, model and settings in a shot/take log | BK p.28, 69 |
| Sorting takes costs more than making them | Budget review time; log usable seconds | BK p.12 |

---

## 10. Worksheets and logs that an agent could adopt (BK ch.8, p.68-73)

Copy-ready field lists:
- **Scene brief:** scene ID / dramatic change / point of view / essential action / sound cue / target duration / open questions.
- **Shot and take log:** scene-shot / take / reference / model and version / motion prompt / usable in-out / select or hold / reason.
- **Continuity review:** shot A / shot B / eyeline / screen direction / wardrobe / prop state / background / light / fix.
- **Sound spotting:** timecode / sound source / on-screen or off-screen / keep, replace or blend / sync cue / track / review.
- **Screening and delivery:** export version / timecode / issue / fix / recheck / caption file / destination / release date.
- **Timeline sheet (p.8):** scene ID, story date or relative time, screen order, POV, reveal.
- **Screening log (p.66):** add a column for scale of each issue: shot, cut, scene or whole film.

---

## 11. Budgets, durations, resolutions and other numbers

| Item | Number | Source |
|---|---|---|
| Typical generation window | about 5-10 s | BK p.10 |
| Short script length for AI video | 30-90 s | COMP p.12 |
| Shots for a 1-2 min film | 10-20 | COMP Melies p.29 |
| Pacing | establishing 3-5 s; dialogue/action 2-3 s; emotional close-ups 3-4 s | COMP Melies p.32 |
| Melies credits per clip (approx) | Veo 3.1 400; Kling v3 Pro 100; Kling v3 Std 60; LTX 2 Pro 50; WAN 2.2 50-60 | COMP p.31 |
| Melies image credits | Flux Schnell 2; Seedream 4.5 10; Flux Pro 15 | COMP p.29 |
| Melies budgets | 30 s / 5-8 shots about 400-600 credits; 1-2 min / 15-20 shots about 1,000-2,500; 3-5 min / 30-50 shots about 2,000-6,000 (headline in the intro says 2 min with 15-20 clips costs 1,000-3,000) | COMP p.27, 34 |
| Mix levels | music 30-50%, voice 100%, effects 60-80% | COMP p.33 |
| Export | 1080p MP4, CRF 18, 25 fps, 16:9 (9:16 vertical) | COMP p.33-34 |
| Image volume on a real short | 1,200+ images (The Other) | BK p.63 |
| Usable rate example | 65% (Grok Imagine, author's own experience, task definition needed) | BK p.33 |
| Storyboard key frames | 5-10 | LU p.18 |
| Storyboard grids | 3x3 or 3x4 | COMP p.8 |
| Ad-hoc LU example clip length | 3-4 s each | LU p.15 |
| Industry context | strikes 148 days for SAG-AFTRA; AI film market USD 1.8bn (2024) to USD 14.1bn (2033), 25.7% CAGR; claim that AI could cut animation costs up to 90%; about 70% of movies use some AI | DAV p.213-218 (secondary claims, not from primary data) |

Not provided in any document: render resolution or fps per model, upscaler names and factors, seeds, LoRA training steps, lip-sync model settings.

---

## 12. Governance, rights and disclosure (DAV, COMP Movie AI)

Relevant to an agency delivering brand work:
- WGA 2023 terms: AI cannot write or rewrite literary material or count as "source"; writers may use AI only if the company agrees and cannot be required to; companies must disclose AI-generated material; models not to be trained on members' scripts without consent and compensation (DAV p.213).
- SAG-AFTRA 2023 terms: informed consent for digital replicas, with scope, duration and use specified; compensation framework rather than one-off buyouts; limits on synthetic performers replacing principal roles; protection against unauthorised voice clones (DAV p.213).
- Movie AI article recommends: prefer platforms that document model origins and licensing; obtain explicit consent for likeness; disclose when AI materially alters performances; keep audit trails of who prompted, which model, and what post-processing; consider provenance and watermarking, and detection tools such as NIST Media Forensics; keep humans in the review loop (COMP p.45-47).
- BK's own record-keeping habit (p.61): keep records of tools, music, source imagery and permissions so credits and release claims can be checked later.
- LU p.9: avoid requests that violate the platform's usage policies.
- Marketing and distribution uses (COMP Harper p.24; Movie AI p.44-45): AI to produce platform-specific cuts (square crops, short vertical clips, multilingual voiceover), A/B test trailer cuts, optimise titles, descriptions, thumbnails. No client names or numbers are given.

---

## 13. What to take into the agents' knowledge packs (practical synthesis)

1. Plan on the unit of one usable shot, not on clips generated. Budget attempts per shot class.
2. Never generate before a scene brief exists (change, POV, key action, sound cue, target duration).
3. Two-prompt rule: a still brief and a motion brief per shot; log the linked still with each take.
4. One reference per job (face, costume, room); character bible as single source of truth; folder per character.
5. Map the room before coverage; eyeline and screen direction on the wide.
6. Storyboard as a 3x3 contact sheet in edit order before producing angles.
7. Test cheap and fast, finalise on premium models only for hero shots.
8. Prefer cuts that imply an effect the model cannot sell; change viewpoint rather than regenerate repeatedly.
9. Treat sound as a ground-up build with separate dialogue/effects/music stems and a spotting sheet; turn off generated music in video prompts.
10. Review at three scales and screen the actual export; log issue by timecode and scale.
11. Archive master, viewing copy, prompts, references, takes log and rights record.
12. Verify all tool and price claims against the current vendor; the compilation's numbers are from vendors and are dated.
