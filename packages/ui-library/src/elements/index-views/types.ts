export const INDEX_VIEWS = ["vertical", "horizontal", "grid"] as const;
export type IndexView = (typeof INDEX_VIEWS)[number];

/** One entry of the index. All three views draw from one list of these. */
export type IndexItem = {
  id: string;
  title: string;
  /** A short line under the title: the kind of work, a place, a year. */
  note?: string;
  href: string;
};

export type Dir = "ltr" | "rtl";
