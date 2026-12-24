// The example clients of the showcase, each made up: the business, and
// its month of work as the service keeps it. A picture is a file in
// ./art; a client whose own pictures are not there yet borrows the
// repository's sample pictures, and the script says so.
export type Slide = { art: string; kind: "post" | "reel" | "carousel";
  platform: string; day: number; time: string; waits?: boolean;
  caption: string };
export type World = { id: string; business: string; page: string;
  month: Slide[] };

const s = (art: string, kind: Slide["kind"], platform: string,
  day: number, time: string, caption: string, waits = false): Slide =>
  ({ art, kind, platform, day, time, caption, waits });

export const WORLDS: World[] = [
  { id: "loomwood", business: "Loomwood Interiors", page: "site",
    month: [
      s("chair", "post", "instagram", 3, "18:30",
        "The lounge chair, walnut and boucle."),
      s("joint", "post", "facebook", 9, "12:00",
        "A dovetail, fitted by hand."),
      s("maker", "reel", "instagram", 12, "20:00",
        "Oiling the back of an oak chair.", true),
      s("lettered", "post", "instagram", 16, "18:00",
        "Made by hand in Dubai.", true),
    ] },
];
