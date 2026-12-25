# Questions, part three

Questions on the Live API, speech, music, long media, SynthID and
thinking.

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
