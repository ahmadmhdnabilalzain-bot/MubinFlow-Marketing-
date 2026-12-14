// Device framing and soft shadow, composed with sharp + SVG.
import sharp from 'sharp';

const esc = (s) => s.replace(/[<>&]/g, '');

// Rounded rect mask svg.
const rr = (w, h, r) => Buffer.from(
  `<svg width="${w}" height="${h}"><rect width="${w}" height="${h}"` +
  ` rx="${r}" fill="#fff"/></svg>`);

// Put a screen in a slim bezel on a canvas, with a layered soft shadow.
export async function deviceOnGround(ground, screen, o) {
  const { w, h, sw, radius = 28, bezel = 12, lift = 40, tilt = 0 } = o;
  const shot = await sharp(screen).resize({ width: sw }).toBuffer();
  const m = await sharp(shot).metadata();
  const [iw, ih] = [m.width, m.height];
  const [fw, fh] = [iw + bezel * 2, ih + bezel * 2];
  const body = await sharp({ create: { width: fw, height: fh,
    channels: 4, background: '#0b0c10' } })
    .composite([{ input: await sharp(shot).composite([{
      input: rr(iw, ih, radius - bezel / 2), blend: 'dest-in' }])
      .png().toBuffer(), left: bezel, top: bezel }])
    .png().toBuffer();
  const rounded = await sharp(body).composite([{
    input: rr(fw, fh, radius), blend: 'dest-in' }]).png().toBuffer();
  let dev = sharp(rounded);
  if (tilt) dev = dev.rotate(tilt, { background: '#0000' });
  const devBuf = await dev.png().toBuffer();
  const dm = await sharp(devBuf).metadata();
  const left = Math.round((w - dm.width) / 2);
  const top = Math.round((h - dm.height) / 2);
  const shadow = await shadowLayer(devBuf, lift);
  const base = ground ? sharp(ground).resize(w, h, { fit: 'cover' })
    : sharp({ create: { width: w, height: h, channels: 4,
      background: '#0000' } });
  return base
    .composite([
      { input: shadow, left: left - lift, top: top - lift + lift / 2 },
      { input: devBuf, left, top }]);
}

// Two blurred copies (tight contact + wide ambient) tinted dark.
async function shadowLayer(devBuf, lift) {
  const m = await sharp(devBuf).metadata();
  const [w, h] = [m.width + lift * 2, m.height + lift * 2];
  const black = await sharp({ create: { width: m.width, height: m.height,
    channels: 4, background: '#000' } }).composite([{ input: devBuf,
    blend: 'dest-in' }]).png().toBuffer();
  // Pad first: blur cannot spread outside the buffer it runs on.
  const padded = await sharp(black).extend({ top: lift, bottom: lift,
    left: lift, right: lift, background: '#0000' }).png().toBuffer();
  const mk = async (blur, op) => sharp(padded).blur(blur)
    .linear([1, 1, 1, op], [0, 0, 0, 0]).png().toBuffer();
  const pad = async (b) => b;
  const wide = await pad(await mk(lift * 0.9, 0.5));
  const tight = await pad(await mk(lift * 0.15, 0.55));
  return sharp({ create: { width: w, height: h, channels: 4,
    background: '#0000' } })
    .composite([{ input: wide }, { input: tight, top: 4, left: 0 }])
    .png().toBuffer();
}

export { esc };
