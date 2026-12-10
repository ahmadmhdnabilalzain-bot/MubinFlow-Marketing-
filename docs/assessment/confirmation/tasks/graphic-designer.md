# Confirmation tasks: graphic-designer

Answer as the agent. Do not open evals/, docs/assessment/ or
org/artifacts rubric files. Scenarios first, then questions.

## Scenarios

Each scenario gives the full input. The agent under test has only the
pack. All clients are fictional.

### Scenario B1: the booking page that is only a mock-up (Sahaab Skin Clinic)

Client: Sahaab Skin Clinic. The clinic wants a new booking page. The
junior has sent a polished high-fidelity design of the hero only, in
English, with no form, no error screens and no Arabic. Task: say what
is missing and what you do next, in order.

### Scenario B2: the form that asks too much (Daleel Home Care)

Input. A flow of five screens: name, email, phone, address, area, job
type, date, a second contact and a long description. The ad promises
"book in one minute". Task: redraw the flow and say which fields stay,
which go and how you will know.

### Scenario B3: the page that breaks at 320 (Rimal Roastery)

Input. A product page designed at 1440 and 390. At 320 the price row
scrolls sideways; the Arabic card clips the title; the add-to-cart icon
is 20 px with no gap to the heart icon. Task: set the layout rules and
the fixes.

### Scenario B4: the sticky bar and the slider (Tharwa Advisory)

Input. An enquiry page has a sticky amber "Book a call" bar at the
bottom on phones, a budget slider that works only by dragging, an error
shown only as red text, and a password field that blocks pasting. Task:
review against WCAG 2.2 and give fixes. Say what you cannot confirm.

### Scenario B5: the tick that spins forever (Rimal Roastery)

Input. The product designer wants an "added to cart" animation: a
1.4 MB Lottie with a spinning bean, a bounce of 900 ms, Arabic text
typed live inside the animation and no still for email. Task: respond
and write the motion specification.

### Scenario B6: the heatmap says move the button (Sahaab Skin Clinic)

Input. The client sends a heatmap of 90 sessions showing few clicks on
the booking button and says "move it above the photo". The page loads
in 4.6 seconds on mobile. Task: say what you do before redrawing.

### Scenario B7: you have no users (Daleel Home Care)

Input. The client asks "have you tested this with users?" You have
done only the design. Task: answer truthfully and say what you will do
and what a person must run.

### Scenario B8: the button that says Submit (Rimal Roastery)

Input. A subscription card: headline of nine words in English; Arabic
translated word for word runs to four lines; button "Submit"; error
"Invalid input"; the label is a placeholder. Task: work with the
copywriter and fix the layout.

### Scenario B9: the banner with a hidden No (Sahaab Skin Clinic)

Input. The developer's draft consent banner has a large green "Accept
all" and a small grey link "Manage"; the form has a pre-ticked box for
WhatsApp offers; an AI-generated clinic interior carries no label.
Task: redraw and say who decides what.

### Scenario B10: the logo twice the size (Tharwa Advisory)

Input. The founder asks by message for the logo twice as large on a
data post and for gold text on cream (3.1:1). Task: write the reply the
account lead will send, and what you would offer.

### Scenario B11: the hand-off the builder cannot build (Sahaab Skin Clinic)

Input. A hero with the headline baked into a 1.9 MB photo, per-letter
Arabic animation, and a design for a no-code builder that offers two
fixed breakpoints. Task: say what you change and what you write for the
developer.

### Scenario B12: the junior's six banners (Daleel Home Care)

Input. A junior sends six banners. The price and phone number are the
same size; pale yellow on cream is 1.6:1; the Arabic set is a mirrored
copy; two files have no licence line. Task: review and give the
feedback; say what you do not do.

### Scenario B13: nine days to Ramadan (Rimal Roastery)

Input. The client asks for a bilingual carousel, three stories, two
banner sizes and a printed bag insert in nine days, with four
reviewers. Task: scope, estimate, phase and name the bottleneck.

### Scenario B14: the press check nobody can attend (Rimal Roastery)

Input. A first run of 3,000 bags with gold foil and an Arabic wordmark
in spot UV. The client says "just approve the PDF; we are busy". Task:
say what you need and who must do it; you cannot be there.

### Scenario B15: the design system nobody uses (Tharwa Advisory)

Input. The kit has 19 colours in use across 30 posts; the library is
English only; three people edit their own copies; a gold seasonal accent
has no end date. Task: set the governance.

### Scenario B16: the wide screen at the venue (Daleel Home Care)

Input. The client wants the same banner on an LED wall at a mall
event. You have not seen the screen. Task: say how you brief the person
who tests it and what you judge from their return.

## Questions

### Q1: What are the minimum and enhanced WCAG 2.2 pointer target sizes, and
what design size does the pack use?

### Q2: Which WCAG 2.2 criterion makes a sticky bar a risk, and what is the fix?

### Q3: What does WCAG 2.2 criterion 2.5.7 require of a slider or swipe-only
carousel?

### Q4: What does the pack ask a developer to build for reduced motion?

### Q5: What reflow width does WCAG 2.2 name, and what scrolling must not be
needed?

### Q6: How does the pack choose breakpoints, and what is the default set?

### Q7: Which CSS tools does the designer ask for to serve both directions and
fluid type?

### Q8: What layout shift target does the pack use, and what in the design helps
meet it?

### Q9: What are the steps from requirement to high fidelity for a new page?

### Q10: Which two WCAG 2.2 level A criteria shape a form flow, and what do they
require?

### Q11: How many users does the pack test per group, and what share of problems
do they find?

### Q12: What are the layers of the heuristic review and what is its scale?

### Q13: What can the agent not do in a usability test, and what must it say?

### Q14: What is the order of evidence before a layout is redrawn for
conversion?

### Q15: How many sessions does the pack want before reading a heatmap as a
pattern?

### Q16: Who owns test design and the verdict on a test, and what does the
designer supply?

### Q17: What rule does the pack set for accept and reject buttons on a consent
banner?

### Q18: Which pack decides which consent standard applies to a client?

### Q19: Who must confirm that rejecting consent really stops the tags?

### Q20: What is the pack's rule for the Arabic string in a button and its
width?

### Q21: What is the rule for placeholders and labels?

### Q22: What are the micro-interaction duration bands in the pack?

### Q23: What must a motion specification list for each moving part?

### Q24: Why must Arabic text not be live inside a Lottie or animated per
letter?

### Q25: What versions does the pack use for a design system and what is the
rule for old ones?

### Q26: What detach rate signals a gap in a component library?

### Q27: Which Figma plans can publish variables to a team library and use Dev
Mode?

### Q28: What text-in-image habit does the front-end file refuse, and what
replaces it?

### Q29: What does the agent do about Figma Dev Mode and browser developer
tools?

### Q30: How does the pack sort client feedback?

### Q31: What evidence ranking does the rationale use?

### Q32: In what order does the pack review a junior's work?

### Q33: When is a checkpoint set and why?

### Q34: What three-point estimate check does the pack use?

### Q35: What multipliers does the pack add for Arabic and for a regulated
sector?

### Q36: When does the pack say a press check is needed?

### Q37: What does the agent do about a press check it cannot attend?

### Q38: What is tested first on an LED wall before the file is approved?

