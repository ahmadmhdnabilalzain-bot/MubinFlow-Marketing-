import React from 'react';
import { Composition } from 'remotion';
import { FPS, H, TOTAL, W } from './theme';
import { Reel, ReelProps } from './Reel';

export const Root: React.FC = () => (
  <>
    {(['en', 'ar'] as const).map((l) => (
      <Composition
        key={l}
        id={`reel-${l}`}
        component={Reel}
        width={W}
        height={H}
        fps={FPS}
        durationInFrames={TOTAL}
        defaultProps={{ lang: l, hideText: [] } as ReelProps}
      />
    ))}
  </>
);
