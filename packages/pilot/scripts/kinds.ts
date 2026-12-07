// The kinds of piece the product sells, as one calendar slot of each
// states them: how the slot is typed, how it is made and the words
// that say its size. A film of 15 or 30 seconds is stated in the
// slot's message; "f" films are made from the client's own footage
// (`made: studio`), "g" films are generated.
export const KINDS = {
  image: { prefix: "rim", contentType: "static", made: "generated",
    words: "A single picture." },
  carousel: { prefix: "rim", contentType: "carousel", made: "studio",
    words: "A carousel of five slides." },
  story: { prefix: "rim", contentType: "story-set", made: "studio",
    words: "A story." },
  film15g: { prefix: "rim", contentType: "reel", made: "generated",
    words: "A generated short film of 15 seconds." },
  film30g: { prefix: "rim", contentType: "reel", made: "generated",
    words: "A generated short film of 30 seconds." },
  film15f: { prefix: "rim", contentType: "reel", made: "studio",
    words: "A short film of 15 seconds cut from the client's own "
      + "footage." },
  film30f: { prefix: "rim", contentType: "reel", made: "studio",
    words: "A short film of 30 seconds cut from the client's own "
      + "footage." },
} as const;
export type KindName = keyof typeof KINDS;
