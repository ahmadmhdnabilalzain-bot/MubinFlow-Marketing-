VERDICT: changes-asked

The five approved concepts are council-1 to council-5. Each one is a whole
page, and each keeps its council idea after the corrections:

- council-1: Arabic first.
- council-2: a signed inventory.
- council-3: a ledger.
- council-4: subtraction.
- council-5: a dock.

What already matches the signed facts and the suite record:

- In every `suite` field, the eight names and their statuses match the
  record.
- The Live mark sits on MubinFlow for Insurance Brokers only.
- Start Marketing and Book a demo both go to Contact with the product
  preselected.
- The footer layout lines are right.
- No "AI" wording appears.
- No pure white is used.
- Each concept uses its own real screen, and every screen is in the
  uploaded set.

The faults below are all ones the maker can correct. None of them needs the
council to sit again.

## Faults in all five concepts

1. Field `pagePicture.prompt`, in council-1 to council-5.
   - The target is "full landing page", but every prompt stops early.
     - council-3, council-4 and council-5 draw only the first screen.
     - council-1 and council-2 leave out the control line, the closing and
       the footer.
   - Every prompt also asks the image model to draw "a real ... screen".
     That would produce an invented interface with invented data.
   - Rules broken: a concept is a whole page (4lj); the real screens are
     supplied, not made up; no invented figures; S7 footer lines exactly
     as given.
   - Change: describe every layout row from header to footer.
     - Set the footer lines word for word, including "© 2026 QuotesDone
       Technologies".
     - Composite the named `screenIds` file. Do not generate a screen.

2. Field `heroTreatment` and the prompt, in council-1, council-2, council-4
   and council-5.
   - A bare "Live" tag on the hero screen sits next to Start Marketing as
     the main action. A reader can take this to mean Marketing is live.
   - Rules broken: S2; the business read, item 7, which bars a Marketing
     "live" claim.
   - Change: the tag reads "Live · MubinFlow for Insurance Brokers".

3. Fields `lookAndFeel` and `pagePicture.prompt`, in all five.
   - "Small slate text" and "links in slate" never name a hex. Some of the
     kept colours fail contrast for small text:
     - #5B6471 and #434C59 on #10151C fail.
     - #AEB7C4 on #F4F6F8 fails.
   - Rule broken: colour accessibility; WCAG 1.4.3 needs 4.5:1 for small
     text.
   - Change: name the colour for each ground.
     - On ink grounds (council-1, 3, 4, 5), use #AEB7C4.
     - On paper (council-2), use #5B6471 or #434C59.

4. Field `type.scale`, in council-2, council-3, council-4 and council-5.
   - The Arabic size is "matched" to a Latin line height of 0.98 to 1.05.
     council-2 also applies -0.04em tracking. At those settings Arabic
     dots and marks will clip.
   - Rule broken: S5 (Arabic is first-class); Arabic type rules.
   - Change: give Arabic display its own line height, at least 1.2, with
     zero tracking.

## council-1 (S5)

5. Field `message`.
   - "Every MubinFlow page is first composed in Modern Standard Arabic"
     is false for Privacy and Terms. Those are carried over unchanged.
   - Rule broken: S7; the brief's line on Privacy and Terms.
   - Change: limit the claim to the pages we write.

6. Field `headline`.
   - On the English page, "Arabic comes first" tells English readers they
     come second. That contradicts the concept's own "equal" message.
   - It also does not say what MubinFlow is.
   - Rules broken: S1, S5.
   - Change: use an English line that keeps Arabic first without demoting
     English, and a subline that names what MubinFlow is.

7. Fields `heroTreatment` and `productAndWork`.
   - "Using an Arabic capture if the client supplies one" depends on an
     asset that is not in the brief or the screen inventory.
   - Rule broken: brief Assets (only the supplied screenshots).
   - Change: use the supplied broker-insurance screen as it is.

8. Field `suite.how`.
   - It sets the product names in Arabic, but the suite record holds only
     the Latin names.
   - Rule broken: names exactly as the suite record.
   - Change: keep the Latin names as recorded. Show Arabic forms only
     after the Arabic editor and the client have approved them.

## council-2 (S2)

9. Fields `lookAndFeel` and `pagePicture.prompt`.
   - They call #F4F6F8 a "warm off-white", but it is a cool tint. The
     generator will drift away from the kept colour.
   - Rule broken: kept brand colours.
   - Change: describe it as a cool off-white, #F4F6F8.

10. Field `pagePicture.prompt`.
    - The made Marketing picture "of a marketing approval sheet" can read
      as an app screenshot.
    - Rules broken: no Marketing screenshots; S2.
    - Change: say it is not an interface, and that it carries the
      illustration caption.

