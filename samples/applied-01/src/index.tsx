import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {Main} from './Main';
import {FPS, H, TOTAL, W} from './theme';

registerRoot(() => (
  <Composition id="Rimal" component={Main} width={W} height={H}
    fps={FPS} durationInFrames={TOTAL} />
));
