# Questions, part three

Questions on the Live API, speech, music, long media, SynthID and
thinking.

### Q48
A voice agent session was left open with the microphone muted. What happens,
and what should the code do?

Expected answer: The server closes it with code 1008 after 120 seconds with no
client input, with no GoAway warning; pings do not count. Close cleanly and
reconnect when speech resumes.
File: `live-api.md`

### Q49
How long can a Live session run without compression, and how do you go past it?

Expected answer: Audio-only 15 minutes, audio plus video 2 minutes; a socket
lasts about 10 minutes. Use context window compression and session resumption
(handle valid 2 hours).
File: `live-api.md`

### Q50
What audio format goes into and comes out of the Live API?

Expected answer: In: raw 16-bit PCM, 16 kHz, little-endian. Out: raw 16-bit
PCM at 24 kHz. Video frames at most 1 a second.
File: `live-api.md`

### Q51
How should a browser app hold a Live API credential?

Expected answer: Use an ephemeral token from your server: 1 minute to open a
session and 30 minutes to send by default; never ship the real key.
File: `live-api.md`

### Q52
What does a 5-minute-each-way gemini-4-live call cost, roughly?

Expected answer: About USD 0.11 (AED 0.41): audio USD 3.00 in and 12.00 out
per million tokens at 25 tokens a second, before grounding.
File: `live-api.md`

### Q53
Which thinking levels does gemini-4-live accept?

Expected answer: Omit or MINIMAL for fast replies; LOW, MEDIUM, HIGH for
background reasoning. XHIGH and thinkingBudget are refused.
File: `live-api.md`

### Q54
Where must style directions go in Gemini 3.8 TTS, and why?

Expected answer: In speech_metadata.style; the text field is a verbatim
transcript, so stage directions typed into it are spoken.
File: `speech-generation.md`

### Q55
What does 3.8 Flash TTS cost for a 30 second voice-over, and what changes in
2027?

Expected answer: About USD 0.007 (USD 0.00225 per 10 s); both rates double
from 1 January 2027.
File: `speech-generation.md`

### Q56
What is the default output of a non-streaming TTS call and of a streaming one?

Expected answer: Non-streaming: a complete 24 kHz mono WAV with header.
Streaming: headerless raw 16-bit PCM (audio/l16).
File: `speech-generation.md`

### Q57
What are the limits on stored custom voices and on mixing voices in one
dialogue request?

Expected answer: 200 stored voices a project, kept 1 year from last use;
stateless keys last 7 days. Two-speaker requests need prebuilt voices; mix
others one turn at a time.
File: `speech-generation.md`

### Q58
Which Arabic varieties does Gemini TTS list, and what follows for a Gulf client?

Expected answer: Standard Arabic (Arabic and Latin script) and Egyptian
Arabic; no Gulf dialect is listed, so run the attested-usage voice test
before promising it.
File: `speech-generation.md`

### Q59
What does voice replication require and refuse?

Expected answer: A 10 to 30 s clean reference clip and a consent clip of the
same adult; a paid project; input that is synthetic or already watermarked is
rejected.
File: `speech-generation.md`

### Q60
How long is a Lyria 3.5 song, what does it cost, and can it be edited by
follow-up?

Expected answer: About two minutes, steered by the prompt; USD 0.08 a song; no
multi-turn editing, so each change is a new paid generation.
File: `music-guide.md`

### Q61
What order should a Lyria prompt follow and which numbers help?

Expected answer: Genre and era, mood, tempo and key, instruments, structure,
vocals. A fixed BPM and key help; tags such as [Verse] and times such as
'chorus at 22 seconds' set structure.
File: `music-guide.md`

### Q62
How many images may accompany a Lyria prompt, and which language are lyrics
sung in?

Expected answer: Up to 10 images; lyrics follow the language of the prompt.
File: `music-guide.md`

### Q63
How many tokens a second does audio cost on a Gemini 4 model, and what is the
page's length limit?

Expected answer: 32 a second (1,920 a minute); the page says 9.5 hours, which
is over the window at that rate, so plan on about 9.1 hours or less.
File: `long-media.md`

### Q64
Which video mode suits a 2-hour rush and which a 40-second ad?

Expected answer: Agentic for the long rush with targeted questions; static for
the short ad. Agentic costs more on films under 5 minutes.
File: `long-media.md`

### Q65
Roughly what does reading an hour of film at default resolution cost on
Hydrogen?

Expected answer: About 360,000 tokens, USD 0.54 (AED 1.98) input, plus output
and thinking.
File: `long-media.md`

### Q66
Can a program ask Google whether a file carries SynthID?

Expected answer: No Gemini API call was found; the SynthID Detector portal or
the Gemini app is the only check and nothing here can run it: the sheet says
"not checkable by machine" and claims no result. File: `synthid.md`

### Q67
What does 'no SynthID found' prove?

Expected answer: Nothing about authenticity: it may be another tool, an
unmarked model or a damaged mark. It never proves a file is real.
File: `synthid.md`

### Q68
What does SynthID Text survive poorly?

Expected answer: Thorough rewriting and translation, and short or factual text.
File: `synthid.md`

### Q69
What happens when a thinking model hits max_output_tokens, and what is the
cheaper fix?

Expected answer: Status incomplete, a cut or empty answer, thinking still
billed. Lower thinking_level rather than set a small cap.
File: `thinking-and-output.md`

### Q70
What thinking level and cap should the film viewer send, and why not leave
them unset?

Expected answer: medium by default (low for one-fact checks, high for the
stricter second viewer, never xhigh) and a cap near 16,384. Unset, Hydrogen
defaults to high.
File: `thinking-and-output.md`

### Q71
What is the default output cap on a Gemini 4 call and how is it exceeded?

Expected answer: 65,536 tokens; raise max_output_tokens with background
execution or SDK continuation, up to the window minus input.
File: `thinking-and-output.md`
