// The client's word that their film file and their video are the same
// film was for the link they gave with it: a new link voids it.
import { describe, expect, it } from "vitest";
import { stillSame } from "../src/ads-form";

const at = (id: string, same = "yes") => ({ "youtube-film":
  `https://youtube.com/watch?v=${id}`, "youtube-film-same": same });
const A = "abcdefghijk", B = "zyxwvutsrqp";

describe("the client's word on their film", () => {
  it("stands for the same video, however its link is written", () => {
    expect(stillSame(at(A), at(A))).toEqual(at(A));
    const short = { ...at(A), "youtube-film": `https://youtu.be/${A}` };
    expect(stillSame(at(A), short)).toEqual(short);
    expect(stillSame(undefined, at(A))).toEqual(at(A));
  });
  it("is void once the link changes: they are asked again", () => {
    const next = stillSame(at(A), at(B));
    expect(next).toEqual({ "youtube-film": at(B)["youtube-film"] });
    // their next answer, for the new link, stands
    expect(stillSame(next, at(B))).toEqual(at(B));
  });
});
