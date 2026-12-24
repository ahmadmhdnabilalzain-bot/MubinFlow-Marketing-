// Review of the seen-piece refusal (W-REVIEW, pack-gates): the live
// prompt is about 6,000 characters of English, four to a token, so a
// short film watched at one frame a second was refused as never seen.
import assert from 'node:assert/strict';
import test from 'node:test';
import { answered, promptFor } from './lib/motion-gemini.mjs';
import { assertSeen, unseenReasons } from './lib/seen-piece.mjs';

const facts = { durationS: 6, aspectRatio: '9:16', hasAudio: true,
  cutCount: 2, cutTimes: [2, 4] };
const promptChars = promptFor(facts, [], null).length;
const piece = { kind: 'video', durationS: 6 };
const prompt = Math.ceil(promptChars / 4);

test('a true 6 s film on the live prompt is not refused', () => {
  // 6 s at 90 media tokens a second on top of the prompt
  assert.deepEqual(unseenReasons({ tokensIn: prompt + 540, promptChars,
    piece }), []);
});

test('the prompt alone is still refused', () => {
  assert.equal(unseenReasons({ tokensIn: prompt, promptChars,
    piece }).length, 1);
});

test('an exact media count, where given, beats the estimate', () => {
  // a prompt that tokenises long must not pass for a film
  const reply = (details) => ({ tokensIn: prompt + 500, mediaTokens: details,
    promptChars, piece });
  assert.throws(() => assertSeen(reply(0)), /never reached/);
  assert.doesNotThrow(() => assertSeen(reply(540)));
});

test('the Google answer states its media tokens by modality', async () => {
  const res = (details) => ({ ok: true, status: 200, text: async () =>
    JSON.stringify({ candidates: [{ content: { parts: [{ text:
      '{"timeline":[],"sections":{}}' }] } }], usageMetadata: {
      promptTokenCount: 2000, promptTokensDetails: details } }) });
  const film = await answered(res([{ modality: 'TEXT', tokenCount: 1500 },
    { modality: 'VIDEO', tokenCount: 420 },
    { modality: 'AUDIO', tokenCount: 80 }]));
  assert.equal(film.mediaTokens, 500);
  const none = await answered(res([{ modality: 'TEXT', tokenCount: 2000 }]));
  assert.equal(none.mediaTokens, 0);
  assert.equal((await answered(res(undefined))).mediaTokens, undefined);
});

test('a short film with no media count is unknown, so refused', () => {
  const short = { kind: 'video', durationS: 3 };
  assert.match(unseenReasons({ tokensIn: 2000, promptChars: 2000,
    piece: short })[0], /unknown/);
  assert.deepEqual(unseenReasons({ tokensIn: 2000, promptChars: 2000,
    mediaTokens: 400, piece: short }), []);
});
