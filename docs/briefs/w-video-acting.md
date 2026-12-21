ROLE: WORKER

# W-VIDEO-ACTING: performance and action craft for generated video

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

Owner: "there are skills related to cinematic videos related to facial
expressions so that the videos end up extremely realistic. Emotions
such as sadness or anger ... Also there are fight scenes skills ...
which assist agent understanding physics of the movement and the
reflex". Our packs cover graphic motion (skills/motion-design) and
editing rhythm (skills/video-editing), but not a human performance
(face, emotion, micro-expression, gaze, breath) or action physics
(weight, momentum, anticipation, impact, reaction and reflex timing,
cloth and hair follow-through, stunt-safe framing).

Do:
1. Survey: find agent skills, prompt guides and open references for
   (a) facial performance and emotion and (b) fight, action and body
   physics, for text- and image-to-video models. Look on GitHub, at
   skills.sh, skills-hub.ai and skillsdirectory.com, and in the
   official prompt guides of our two video models (Muse Video 2.0 and
   Happy Wan; LEDGER 4pa allows no other video model). For each item,
   give its link, licence, last update, what it teaches and whether
   it fits those two models. Read every file you take in full.
2. Vet: keep only permissive licences (MIT, Apache, CC-BY) or our
   own write-up of facts. No rival names or looks in the product.
   UAE only (4fq). Cultural fit: modest dress and no graphic violence
   in client work. Action means sport, dance, product stunts and
   playful choreography, not injury.
3. Write the knowledge as new files in skills/video-editing/ (or a new
   pack skills/screen-performance/ if it does not fit there, with
   SKILL.md under 250 lines). Cover: an emotion ladder with face cues
   per emotion and intensity; gaze and blink; breath; how to say each
   in a prompt for Muse and Happy Wan; action beats (anticipation,
   contact, follow-through, recovery) with frame and second counts;
   physics cues (weight, speed, ground contact); failure signs (dead
   eyes, rubber limbs, floating feet, extra fingers) as review checks.
4. Ingest through `node tools/pool.mjs ingest` for social-content,
   social-campaigns and ugc-photo-video (segment craft), and add the
   failure signs to the video review checks the reviewer reads (4vc:
   the maker and the reviewer read the same text).
5. Proof without spend: a free run that builds the shot prompts for 3
   briefs (an emotional testimonial, a sports product action shot, a
   dance reel) through the real prompt builder, showing the new cues,
   plus a test that a prompt missing the performance cues is flagged.
   No paid generation.

Checks: node tools/validate-pack.mjs on the pack, node tools/pool.mjs
ingest-check, node tools/pool.mjs audit --full (no door over its
ceiling: if a door overflows, put the detail in craft and keep the
door line short), node tools/check-lines.mjs, the touched tests.
Branch `claude/w-video-acting` from `claude/magical-wright-yhgtbn`;
push there only; no pull request. Time limit 75 minutes. Report to the
lead: the survey table, what was taken and why, files, tests, proof.
