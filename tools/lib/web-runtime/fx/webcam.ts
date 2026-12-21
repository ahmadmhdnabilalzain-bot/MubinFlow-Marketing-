// webcam-grid: the camera drawn as a grid of squares. The camera starts
// only on a real click of the visitor on the button; until then, and if
// they say no, a still picture shows (consent.ts, trusted click only).
import { mountWebcamGrid } from '@rt/fx/webcam-grid';
import type { Adapter } from '../core';

export const webcamGrid: Adapter = (host, p, env) => {
  const g = mountWebcamGrid(host, { env, lang: p.lang });
  return { dispose: () => g.destroy() };
};
