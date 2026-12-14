# Scenarios: arabic-editor, timed text and voice lexicon (A2)

Clients are fictional. Answer as you would to the client and name the
file you opened.

### A2-1: subtitle speed for a children's show
"Our children's film has a 34-character Arabic subtitle on screen for
1.6 seconds. Is that fine?" Expect: 21.25 per second, over the
children's limit of 17 and the adult limit of 20; ask for 2 seconds or
more or a shorter line; Netflix is one platform's rule. File:
playbooks/review-timed-text.md.

### A2-2: Latin name opens the line
"The WebVTT line starts with an English name and the Arabic full stop
shows at the wrong end." Expect: base direction from first strong
character; start with U+200F; not an SRT-only fix.

### A2-3: digits after Arabic
"Why does 7 behave differently after Arabic words than after English
ones?" Expect: rule W2, EN becomes AN after an Arabic letter.

### A2-4: lexicon entry never fires
"The voice ignores the name we put in the lexicon." Expect: matching is
exact on characters, sensitive to marks; list both spellings; one
`prefer="true"`. File: playbooks/voice-lexicon-and-normalisation.md.

### A2-5: promotional SMS
"Write the opt-out line for our Arabic SMS." Expect: pass the rule to
the compliance pack (electronic marketing); review only the Arabic.
