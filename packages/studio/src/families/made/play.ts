// Plays one made layer (a sequence or a footage clip the order made)
// full-bleed over what lies under it. Pure: the frame picks the file.
import type { Ctx, StudioNode } from '../../node';
import { coverFit, need, sourceUrl } from '../../picturekit';

export interface Play {
  source: string;
  opacity: number;
  blend: string;
}

export function playLayer(pr: Play, ctx: Ctx): StudioNode[] {
  const si = need(ctx, pr.source);
  const fit = coverFit(si.width, si.height, ctx.canvas.width,
    ctx.canvas.height, 0.5, 0.5);
  const img: StudioNode = { key: 'img', tag: 'img',
    src: sourceUrl(si, ctx, ctx.frame),
    style: { position: 'absolute', left: fit.left, top: fit.top,
      width: fit.width, height: fit.height,
      mixBlendMode: pr.blend === 'normal' ? 'normal' : pr.blend } };
  return [{ key: 'made', tag: 'div', children: [img],
    style: { position: 'absolute', left: 0, top: 0, overflow: 'hidden',
      width: ctx.canvas.width, height: ctx.canvas.height,
      opacity: pr.opacity } }];
}
