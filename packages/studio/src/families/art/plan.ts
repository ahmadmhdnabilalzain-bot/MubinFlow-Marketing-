// From an approved story and a direction to the film's plan, and the
// refusals that stop a bad one before a frame is rendered.
import { gateFaults } from './gates';
import { frameAt, type Film } from './film';
import { totalFrames } from './types';

export const filmFaults = (film: Film): string[] =>
  gateFaults((f) => frameAt(film, f), totalFrames(film.d));
