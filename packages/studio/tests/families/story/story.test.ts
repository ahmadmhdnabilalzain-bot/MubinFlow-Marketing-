import { describe, expect, it } from 'vitest';
import { family } from '../../../src/families/story';

describe('the story family', () => {
  it('draws every moment a beat can show, each with a case', () => {
    const ids = family.components.map((c) => c.meta.id).sort();
    expect(ids).toEqual(['story-alerts', 'story-backdrop', 'story-chat',
      'story-clock', 'story-end', 'story-pile', 'story-record',
      'story-words']);
    expect(family.cases.map((c) => c.component).sort()).toEqual(ids);
  });
});
