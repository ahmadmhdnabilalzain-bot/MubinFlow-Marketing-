# Long video and audio

Verified: 2026-12-10. Pages: [S4][S23][S41][S11][S5][S3][S42]. How a
Gemini 4 model reads a long film or a long recording: token cost a
second, the limits, and the cheapest way to ask. Short-film practice is
in `watch-and-hear.md`; this file is for rushes, events, podcasts,
webinars and call recordings.

## Cost a second

- Video, static mode (the default, 1 frame a second): about 100 tokens a
  second at default (low) resolution and about 300 at high. A 60 s film
  is about 6,000 or 18,000 tokens. The video page itemises 66 or 258
  tokens a frame plus 32 audio tokens; the tokens page says 263 a second;
  the totals agree, so plan on 100 and 300 and bill from `usage` [S4][S23]
  [judgment].
- Audio alone: 32 tokens a second, so 1,920 a minute and 115,200 an
  hour. Multi-channel audio is mixed to one channel and downsampled to
  16 kbps [S41].
- Live and transcription pages quote 25 audio tokens a second. For
  audio sent to a Gemini 4 model, plan on 32 and read `usage` [S3][S41].
- Agentic mode: 1,500 to 3,000 tokens for a 60 s video, up to 88 percent
  less than static, billed as input, thought and tool-use tokens
  [S23][S4].
- Custom frame rate scales tokens in proportion (`fps` from above 0 to
  24); clips and `content_layers` bill only what they cover [S4][S23].

## Limits

- Window: 1,048,576 tokens shared by input, thinking and output [S26].
  At 100 tokens a second that is about 2.9 hours of video at low
  resolution; at 300, about 58 minutes. The video page says 3 hours and
  1 hour [S4][judgment, arithmetic].
- Audio: the audio page says 9.5 hours a prompt [S41]. At 32 tokens a
  second 9.5 hours is 1,094,400 tokens, which is more than the window of
  a Gemini 4 model. Plan on 9.1 hours (window divided by 32 tokens a
  second) minus the prompt and the answer, and test above 6 hours before
  promising it [judgment, arithmetic].
- Inline request: 20 MB total including the prompt. Larger goes through
  the Files API [S41][S5]. The video page says inline under 100 MB;
  trust 20 MB (`files-api.md`).
- Files API: files up to 2 GB, 20 GB a project, kept 48 hours [S5]. The
  video page says 20 GB a file on the paid tier; plan on 2 GB [S4].
- YouTube address: public videos only, preview; free tier 8 hours a day;
  no length cap on the paid tier [S4].
- Video formats: mp4, mpeg, mov, avi, x-flv, mpg, webm, wmv, 3gpp [S4].
  Audio: wav, mp3, aiff, aac, ogg, flac, m4a, opus, webm and more [S41].
- Place the question after a single video part [S4].

## Pick the mode

- Under 5 minutes, or the whole recording matters: static [S4].
- Over 5 to 10 minutes and the question targets moments or topics
  ("where does the sponsor logo appear"): agentic. It reads the
  transcript first, then loads frames on demand [S4].
- Agentic on a short film costs more, not less [S4].
- Two steps for a long rush: ask for the transcript layer with
  timestamps (cheap), pick the moments, then reread only those clips at
  higher `fps` or `high` resolution [S4].
- Speech-only job (meeting, podcast, call): send audio, not video. The
  frames are wasted tokens [judgment].
- Exact transcript with speakers or word times: use the transcription
  model, not a chat call (`audio-models.md`) [S3].

## Cost sums (Hydrogen USD 1.50 per million input; Neon 3.00) [S3]

- 1 hour of film, static, low: 360,000 tokens: Hydrogen USD 0.54 (AED
  1.98); Neon 1.08; Carbon (USD 4.00) 1.44.
- 1 hour of film, high: 1,080,000 tokens, over the window: split it.
- 1 hour of audio: 115,200 tokens: Hydrogen USD 0.17 (AED 0.63).
- 10 minutes of event rush, agentic, 15,000 to 30,000 tokens: Hydrogen
  USD 0.02 to 0.05, plus thinking [judgment, arithmetic].
- Output and thinking are extra at USD 7.50 per million on Hydrogen
  (`thinking-and-output.md`). Half price on flex, and cached repeats at
  95 percent off a prefix of 4,096 tokens or more (`prices-and-quotas.md`)
  [S3].

## Timestamps and long answers

- Ask for `MM:SS`. Past an hour a model may switch to `H:MM:SS`; tell it
  which to use [S4][unverified].
- Ask for time ranges, not single seconds, and verify each by clipping
  and replaying 5 s around it [judgment].
- Recall drops in the middle of very long inputs: put the key question
  before and after the film, and spot-check three answers against the
  footage [judgment].
- A transcript of a long recording can exceed 65,536 output tokens
  (about 4 hours of speech). Ask for sections of 30 minutes, or set a
  larger limit with background mode (`thinking-and-output.md`)
  [judgment].

## Timeouts

A long synchronous call can drop its connection or token and show up as
a 401 or timeout. Use streaming or background execution for any film
over a few minutes [S4].

## Failure modes

- Cost surprise: high resolution on a long film. Estimate first with
  token counting.
- Answer cut mid-sentence: thinking used the output allowance.
- Wrong time cited: sampling at 1 fps; clip and resample.
- File gone next day: 48 hour retention; re-upload.
- Raw footage of a real person sent to Google without the client's
  record allowing it (`terms-and-rights.md`).

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Choosing

Re-read 2026-12-14 [S17411][S17416]: Gemini 4 input, thinking and
output share 1,048,576 tokens; a foreground call returns up to
65,536 output tokens; more needs `background` or client hops.

- A 10-minute film summary: one foreground call, `high` thinking.
- A 2-hour recording transcript: split by time ranges, then merge;
  do not ask for it in one answer.
- A long report beyond 64K tokens: long decode, background mode,
  `store: true` [S17416].
- Not suited: long decode for latency-bound work; it can run for
  minutes [S17416].
