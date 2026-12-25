import { describe, expect, it } from 'vitest';
import { fpsFor, planFor } from '../src/scenes/plan';
import type { SceneOptions, VideoSpec } from '../src/scenes/types';

const page = (fps?: number): VideoSpec =>
  ({ w: 1080, h: 1920, duration: 2, ...(fps ? { fps } : {}) });
const ask = (fps?: 24 | 30 | 60): SceneOptions => ({
  folder: 'f', out: 'o', mode: 'final', ...(fps ? { fps } : {}) });

describe('scene frame rate', () => {
  it('writes 24 for a cinematic film, asked or claimed by the page', () => {
    expect(fpsFor('final', ask(24), page(60))).toBe(24);
    expect(fpsFor('final', ask(), page(24))).toBe(24);
    expect(planFor(ask(), page(24), 0).frames).toBe(48);
  });
  it('keeps 30 and 60, and 30 for drafts and other rates', () => {
    expect(fpsFor('final', ask(60), page(24))).toBe(60);
    expect(fpsFor('final', ask(), page(60))).toBe(60);
    expect(fpsFor('final', ask(), page(25))).toBe(30);
    expect(fpsFor('draft', ask(24), page(24))).toBe(30);
  });
});
