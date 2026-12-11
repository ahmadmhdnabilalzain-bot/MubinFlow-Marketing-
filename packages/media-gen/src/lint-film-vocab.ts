// Word lists for the film fault lint (CB43). Facts: the named faults
// in skills/generation-specialist/frameworks/higgsfield-cookbook-4.md
// ("Named film faults"), read 2026-12-10. The lists are ours.

/** Camera moves as written in prose, one pattern per move. */
export const MOVE_WORDS: Record<string, RegExp> = {
  push: /\b(push(es|ing)?[- ]in|dolly(ing)? in|zoom(s|ing)? in)\b/i,
  pull: new RegExp("\\b(pull(s|ing)?[- ](out|back)|dolly(ing)? out"
    + "|zoom(s|ing)? out)\\b", "i"),
  pan: /\bpan(s|ning)?\b/i,
  tilt: /\btilt(s|ing)?\b/i,
  track: /\b(track(s|ing)?|truck(s|ing)?)\b/i,
  orbit: /\b(orbit(s|ing)?|arc(s|ing)? around|circle(s|ing)? around)\b/i,
  crane: /\b(crane(s)?|boom(s)? up)\b/i,
  handheld: /\bhand-?held\b/i,
  whip: /\bwhip[- ]pan\b/i,
};

export const ZOOM = /\bzoom(s|ed|ing)?\b/i;
export const DISTANCE = new RegExp("\\b\\d+(\\.\\d+)?\\s*(m|cm|metres?"
  + "|meters?|feet|ft|%|per cent|percent)(?![a-z])", "i");
export const DURATION = /\b\d+(\.\d+)?\s*(s|sec|secs|seconds?)\b/i;

export const NEGATIVE =
  /\b(negative prompt|avoid|do not|don't|never|--no)\b/i;

export const MOUTH =
  /\b(mouth|lips?|jaw)\b|\b(not|never) (speaking|talking)\b|\bsilent\b/i;

export const END_STATE = new RegExp("\\b(ends? (with|on|in|as)|finish(es|ed)"
  + "|finally|until|settles?|comes? to rest|final(ly)? (frame|state)"
  + "|is now|are now|now (sits|rests|stands|lies|holds|shows)"
  + "|left (sitting|standing|resting)|lands?|complete(d|s)?)\\b", "i");

export const ENDPOINT = new RegExp("\\b(ends? (at|on|with|facing)"
  + "|stops? (at|on|beside|in front)|settles?|holds? on|until|reaching"
  + "|reaches|finish(es|ing) (at|on)|comes? to rest|(to|toward|towards)"
  + " (the|a) \\w+)\\b", "i");

export const WALK = /\b(walk(s|ing|ed)?|stroll(s|ing)?|strid(es|ing))\b/i;
export const CYCLE =
  /\b(heel|toe|left-right|left, right|one foot|each foot|footfall)\b/i;
export const PLURAL_WALKERS = new RegExp("\\b(two|three|four|both|pair"
  + "|couple|they|together|each other|group)\\b", "i");
export const WALK_LOCK = new RegExp("\\b(shoulder to shoulder|same head"
  + " size|in step|side by side|matched stride|one pace behind)\\b", "i");

export const MANIPULATE = new RegExp("\\b(fold(s|ing)?|bend(s|ing)?|pour"
  + "(s|ing)?|twist(s|ing)?|tear(s|ing)?|stack(s|ing)?|squeez(e|es|ing)"
  + "|press(es|ing)?|peel(s|ing)?|knead(s|ing)?|assembl(e|es|ing)"
  + "|screw(s|ing)?|wrap(s|ping)?)\\b", "i");

/** Four links of a cause chain: support, force, response, finish. */
export const CHAIN: RegExp[] = [
  /\b(holds?|steadies|steady|braces?|anchored|pinned|rests? on)\b/i,
  /\b(force|pressure|pushes|presses|drives|pulls)\b/i,
  /\b(bends|folds|yields|deforms|stretches|creases|gives way|buckles)\b/i,
  /\b(finished|ends? (with|on|in)|now (is|sits|lies)|final)\b/i,
];

export const GROUP = new RegExp("\\b(group|crowd|friends|family|team"
  + "|guests|people|customers|staff|children)\\b", "i");
export const HEADCOUNT = new RegExp("\\b(\\d+|two|three|four|five|six"
  + "|seven|eight|nine|ten)\\b|left to right|left-to-right", "i");

/** Filler the pack marks "never write" (prompt-method-2.md, "What never
 * to write"), each with the fault it brings. Words only in film-lessons
 * section 3 are "to test" and stay out. "natural" is left out: it also
 * means a real light source. Boosters in prompt-vocab are not repeated. */
export const FILLER: Record<string, string> = {
  cinematic: "a genre word standing in for a field: name lens, light, move",
  epic: "a camera nobody asked for: name the one move",
  dynamic: "a camera nobody asked for: name the one move",
  beautiful: "no part to draw: name a part, a measure or a cause",
  perfect: "no test: say what is checked",
  realistic: "the model's default, so no change: name a surface or a light",
  "high quality": "a setting, not a word: set the tier in the plan block",
};
