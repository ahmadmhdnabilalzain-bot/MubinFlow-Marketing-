import { useMemo } from 'react';
import type { BufferGeometry } from 'three';
import { glyphGeometry, loadFont, type GlyphOptions } from './extrudeGlyph';
import { suspend } from './suspend';

/** Suspends until the font loads, then returns the extruded geometry. */
export function useGlyph(
  url: string,
  char: string,
  opts: GlyphOptions = {},
): BufferGeometry {
  const font = suspend(url, () => loadFont(url));
  const key = JSON.stringify(opts);
  return useMemo(() => glyphGeometry(font, char, opts),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [font, char, key]);
}
