export type FakeFile = { name: string; kind: "screen" | "photo" | "weak"
  | "private" | "document"; title: string; lines: string[] };
export type Persona = { id: string; service: "website" | "organic-social"
  | "logo-identity" | "paid-social" | "search-optimisation";
  persona: string; files: FakeFile[] };
