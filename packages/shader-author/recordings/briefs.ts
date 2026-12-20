// The three briefs of the live proof: realistic UAE cases a maker
// might type into the shader author.
import type { ShaderBrief } from "../src/types";

export const DUNES: ShaderBrief = {
  id: "dubai-dunes-haze",
  text: "A slow heat haze over layered desert dunes at golden hour, "
    + "the hero background of a Dubai villa developer's landing page.",
  controls: [
    { key: "drift", label: "Drift", min: 0, max: 1.5, step: 0.05,
      default: 0.6 },
    { key: "haze", label: "Haze", min: 0, max: 1, step: 0.05,
      default: 0.5 }],
};

export const SHIMMER: ShaderBrief = {
  id: "gold-souk-shimmer",
  text: "Fine gold-leaf creases that catch the light and glow, a slow "
    + "shimmer for a Gold Souk jewellery brand. Build it in two passes: "
    + "a field of bright creases, then a soft glow over it.",
  controls: [
    { key: "density", label: "Density", min: 1, max: 6, step: 0.25,
      default: 3 },
    { key: "glow", label: "Glow", min: 0, max: 1, step: 0.05,
      default: 0.5 }],
  colours: ["#14100a", "#3a2a12", "#8a6420", "#d4a53a", "#fff0c0"],
};

export const LATTICE: ShaderBrief = {
  id: "mashrabiya-light",
  text: "Light moving through a mashrabiya lattice of eight-sided cells, "
    + "for the booking page of a boutique hotel in Dubai.",
  controls: [
    { key: "cells", label: "Cells", min: 2, max: 10, step: 1,
      default: 5 },
    { key: "glow", label: "Glow", min: 0, max: 1, step: 0.05,
      default: 0.5 }],
  colours: ["#07161a", "#0f3a40", "#1d6a68", "#c9a24a", "#f6e6b8"],
};

export const BRIEFS = [DUNES, SHIMMER, LATTICE];
