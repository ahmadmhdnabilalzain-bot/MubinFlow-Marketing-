// What a reader sees of XML or HTML text: the five escapes undone, so a
// value with "&" or a quote is compared as written.
const NAMED: Record<string, string> = { lt: "<", gt: ">", quot: "\"",
  apos: "'", "#39": "'", amp: "&" };

export const plain = (s: string): string =>
  s.replace(/&(lt|gt|quot|apos|#39|amp);/g, (_, n: string) => NAMED[n]!);
