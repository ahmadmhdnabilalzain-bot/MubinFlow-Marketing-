// The little of fontkit the report's text uses.
declare module "fontkit" {
  export type Font = {
    unitsPerEm: number;
    layout(text: string): {
      glyphs: { path: { commands: { command: string; args: number[] }[] } }[];
      positions: { xAdvance: number; xOffset: number; yOffset: number }[];
    };
  };
  export function create(buf: Buffer): Font | { fonts: Font[] };
}
