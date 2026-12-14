# Vendor-read questions (D73)

### Q1 [expert]
What tap-target sizes do W3C, Apple and Material give, and which does the
pack use for a primary icon button?

Expected answer: WCAG 2.5.8 floor 24 by 24 CSS px; 2.5.5 (AAA) 44 by 44;
Apple 44 by 44 pt (60 in visionOS) [S19200]; Material 48 by 48 dp, about
9 mm [S19201]. The pack uses 48 px for icon buttons in a bar.
File: `phone/thumb-zones-and-targets.md`

### Q2
Does the WCAG 24 px minimum make 24 px icon buttons safe to ship?

Expected answer: it is the legal floor only; the spacing exception needs
a 24 px circle that touches no other target. The pack asks for 44 px.
File: `phone/thumb-zones-and-targets.md`

### Q3 [expert]
How does GOV.UK's responsive spacing differ from its static scale?

Expected answer: units 0 to 3 are 0, 5, 10, 15 px everywhere; above the
640 px tablet breakpoint units 4 to 9 are 20 to 60 px, below it 15, 15, 20,
25, 30, 40 px [S51].
File: `space/spacing-scale.md`

### Q4
May the spacing token change value at a breakpoint?

Expected answer: no; Carbon keeps token values fixed and allows jumping
a step or more at a breakpoint [S55].
File: `space/spacing-scale.md`

### Q5 [expert]
Which `container-type` value does a component query by width need, and
what does it cost the host?

Expected answer: `inline-size`; it applies layout, style and inline-size
containment, so the host needs a width from outside [S16].
File: `space/breakpoints-and-containers.md`

### Q6
Which two scales does the pack's type list sit between?

Expected answer: Carbon (12 to 92 in steps) [S56] and Tailwind (12 px
text-xs to 72 px text-7xl, text-3xl 30) [S63].
File: `type/type-scales.md`

### Q7 [expert]
Three response-time limits shape feedback in a form. State them.

Expected answer: 0.1 s feels instant, 1 s keeps the flow of thought, 10 s
is the attention limit; show progress by then [S44].
File: `interface/modals-and-states.md`

### Q8
How must a `<dialog>` be opened to be modal?

Expected answer: `showModal()`; the `open` attribute alone is not modal
[S80].
File: `interface/modals-and-states.md`

### Q9 [expert]
What does WCAG ask of a focus indicator at AAA?

Expected answer: at least 2 CSS px thick and 3:1 between focused and
unfocused states [S10]; the pack ring is 3 px at 3:1.
File: `interface/colour-roles-dark-focus.md`

### Q10
GOV.UK button text for a check-answers page with legal content?

Expected answer: "Accept and send"; without legal content "Confirm and
send" [S52].
File: `interface/buttons-and-forms.md`
