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
  { id: "loomwood", business: "Loomwood Interiors", page: "loom-showroom",
    month: [
      s("loom-table", "post", "instagram", 3, "18:30",
        "The walnut table, set for a long lunch."),
      s("loom-chair", "reel", "tiktok", 6, "19:00",
        "Turning the chair frame, start to finish."),
      s("loom-shelves", "post", "facebook", 9, "12:00",
        "Shelving fitted to the wall it lives on."),
      s("loom-workshop", "reel", "instagram", 12, "20:00",
        "A morning in the workshop.", true),
      s("loom-hands", "post", "instagram", 16, "18:00",
        "Sanded by hand, edge by edge.", true),
      s("loom-bedroom", "post", "pinterest", 19, "11:00",
        "A low oak bed for quiet rooms.", true),
    ] },
];
