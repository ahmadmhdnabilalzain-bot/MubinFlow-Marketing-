// Whether what came back is the whole thing that was paid for, judged
// before it is filed: the type by its first bytes, the length against the
// header, a picture with its size, a film with its duration. '' when it is.
import { wholePng } from './paid-jobs.mjs';

const ascii = (b, from, to) => b.toString('latin1', from, to);

function jpeg(b) {
  if (b.length < 20 || b[b.length - 2] !== 0xff
    || b[b.length - 1] !== 0xd9) return 'the picture is cut';
  for (let at = 2; at + 9 < b.length;) {
    if (b[at] !== 0xff) break;
    const mark = b[at + 1];
    if (mark >= 0xc0 && mark <= 0xc3) {
      return b.readUInt16BE(at + 5) && b.readUInt16BE(at + 7) ? ''
        : 'the picture has no size';
    }
    at += 2 + b.readUInt16BE(at + 2);
  }
  return 'the picture has no size';
}

const riff = (b) => (b.length >= 12 && b.readUInt32LE(4) + 8 <= b.length
  ? '' : 'the file is cut');

function picture(b) {
  if (b.length > 24 && b.readUInt32BE(0) === 0x89504e47) {
    if (!wholePng(b)) return 'the picture is cut';
    return b.readUInt32BE(16) && b.readUInt32BE(20) ? ''
      : 'the picture has no size';
  }
  if (b[0] === 0xff && b[1] === 0xd8) return jpeg(b);
  if (ascii(b, 0, 4) === 'RIFF' && ascii(b, 8, 12) === 'WEBP') return riff(b);
  return 'it is not a picture';
}

/** The boxes of an MP4 from `from` to `to`, or null where one is cut. */
function boxes(b, from, to) {
  const out = [];
  for (let at = from; at < to;) {
    if (at + 8 > to) return null;
    let size = b.readUInt32BE(at);
    let head = 8;
    if (size === 1 && at + 16 <= to) {
      size = Number(b.readBigUInt64BE(at + 8));
      head = 16;
    } else if (size === 0) size = to - at;
    if (size < head || at + size > to) return null;
    out.push({ type: ascii(b, at + 4, at + 8), from: at + head,
      to: at + size });
    at += size;
  }
  return out;
}

function mp4(b) {
  if (ascii(b, 4, 8) !== 'ftyp') return 'it is not a film';
  const top = boxes(b, 0, b.length);
  if (!top) return 'the film is cut';
  const moov = top.find((x) => x.type === 'moov');
  const head = moov && boxes(b, moov.from, moov.to)
    ?.find((x) => x.type === 'mvhd');
  if (!head) return 'the film has no duration';
  const at = head.from + (b[head.from] === 1 ? 24 : 16);
  if (at + 4 > head.to) return 'the film has no duration';
  const ticks = b[head.from] === 1 ? Number(b.readBigUInt64BE(at))
    : b.readUInt32BE(at);
  return ticks ? '' : 'the film has no duration';
}

function sound(b) {
  if (ascii(b, 0, 4) === 'RIFF') return riff(b);
  if (ascii(b, 4, 8) === 'ftyp') return mp4(b);
  if (ascii(b, 0, 3) === 'ID3') {
    const size = b.length > 10 && ((b[6] << 21) | (b[7] << 14)
      | (b[8] << 7) | b[9]);
    return b.length > 10 && b.length > 10 + size ? '' : 'the sound is cut';
  }
  if (b[0] === 0xff && (b[1] & 0xe0) === 0xe0 && b.length > 4) return '';
  if (ascii(b, 0, 4) === 'OggS' || ascii(b, 0, 4) === 'fLaC') return '';
  return 'it is not a sound';
}

const mesh = (b) => (ascii(b, 0, 4) !== 'glTF' || b.length < 12
  ? 'it is not a model' : b.readUInt32LE(8) <= b.length ? ''
    : 'the model is cut');

function json(b) {
  try {
    JSON.parse(b.toString('utf8'));
    return '';
  } catch {
    return 'the answer is cut';
  }
}

const KINDS = { picture, film: mp4, sound, mesh, json };

/** `kind`: picture, film, sound, mesh or json. `length`: what the answer's
 * own header says, where it says. */
export function badBytes(bytes, kind, length) {
  const b = Buffer.from(bytes ?? []);
  if (!b.length) return 'nothing came';
  if (length !== undefined && Number(length) !== b.length) {
    return `${b.length} bytes came of ${length}`;
  }
  return KINDS[kind](b);
}
