import type { Family } from '../../family';
import { caption } from '../../components/caption';
import { counter } from '../../components/counter';
import { factList } from '../../components/factlist';
import { headline } from '../../components/headline';
import { highlight } from '../../components/highlight';
import { kineticLine } from '../../components/kinetic';
import { pair } from '../../components/pair';
import { textMask } from '../../components/textmask';
import { lineRise } from './line-rise';
import { wordCascade } from './word-cascade';
import { phraseStack } from './phrase-stack';
import { activeCaption } from './active-caption';
import { textRange } from './text-range';
import { CASES } from './cases';

export const family: Family = {
  id: 'type-in-motion',
  title: 'Type in motion',
  components: [headline, kineticLine, highlight, counter, pair, caption,
    factList, textMask, lineRise, wordCascade, phraseStack, activeCaption,
    textRange],
  cases: CASES,
  joins: [],
  moves: [],
  finishes: [],
};
