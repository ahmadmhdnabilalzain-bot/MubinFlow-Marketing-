import { ditherEngine } from './dither';
import { engraveEngine } from './engrave';
import {
  meltEngine, poolEngine, rainEngine, scalesEngine, splitEngine,
  traceEngine,
} from './liquid';
import {
  bloomMosaicEngine, contourEngine, driftEngine, matrixEngine,
  pixelArtEngine,
} from './matrix';
import { oilEngine, stainedEngine } from './paint';
import { glassEngine } from './glass';
import { glintEngine } from './glint';
import { glyphEngine } from './glyph';
import { lensEngine } from './lens';
import { risoEngine } from './riso';
import {
  crtEngine, embossEngine, falseColourEngine, inkEngine, knitEngine,
  letterpressEngine, solarizeEngine,
} from './tonal';
import { signalEngine } from './signal';
import type { MarketingEngine } from './types';

export const MARKETING_ENGINES: Record<string, MarketingEngine> = {
  glyph: glyphEngine,
  dither: ditherEngine,
  glint: glintEngine,
  glass: glassEngine,
  riso: risoEngine,
  engrave: engraveEngine,
  lens: lensEngine,
  signal: signalEngine,
  falseColour: falseColourEngine,
  solarize: solarizeEngine,
  emboss: embossEngine,
  crt: crtEngine,
  ink: inkEngine,
  letterpress: letterpressEngine,
  knit: knitEngine,
  oil: oilEngine,
  stained: stainedEngine,
  matrix: matrixEngine,
  bloomMosaic: bloomMosaicEngine,
  pixelArt: pixelArtEngine,
  contour: contourEngine,
  drift: driftEngine,
  melt: meltEngine,
  scales: scalesEngine,
  pool: poolEngine,
  rain: rainEngine,
  split: splitEngine,
  trace: traceEngine,
};
