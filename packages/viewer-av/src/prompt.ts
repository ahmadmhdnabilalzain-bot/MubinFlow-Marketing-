// What the model is told: the film is whole, the questions are the
// contract's, every one of them. Nothing about who made it or why.
import { QUESTIONS } from "@payroll/marketing-viewer-frames";

export const WATCH_PROMPT = [
  "Watch and listen to this whole video, picture and sound together, "
  + "and answer a fixed list of questions about it.",
  "You are told nothing about who made it or what it is for. Judge "
  + "only what you see and hear. Where the film itself does not let you "
  + "judge a question, say so with a low confidence; never fill a gap "
  + "with a guess.",
  "Reply with one JSON object and nothing else: "
  + '{"answers":[{"question":"<id>","result":"answered"|"not-applicable"'
  + '|"not-answered","problemFound":true|false,"answer":"what you saw '
  + 'or heard, in plain words","confidence":0 to 1,"from":"MM:SS",'
  + '"to":"MM:SS","reason":"only for not-applicable or not-answered"}]}.',
  "Give exactly one answer for each question below, in this order. "
  + "`from` and `to` are the times in the film the answer rests on. A "
  + "question that does not apply to this film (for example speech in a "
  + "film with no speech) is `not-applicable` with a reason; one you "
  + "could not judge is `not-answered` with a reason.",
].join("\n\n");

/** Questions the frames viewer words for stills: for a whole film
 * they are asked of the opening and the end, with sound. */
const WHOLE: Record<string, string> = {
  "about-after-two-seconds": "Looking only at the first two seconds of "
    + "the film (00:00 to 00:02), picture and sound, what is this "
    + "about, in one plain sentence? If you cannot tell, say so: that "
    + "is a problem found.",
  "first-frame-stops-a-scroll": "Would the first frame stop someone "
    + "scrolling a feed, and why: what in it would catch the eye, or "
    + "why it would be passed? Judge it from the first frame, and say "
    + "what the first two seconds, with their sound, add. If it would "
    + "not, that is a problem found.",
  "one-thing-remembered": "After the film ends, what is the one thing "
    + "a viewer would remember? If nothing stands out, say so: that is "
    + "a problem found.",
};

/** The prompt with every question, sound included. */
export function watchPrompt(): string {
  const q = QUESTIONS.map((x) => `- ${x.id}: ${WHOLE[x.id] ?? x.ask}`)
    .join("\n");
  return `${WATCH_PROMPT}\n\nQuestions:\n${q}`;
}

export const DESCRIBE_PROMPT = [
  "Watch and listen to this whole video, picture and sound together, "
  + "and describe what is in it, so that a maker can learn from it.",
  "Describe only what you see and hear. Say nothing about how many "
  + "people saw it, liked it or shared it: you cannot know. Every item "
  + "has its time in the film as MM:SS.",
  "Reply with one JSON object and nothing else, with these keys: "
  + "`hook` {text, from, to} (the first three seconds), `structure` "
  + "[{from, to, what}] (the film by time), `cuts` {times:[MM:SS], "
  + "rhythm} (where the picture cuts, and the rhythm in words), "
  + "`words` [{at, text}] (words on screen), `speech` [{from, to, "
  + "text}] (what is said, as written), `sound` [{from, to, what}] "
  + "(music and effects), `callToAction` {at, text} or null, and "
  + "`lessons` [{at, text}] (what a maker can learn from it).",
].join("\n\n");
