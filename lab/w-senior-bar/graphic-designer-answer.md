# graphic-designer on card-en-390.png

**Decision: it does not go as it is.** It is tidy and on-brand, which is the floor. It has no idea beyond "a contact list with a logo on top", and it shows five of the beginner tells from the reference-first rule.

**What I see**
- **Plain stacked list.** Phone, Email, Website and Address are four identical label-and-value rows. Nothing is grouped or leads.
- **Weak hierarchy.** The white logo card is the biggest object, so the company reads first and Sara second. The card is for a person.
- **Default buttons.** Three equal outlined pills sit under a solid bar. They repeat the Phone and Email rows below, so the same actions appear twice.
- **Default type and no Arabic.** It looks like one sans at two weights. A UAE contractor's card needs an Arabic side designed beside the English, and I have only been shown English.
- **No imagery or art direction.** There is no photo of Sara and no sign of what a contractor builds. It is a template with the logo swapped.
- **Possibly a big QR.** It is dense, so it probably encodes a whole contact record. That is hard to scan from another phone's screen at this size.
- **Placeholder data.** The name, number, email and address are all "example". I need to confirm the client's real details are in.

**What I would keep**
- The navy and gold taken from the logo.
- "Save contact" as the single primary action.
- The generous tap targets.
- The QR on a light tile with a clear margin.
- Contrast that looks fine, though I have not measured it.

**What I do next, in order**
1. **Tell the Creative Director now, not at 4:55.** The draft is not ready, and I am reworking it. I ask whether a labelled holding note or draft goes at 5 pm. I do not send anything to the client myself.
2. **Write the reference note before touching the layout.**
   - Check `org/reference-floor.json` first, then fall back to `org/brand-rivals.json`. The digital-card references there are blinq.me and hihello.com.
   - Capture both on a phone: `node --import tsx tools/capture.mjs <url> --phone-only`.
   - Until I have captured them, they stay "not seen". I will not describe them from memory.
3. **Write the idea sentence and name the default I am striking.** For example: "the person is the hero and the company is the frame". The default struck is the logo-first contact list.
4. **Make, then filter.** I sketch a few routes in words and build two. Candidate moves:
   - Lead with Sara: a photo if the client has one, otherwise a large name.
   - Shrink the logo.
   - Group the details by use (reach her, find her office).
   - Drop the duplicated Phone and Email rows or the duplicated buttons.
   - Vary the spacing so groups read as groups.
   - Pull in one contracting-specific element from the client's real material, not a skyline.
5. **Compose the Arabic beside the English from the start.** It gets its own composition, with numerals and the phone number handled per the Arabic type notes. It is not a mirrored file. If the brief has no Arabic, that goes to the Director as a question.
6. **Fix the QR.** Encode a short link or a lean contact record, then test that it scans from a second phone at arm's length.
7. **Check the finished piece at 390 px on a real phone.** Measure text contrast (it must be at least 4.5:1), tap targets, and long names or addresses. Anything I did not look at is written "not checked". I confirm the real client details are in, and record the font licence.
8. **Run the comparison and the pre-handoff checklist once.** I put the draft beside the captured references at 390 px, log the tells, and send it to the Creative Director and the `quality-reviewer` with the reference note, comparison table and tell log. A fresh pair of eyes repeats the comparison cold.
9. **If it is not at or above the references by about 4:30, I do not ship it to make the deadline.** The Director and `account-manager` send a short holding note with a firm new time, and I use the time to finish it properly.

I would also give the junior the "why" on points 2 and 3, so the next draft starts from a reference and an idea.

---

Model: claude-sonnet-5-5
Cost: USD 0.0998
Date: 2026-12-17
