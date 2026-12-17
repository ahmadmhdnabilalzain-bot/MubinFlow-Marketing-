// What the model is told when it describes a film (LEDGER 4na, 4nb):
// the film is a row of frames with their times; it cannot be heard.
export const DESCRIBE_PROMPT = [
  "Look at these frames of one video, in order, and describe what is "
  + "in it, so that a maker can learn from it. You see frames, not "
  + "sound: where sound would matter, say you cannot hear it.",
  "Describe only what you see. Say nothing about how many people saw "
  + "it, liked it or shared it: you cannot know. Every item has its "
  + "time in the film as MM:SS.",
  "Reply with one JSON object and nothing else, with these keys: "
  + "`hook` {text, from, to} (the first three seconds), `structure` "
  + "[{from, to, what}] (the film by time), `cuts` {times:[MM:SS], "
  + "rhythm} (where the picture cuts, and the rhythm in words), "
  + "`words` [{at, text}] (words on screen), `speech` [{from, to, "
  + "text}] (always empty: you cannot hear), `sound` [{from, to, what}] "
  + "(always empty), `callToAction` {at, text} or null, and "
  + "`lessons` [{at, text}] (what a maker can learn from it).",
].join("\n\n");
