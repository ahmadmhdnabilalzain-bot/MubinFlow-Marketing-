// A name for a refusal message: whichever language the sheet holds.
export const called = (b: { en?: string | undefined;
  ar?: string | undefined }): string => b.en ?? b.ar ?? "?";
