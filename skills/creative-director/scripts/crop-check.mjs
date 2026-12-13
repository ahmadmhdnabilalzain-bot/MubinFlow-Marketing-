#!/usr/bin/env node
// Crop check: node crop-check.mjs <srcW> <srcH> <ratioW> <ratioH> <delW>
// Crop width = master height x ratio width / ratio height.
import { fileURLToPath } from 'node:url';

export function cropCheck(srcW, srcH, ratioW, ratioH, delW) {
  const wide = (srcH * ratioW) / ratioH;
  const cropW = Math.min(wide, srcW);
  const cropH = wide <= srcW ? srcH : (srcW * ratioH) / ratioW;
  const upscale = delW / cropW;
  const lost = 1 - cropW / srcW;
  return {
    cropW: Math.round(cropW * 100) / 100,
    cropH: Math.round(cropH * 100) / 100,
    upscale: Math.round(upscale * 1000) / 1000,
    soft: upscale > 1,
    widthLost: Math.round(lost * 1000) / 1000,
  };
}

export function report(r) {
  const verdict = r.soft
    ? 'SOFT: upscaled above 1.0, name it'
    : 'sharp: crop meets the delivery size';
  return [
    `crop width ${r.cropW} x ${r.cropH}`,
    `upscale factor ${r.upscale}`,
    `share of master width lost ${(r.widthLost * 100).toFixed(1)}%`,
    verdict,
  ].join('\n');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const n = process.argv.slice(2).map(Number);
  if (n.length !== 5 || n.some((x) => !(x > 0))) {
    console.error('usage: crop-check.mjs srcW srcH ratioW ratioH delW');
    process.exit(2);
  }
  console.log(report(cropCheck(...n)));
}
