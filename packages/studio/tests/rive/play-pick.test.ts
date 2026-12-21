// What is played when the call names a state machine, an animation
// or neither. Pure code: no browser.
import { describe, expect, it } from 'vitest';
import { RiveInputError, parseContents, pickPlay } from '../../src/rive/inputs';

const c = parseContents({ artboards: [
  { name: 'Main', animations: ['Idle', 'Spin'],
    stateMachines: [{ name: 'SM', inputs: [] }] },
  { name: 'Plain', animations: ['Wave', 'Nod'], stateMachines: [] },
  { name: 'Empty', animations: [], stateMachines: [] }] });

describe('what is played', () => {
  it('keeps the first state machine when nothing is asked', () => {
    const p = pickPlay(c);
    expect(p.machine?.name).toBe('SM');
    expect(p.animation).toBeNull();
  });

  it('plays the first animation of an artboard with no machine', () => {
    const p = pickPlay(c, 'Plain');
    expect(p.machine).toBeNull();
    expect(p.animation).toBe('Wave');
  });

  it('plays a named animation, even on an artboard with a machine', () => {
    expect(pickPlay(c, 'Plain', undefined, 'Nod').animation).toBe('Nod');
    const p = pickPlay(c, 'Main', undefined, 'Spin');
    expect([p.machine, p.animation]).toEqual([null, 'Spin']);
  });

  it('plays a named state machine as before', () => {
    expect(pickPlay(c, 'Main', 'SM').machine?.name).toBe('SM');
  });

  it('refuses an animation the artboard lacks, with its names', () => {
    expect(() => pickPlay(c, 'Plain', undefined, 'Jump')).toThrow(
      'Artboard "Plain" has no animation named "Jump". Its animations '
      + 'are: Wave, Nod.');
  });

  it('refuses a machine and an animation asked together', () => {
    expect(() => pickPlay(c, 'Main', 'SM', 'Idle'))
      .toThrow(/either a state machine or an animation, not both/);
  });

  it('refuses an artboard with nothing to play, in words', () => {
    expect(() => pickPlay(c, 'Empty')).toThrow(RiveInputError);
    expect(() => pickPlay(c, 'Empty')).toThrow(
      'Artboard "Empty" has no state machine and no animation to play.');
  });

  it('refuses a named machine the artboard lacks', () => {
    expect(() => pickPlay(c, 'Plain', 'SM'))
      .toThrow(/has no state machine named "SM"/);
  });
});
