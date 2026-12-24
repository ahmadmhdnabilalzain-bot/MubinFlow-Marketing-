// Review of the film code: the beat check never rounds the word room up.
import { describe, expect, it } from "vitest";
import { checkBeats } from "../src";

const say = (n: number) => Array(n).fill("word").join(" ");
const beat = (n: number) => ({ kind: "reel", durationS: 3, slides: null,
  hook: "Now", cover: "Bread",
  beats: [{ t: 0, voice: say(n), screen: "Now", picture: "a loaf" }] });

describe("a three second beat", () => {
  it("holds seven words and not eight", () => {
    const faults = (n: number) => {
      return checkBeats(beat(n) as never).join();
    };
    expect(faults(7)).not.toMatch(/words in/);
    expect(faults(8)).toMatch(/words in/);
  });
});
