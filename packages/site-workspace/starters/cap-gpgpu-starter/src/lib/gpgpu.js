// Thin helpers around three's GPUComputationRenderer.
import { DataTexture, FloatType, HalfFloatType, NearestFilter,
  RGBAFormat, UnsignedByteType } from 'three';
import { GPUComputationRenderer } from '@add/misc/GPUComputationRenderer.js';

// State lives in float (desktop) or half-float (phones: iOS cannot
// render to full float reliably). Half has ~3 decimal digits at |x| < 2.
export function makeCompute(renderer, w, h, half) {
  const gpu = new GPUComputationRenderer(w, h, renderer);
  if (half) gpu.setDataType(HalfFloatType);
  return gpu;
}

// Float RGBA lookup texture from a Float32Array (targets, seeds).
export function floatTexture(data, w, h) {
  const t = new DataTexture(data, w, h, RGBAFormat, FloatType);
  t.minFilter = t.magFilter = NearestFilter;
  t.needsUpdate = true;
  return t;
}

export function byteTexture(data, w, h) {
  const t = new DataTexture(data, w, h, RGBAFormat, UnsignedByteType);
  t.minFilter = t.magFilter = NearestFilter;
  t.needsUpdate = true;
  return t;
}

// Throw with a readable message: init() returns an error string.
export function initOrThrow(gpu) {
  const err = gpu.init();
  if (err !== null) throw new Error(`GPGPU init failed: ${err}`);
}