11. Field `message`.
    - It uses "Insurance Brokers" and "Marketing" as short names.
    - Rule broken: names exactly as the suite record.
    - Change: use "MubinFlow for Insurance Brokers" and "MubinFlow
      Marketing".

12. Field `heroTreatment`.
    - The Arabic page composition is not stated: no mirror, and no Arabic
      display treatment.
    - Rule broken: S5.
    - Change: state both.

## council-3 (S4)

13. Fields `heroTreatment`, `layout` and `pagePicture.prompt`.
    - The approval ledger is drawn across the real, live Insurance Brokers
      screen. That implies a feature the live product may not have.
    - Rules broken: S2 (nothing implies more than exists); S4 (no invented
      proof).
    - Change: put the Example ledger on its own band, apart from the real
      screen.

14. Fields `headline` and `leadBelief`.
    - "Then billed" and "before it happens" state a billing model and a
      timing that the brief does not contain. The brief says only that
      the client approves every piece of work and sees what it cost.
    - The earlier refused comment covered price, not billing.
    - Rules broken: S4; no prices.
    - Change: use a headline that says approve and see the cost.

15. Field `heroTreatment` and the prompt.
    - The real client-home screen is not tagged "Example data".
    - Rule broken: brief Assets (demo, fictional data).
    - Change: add the tag.

16. Field `motion`.
    - Lenis smooth scroll is not switched off under reduced motion.
    - Rule broken: motion guides and never decorates; reduced motion.
    - Change: turn Lenis off under reduced motion.

17. Field `type.families`.
    - No families are named.
    - Rule broken: fonts are chosen by us, so the concept must name them.
    - Change: name the Arabic and Latin families.

## council-4 (S6)

18. Fields `lookAndFeel` and `pagePicture.prompt`.
    - `lookAndFeel` says "matt slate room", but the prompt says ink
      #10151C. On ink, council-4 is too close to council-3: centred serif,
      off-white type, light from the top left.
    - Rule broken: the five must differ.
    - Change: set the room on slate #232B36 as written.

19. Field `layout`.
    - It has no control line saying the client approves each piece and
      sees its cost.
    - Rule broken: S4.
    - Change: add the line.

20. Field `layout`.
    - "One line of type naming the six" does not give each coming product
      its own entry.
    - Rule broken: brief deliverable 1 (six cards, each with its name and
      Coming soon).
    - Change: give each of the six its own entry.

21. Fields `heroTreatment` and `pagePicture.prompt`.
    - The prompt shows Book a demo in the hero, but `heroTreatment` does
      not.
    - The small plate also shrinks the uncropped screen until it cannot
      be read.
    - Rule broken: S1 (clear in seconds).
    - Change: make the two fields agree, and size or crop the screen so it
      can be read.

22. Field `message`.
    - It uses short product names.
    - Rule broken: names exactly as the suite record.
    - Change: use the suite record names.

23. Field `type.families`.
    - No families are named.
    - Change: name the families.

## council-5 (S3)

24. Fields `centralIdea` and `layout`.
    - The dock's product selector does not say which products it holds.
      If it offers the six coming products, it creates an action for
      them.
    - Rules broken: S2; coming soon carries no action.
    - Change: offer only MubinFlow Marketing and MubinFlow for Insurance
      Brokers. State that the selector sets the Contact preselection and
      sends nothing.

25. Field `message`.
    - "Send one short request from anywhere on the page" implies a second
      form.
    - "Pick your trade" also misreads Marketing, which is not a trade.
    - Rule broken: brief (contact form only, on Contact).
    - Change: rewrite the message to match the corrected dock.

26. Field `suite.how` against `layout`.
    - `suite.how` describes a "rail of eight", but the layout has no rail.
    - Change: make the two agree.

27. Field `type.families`.
    - There is no Arabic text face, and no families are named.
    - Rule broken: S5.
    - Change: add an Arabic text face and name all families.

28. Fields `pagePicture.prompt` and `lookAndFeel`.
    - "Warm off-white #F4F6F8" has the same fault as point 9.
    - Change: describe it as a cool off-white, #F4F6F8.

29. Field `motion`.
    - The fixed dock "on every size" may cover focused elements.
    - Rule broken: WCAG 2.4.11 (focus not obscured).
    - Change: state the scroll padding the dock needs.

## Document

30. Field `sourcesRead`.
    - It cites client-brief v4, but the business read was made on v2.
    - Change: confirm that v4 is the signed brief, and refresh the
      business read if v4 changed anything.

---

Files sent (2):
- skills/creative-director/SKILL.md
- jobs/mubinflow-ae-site/docs/business-read.md
Model: claude-opus-5-5
Tokens: 103370 in, 15431 out, 0 thinking
Cost: USD 0.7983
