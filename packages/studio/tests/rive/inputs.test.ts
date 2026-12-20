import { describe, expect, it } from 'vitest';
import {
  RiveInputError, parseContents, pickMachine, resolveInputs,
} from '../../src/rive/inputs';

const raw = { artboards: [{
  name: 'Main', animations: ['Idle'],
  stateMachines: [{ name: 'SM', inputs: [
    { name: 'rating', type: 56 }, { name: 'Hover', type: 59 },
    { name: 'Click', type: 58 }] }, { name: 'Other', inputs: [] }],
}, { name: 'Second', animations: [], stateMachines: [] }] };

const c = parseContents(raw);
const { machine } = pickMachine(c);

describe('reading what a Rive file holds', () => {
  it('names each input type in words', () => {
    expect(machine.inputs).toEqual([
      { name: 'rating', kind: 'number' }, { name: 'Hover', kind: 'boolean' },
      { name: 'Click', kind: 'trigger' }]);
  });

  it('takes the first artboard and machine unless told', () => {
    expect(pickMachine(c).artboard.name).toBe('Main');
    expect(pickMachine(c, 'Main', 'Other').machine.name).toBe('Other');
  });

  it('refuses an artboard or machine the file lacks, with its names', () => {
    expect(() => pickMachine(c, 'Nope')).toThrow(/artboards are: Main, Second/);
    expect(() => pickMachine(c, 'Main', 'Nope'))
      .toThrow(/state machines are: SM, Other/);
    expect(() => pickMachine(c, 'Second')).toThrow(/has no state machine/);
  });
});

describe('setting a state-machine input by name', () => {
  it('returns the inputs in the order asked, typed', () => {
    expect(resolveInputs(machine, { Click: true, rating: 4 })).toEqual([
      { name: 'Click', kind: 'trigger', value: true },
      { name: 'rating', kind: 'number', value: 4 }]);
  });

  it('refuses an unknown input in words and lists the real ones', () => {
    const e = (() => { try { resolveInputs(machine, { ratng: 3 }); } catch (x) {
      return x as Error;
    } })() as Error;
    expect(e).toBeInstanceOf(RiveInputError);
    expect(e.message).toBe('The state machine "SM" has no input named '
      + '"ratng". Its inputs are: rating (number), Hover (boolean), '
      + 'Click (trigger).');
  });

  it('suggests the right case when only the case differs', () => {
    expect(() => resolveInputs(machine, { hover: true }))
      .toThrow(/Did you mean "Hover"\?/);
  });

  it('says so when the machine has no inputs at all', () => {
    const none = pickMachine(c, 'Main', 'Other').machine;
    expect(() => resolveInputs(none, { a: 1 })).toThrow(/It has no inputs\./);
  });

  it('refuses a value of the wrong type', () => {
    expect(() => resolveInputs(machine, { rating: true }))
      .toThrow('Input "rating" is a number; got the boolean true.');
    expect(() => resolveInputs(machine, { Hover: 1 }))
      .toThrow('Input "Hover" is a boolean; got the number 1.');
    expect(() => resolveInputs(machine, { Click: false })).toThrow(/trigger/);
    expect(() => resolveInputs(machine, { rating: Infinity }))
      .toThrow(/is a number/);
  });
});
